import os
import random
from typing import Any

from bedrock_client import BedrockClient, DEFAULT_MODEL

from silly_backend import story_generation
from silly_backend import character_generation
from silly_backend import ask_question
from silly_backend import accuse_character
from silly_backend import Character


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

    def __init__(self, client: Any, model: str = DEFAULT_MODEL) -> None:
        self._client = client
        self._model = model
        self.characters = character_generation()
        self._case = story_generation(self.characters, client, model)
        self._culprit_name = self._case["culprit"]
        self.remaining_characters = list(self.characters)
        self.current_round = 1
        self.status = "in_progress"
        self.accusation_used = False
        self._pressure_probabilities = {
            character.name: 0.15 for character in self.characters
        }
        start_new_round(self.remaining_characters)

    def interview(self, character_name: str, question: str) -> dict[str, Any]:
        """Entrevista a un personaje que siga en la partida."""
        self._require_active_game()
        character = self._get_remaining_character(character_name)
        result = ask_question(
            self._case,
            character,
            question,
            self._client,
            pressure_probability=self._pressure_probabilities[character_name],
            model=self._model,
        )
        self._pressure_probabilities[character_name] = result["pressure_probability"]
        return result

    def accuse(self, character_name: str) -> dict[str, Any]:
        """Acusa a un personaje; una acusación falsa termina la ronda."""
        self._require_active_game()
        if self.accusation_used:
            raise RuntimeError("Ya se hizo una acusación en esta ronda.")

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

        transition = self._finish_round(false_accusation_last_round=True)
        return {"correct": False, **transition}

    def end_round(self) -> dict[str, Any]:
        """Termina la ronda y hace que un personaje restante se marche."""
        self._require_active_game()
        return self._finish_round(false_accusation_last_round=False)

    def _finish_round(
        self,
        false_accusation_last_round: bool,
    ) -> dict[str, Any]:
        departing = random.choice(self.remaining_characters)
        self.remaining_characters.remove(departing)
        self._pressure_probabilities.pop(departing.name)

        if departing.name == self._culprit_name:
            self.status = "lost"
            return {
                "round_ended": True,
                "departed_character": departing.name,
                "game_status": self.status,
                "reason": "culprit_escaped",
            }

        if self.current_round == self.max_rounds:
            self.status = "lost"
            return {
                "round_ended": True,
                "departed_character": departing.name,
                "game_status": self.status,
                "reason": "round_limit_reached",
            }

        self.current_round += 1
        self.accusation_used = False
        start_new_round(
            self.remaining_characters,
            false_accusation_last_round=false_accusation_last_round,
        )
        return {
            "round_ended": True,
            "departed_character": departing.name,
            "game_status": self.status,
            "current_round": self.current_round,
        }

    def _get_remaining_character(self, character_name: str) -> Character:
        for character in self.remaining_characters:
            if character.name == character_name:
                return character
        raise ValueError(f"{character_name} no está disponible en esta ronda.")

    def _require_active_game(self) -> None:
        if self.status != "in_progress":
            raise RuntimeError("La partida ya terminó.")

def main():
    # Usa tus credenciales de AWS (aws configure / variables de entorno).
    client = BedrockClient()
    model = os.environ.get("MODEL", DEFAULT_MODEL)
    game = Game(client, model)
    while game.status == "in_progress":
        print(f"Ronda {game.current_round}")
        print("Personajes restantes:")
        for character in game.remaining_characters:
            print(f"- {character.name}")

        action = input("¿Quieres entrevistar (e) o acusar (a)? ")
        if action == "e":
            character_name = input("Nombre del personaje a entrevistar: ")
            question = input("Pregunta: ")
            result = game.interview(character_name, question)
            print(result)
        elif action == "a":
            character_name = input("Nombre del personaje a acusar: ")
            result = game.accuse(character_name)
            print(result)
        else:
            print("Acción no válida.")

        if game.status != "in_progress":
            break

if __name__ == "__main__":
    main()

