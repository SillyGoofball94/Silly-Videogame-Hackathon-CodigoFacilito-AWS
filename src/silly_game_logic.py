import os
import random
import unicodedata
from typing import Any

from bedrock_client import BedrockClient, DEFAULT_MODEL

from silly_backend import SETTINGS
from silly_backend import SETTINGS_EN
from silly_backend import generate_case_number
from silly_backend import get_opening_clue
from silly_backend import story_generation
from silly_backend import character_generation
from silly_backend import ask_question
from silly_backend import accuse_character
from silly_backend import Character
from silly_backend import normalize_language
from silly_backend import _message


def _normalize(name: str) -> str:
    """Compara nombres sin importar mayúsculas, acentos ni espacios extra."""
    decomposed = unicodedata.normalize("NFD", name.strip().casefold())
    return "".join(c for c in decomposed if unicodedata.category(c) != "Mn")


def start_new_round(
    characters: list[Character],
    false_accusation_last_round: bool = False,
) -> None:
    """Reinicia la presión y aplica la penalización de la ronda anterior."""
    starting_pressure = 3 if false_accusation_last_round else 0
    for character in characters:
        character.current_pressure = starting_pressure


class Game:
    """Orquesta una partida de tres rondas."""

    max_rounds = 3
    max_questions_per_round = 3

    def __init__(
        self,
        client: Any,
        model: str = DEFAULT_MODEL,
        case_number: str | None = None,
        language: str = "es",
    ) -> None:
        self._client = client
        self._model = model
        self.language = normalize_language(language)
        self.characters = character_generation(self.language)
        # Si quien crea la partida ya reservó un número único, se usa ese.
        self.case_number = case_number or generate_case_number()
        settings = SETTINGS if self.language == "es" else SETTINGS_EN
        self.setting = random.choice(settings)
        self._case = story_generation(
            self.characters,
            client,
            model,
            setting=self.setting,
            language=self.language,
        )
        self._culprit_name = self._case["culprit"]
        self.remaining_characters = list(self.characters)
        self.current_round = 1
        self.status = "in_progress"
        self.accusation_used = False
        self.questions_used = 0
        # Lo que cada personaje ya contestó, con ronda y presión:
        # {nombre: [{"question", "answer", "round", "pressure"}]}
        self.conversations: dict[str, list[dict[str, Any]]] = {}
        # Libreta de compromisos por personaje: lo que ya afirmó y debe sostener.
        # Es interna: nunca se manda al navegador.
        self.claims: dict[str, list[str]] = {}
        self._pressure_probabilities = {
            character.name: 0.15 for character in self.characters
        }
        start_new_round(self.remaining_characters)

    def interview(self, character_name: str, question: str) -> dict[str, Any]:
        """Entrevista a un personaje que siga en la partida."""
        self._require_active_game()
        if self.questions_used >= self.max_questions_per_round:
            raise RuntimeError(
                _message(
                    self.language,
                    f"Ya usaste tus {self.max_questions_per_round} preguntas de esta "
                    "ronda. Acusa a alguien o termina la ronda.",
                    f"You have used all {self.max_questions_per_round} questions "
                    "this round. Accuse someone or end the round.",
                )
            )
        character = self._get_remaining_character(character_name)
        result = ask_question(
            self._case,
            character,
            question,
            self._client,
            pressure_probability=self._pressure_probabilities[character.name],
            model=self._model,
            history=self.conversations.get(character.name, []),
            claims=self.claims.get(character.name, []),
            language=self.language,
        )
        self._pressure_probabilities[character.name] = result["pressure_probability"]
        # Solo cuenta si la pregunta se respondió (un error no gasta pregunta).
        self.questions_used += 1
        self.conversations.setdefault(character.name, []).append(
            {
                "question": question.strip(),
                "answer": result["answer"],
                "round": self.current_round,
                "pressure": result["new_pressure"],
            }
        )
        notebook = self.claims.setdefault(character.name, [])
        known = {claim.casefold() for claim in notebook}
        for claim in result.get("new_claims", []):
            if claim.casefold() not in known:
                notebook.append(claim)
                known.add(claim.casefold())
        return result

    def accuse(self, character_name: str) -> dict[str, Any]:
        """Acusa a un personaje; una acusación falsa termina la ronda."""
        self._require_active_game()
        if self.accusation_used:
            raise RuntimeError(_message(
                self.language,
                "Ya se hizo una acusación en esta ronda.",
                "An accusation has already been made this round.",
            ))

        accused = self._get_remaining_character(character_name)
        self.accusation_used = True
        is_correct = accuse_character(
            accused,
            next(
                character
                for character in self.characters
                if character.name == self._culprit_name
            ),
        )
        if is_correct:
            self.status = "won"
            return {
                "correct": True,
                "round_ended": True,
                "game_status": self.status,
            }

        transition = self._finish_round(false_accusation_last_round=True, departing_character=accused)
        return {"correct": False, **transition}

    def end_round(self) -> dict[str, Any]:
        """Termina la ronda y hace que un personaje restante se marche."""
        self._require_active_game()
        return self._finish_round(false_accusation_last_round=False)

    def _finish_round(
        self,
        false_accusation_last_round: bool,
        departing_character: Character | None = None
    ) -> dict[str, Any]:

        if  departing_character == None:
            departing_character = random.choice(self.remaining_characters)

        self.remaining_characters.remove(departing_character)
        self._pressure_probabilities.pop(departing_character.name)

        if departing_character.name == self._culprit_name:
            self.status = "lost"
            return {
                "round_ended": True,
                "departed_character": departing_character.name,
                "game_status": self.status,
                "reason": "culprit_escaped",
            }

        if self.current_round == self.max_rounds:
            self.status = "lost"
            return {
                "round_ended": True,
                "departed_character": departing_character.name,
                "game_status": self.status,
                "reason": "round_limit_reached",
            }

        self.current_round += 1
        self.accusation_used = False
        self.questions_used = 0
        start_new_round(
            self.remaining_characters,
            false_accusation_last_round=false_accusation_last_round,
        )
        return {
            "round_ended": True,
            "departed_character": departing_character.name,
            "game_status": self.status,
            "current_round": self.current_round,
        }

    def _get_remaining_character(self, character_name: str) -> Character:
        wanted = _normalize(character_name)
        for character in self.remaining_characters:
            if _normalize(character.name) == wanted:
                return character
        raise ValueError(_message(
            self.language,
            f"{character_name} no está disponible en esta ronda.",
            f"{character_name} is not available this round.",
        ))

    def _require_active_game(self) -> None:
        if self.status != "in_progress":
            raise RuntimeError(_message(
                self.language,
                "La partida ya terminó.",
                "The game has already ended.",
            ))

def print_case_intro(game: Game) -> None:
    """Muestra el caso, el escenario, la introducción y la pista inicial."""
    print(f"\n=== Caso #{game.case_number} ===")
    print(f"Escenario: {game.setting}")
    print(f"\n{game._case['intro']}")
    opening_clue = get_opening_clue(game._case)
    if opening_clue:
        print(f"\nPista inicial: {opening_clue['description']}")
    print()


def main():
    # Usa tus credenciales de AWS (aws configure / variables de entorno).
    client = BedrockClient()
    model = os.environ.get("MODEL", DEFAULT_MODEL)
    game = Game(client, model)
    print_case_intro(game)
    while game.status == "in_progress":
        print(f"Ronda {game.current_round}")
        print(
            "Preguntas restantes: "
            f"{game.max_questions_per_round - game.questions_used}"
            f"/{game.max_questions_per_round}"
        )
        print("Personajes restantes:")
        for character in game.remaining_characters:
            print(f"- {character.name}")

        action = input("¿Quieres entrevistar (e) o acusar (a)? ").strip().lower()
        try:
            if action == "e":
                character_name = input("Nombre del personaje a entrevistar: ").strip()
                question = input("Pregunta: ").strip()
                result = game.interview(character_name, question)
                # La libreta de compromisos es interna: no se muestra al jugador.
                print({k: v for k, v in result.items() if k != "new_claims"})
            elif action == "a":
                character_name = input("Nombre del personaje a acusar: ").strip()
                result = game.accuse(character_name)
                print(result)
            else:
                print("Acción no válida.")
        except (ValueError, RuntimeError) as error:
            # Entrada inválida o respuesta rara del modelo: no pierdas la partida.
            print(f"Error: {error}")

        if game.status != "in_progress":
            break

if __name__ == "__main__":
    main()
