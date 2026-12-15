"""Pruebas de memoria y coherencia de los personajes, con un cliente falso.

Se ejecutan sin red ni credenciales:

    .venv/bin/python -m unittest discover -s tests -v
"""
import copy
import io
import json
import os
import sys
import unittest
from types import SimpleNamespace
from unittest import mock

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
os.environ.setdefault("BUCKET_NAME", "bucket-de-prueba")
os.environ.setdefault("AWS_DEFAULT_REGION", "us-east-1")

import silly_backend as sb  # noqa: E402
from silly_game_logic import Game  # noqa: E402

MOTIVE = "Heredar la fortuna de la víctima antes de que cambiara el testamento."
COVER = "Dice que estuvo toda la noche en la terraza hasta las 23:45."


def build_case(names):
    """Caso válido para esos cinco nombres; el culpable es el último."""
    n = names
    profiles = {}
    for index, name in enumerate(n):
        profile = {
            "alibi": f"{name} estuvo en el salón principal.",
            "known_facts": [f"{name} conocía bien el lugar."],
            "secret": f"{name} le debe dinero a un proveedor.",
            "relationship_to_victim": f"{name} trabajaba con la víctima.",
            "backstory": f"{name} lleva años en el negocio. Prefiere no hablar de su pasado.",
            "speech_style": "formal y pausado" if index % 2 else "sarcástico",
            "observations": [f"Vio a {n[(index + 1) % 5]} cerca del pasillo a las 22:30."],
            "cover_story": "",
        }
        profiles[name] = profile
    profiles[n[4]]["cover_story"] = COVER
    return {
        "crime": {"description": "La víctima apareció sin vida en el despacho.", "location": "el despacho", "time": "23:15"},
        "culprit": n[4],
        "motive": MOTIVE,
        "timeline": [
            {"time": "22:00", "event": "Se sirvió la cena en el comedor.", "involved_characters": [n[0], n[1]]},
            {"time": "22:30", "event": "Alguien cruzó el pasillo.", "involved_characters": [n[2]]},
            {"time": "23:00", "event": "Se apagaron las luces un momento.", "involved_characters": [n[4]]},
            {"time": "23:30", "event": "Se oyó un grito en el despacho.", "involved_characters": [n[0], n[3], n[4]]},
        ],
        "clues": [
            {"id": "c1", "description": "Una copa vacía junto al sillón.", "points_to": [n[0], n[1]]},
            {"id": "c2", "description": "Un guante olvidado en la entrada.", "points_to": [n[0], n[2]]},
            {"id": "c3", "description": "El reloj del despacho marcaba las 23:10.", "points_to": [n[1], n[2]]},
            {"id": "c4", "description": "Una llave fuera de su lugar.", "points_to": [n[0], n[1], n[4]]},
            {"id": "c5", "description": "Huellas de barro en la alfombra.", "points_to": [n[2], n[4]]},
            {"id": "c6", "description": "Una carta rota en la papelera.", "points_to": [n[1], n[3]]},
        ],
        "character_profiles": profiles,
        "intro": "Una noche de tormenta reúne a cinco personas en la casa. Alguien no volverá a salir.",
        "opening_clue_id": "c3",
    }


class FakeClient:
    """Cliente falso: `client.chat.completions.create(...)`. Guarda cada llamada."""

    def __init__(self, replies=None, case_builder=build_case):
        self.calls = []
        self.replies = list(replies or [])
        self.case_builder = case_builder
        self.chat = SimpleNamespace(completions=SimpleNamespace(create=self._create))

    def _create(self, **kwargs):
        self.calls.append(kwargs)
        system = kwargs["messages"][0]["content"]
        if system.startswith("Crea un misterio"):
            names = [c["name"] for c in json.loads(kwargs["messages"][1]["content"])["characters"]]
            text = json.dumps(self.case_builder(names), ensure_ascii=False)
        else:
            reply = self.replies.pop(0) if self.replies else {}
            text = reply if isinstance(reply, str) else json.dumps(
                {
                    "answer": "Respuesta de prueba.",
                    "is_avoiding": False,
                    "question_exposes_guilt": False,
                    "new_claims": [],
                    **reply,
                },
                ensure_ascii=False,
            )
        message = SimpleNamespace(content=text)
        return SimpleNamespace(choices=[SimpleNamespace(message=message)])

    def character_calls(self):
        return [
            c for c in self.calls
            if not c["messages"][0]["content"].startswith("Crea un misterio")
        ]

    @staticmethod
    def payload(call):
        return json.loads(call["messages"][1]["content"])


def new_game(replies=None):
    client = FakeClient(replies)
    game = Game(client, "modelo-falso", language="es")
    return game, client


class MemoriaTest(unittest.TestCase):
    def test_historial_y_libreta_se_pasan_en_la_siguiente_pregunta(self):
        game, client = new_game([
            {"answer": "Llegué a las 10:15.", "new_claims": ["Dice que llegó a las 10:15"]},
            {"answer": "Ya te lo dije: a las 10:15."},
        ])
        name = game.characters[0].name
        game.interview(name, "¿A qué hora llegaste?")
        game.interview(name, "¿Seguro de la hora?")

        second = client.payload(client.character_calls()[1])
        self.assertEqual(
            [(t["question"], t["answer"]) for t in second["previous_conversation"]],
            [("¿A qué hora llegaste?", "Llegué a las 10:15.")],
        )
        self.assertEqual(second["previous_conversation"][0]["round"], 1)
        self.assertEqual(second["commitments"], ["Dice que llegó a las 10:15"])

    def test_memoria_no_se_mezcla_entre_personajes(self):
        game, client = new_game([
            {"answer": "Estuve en la cocina.", "new_claims": ["Dice que estuvo en la cocina"]},
            {"answer": "No sé nada."},
        ])
        first, second = game.characters[0].name, game.characters[1].name
        game.interview(first, "¿Dónde estabas?")
        game.interview(second, "¿Dónde estabas?")

        payload = client.payload(client.character_calls()[1])
        self.assertEqual(payload["previous_conversation"], [])
        self.assertEqual(payload["commitments"], [])
        self.assertNotIn("cocina", json.dumps(payload, ensure_ascii=False))
        self.assertEqual(game.claims[first], ["Dice que estuvo en la cocina"])
        self.assertEqual(game.claims[second], [])

    def test_libreta_sin_repetidos_y_el_historial_guarda_ronda_y_presion(self):
        game, _ = new_game([
            {"new_claims": ["Le gustó la cena", "le gustó la cena"]},
            {"new_claims": ["Le gustó la cena", "No conocía a Renata"]},
        ])
        name = game.characters[0].name
        game.interview(name, "¿Qué tal la cena?")
        game.interview(name, "¿Y a Renata?")
        self.assertEqual(game.claims[name], ["Le gustó la cena", "No conocía a Renata"])
        turn = game.conversations[name][0]
        self.assertEqual(turn["round"], 1)
        self.assertIn(turn["pressure"], range(6))

    def test_el_historial_se_recorta_pero_la_libreta_va_completa(self):
        game, client = new_game()
        character = game.characters[0]
        history = [{"question": f"p{i}", "answer": f"r{i}", "round": 1, "pressure": 0} for i in range(25)]
        claims = [f"afirmación {i}" for i in range(25)]
        sb.ask_question(game._case, character, "¿Y ahora?", client, history=history, claims=claims)
        payload = client.payload(client.character_calls()[-1])
        self.assertEqual(len(payload["previous_conversation"]), sb.MAX_HISTORY_TURNS)
        self.assertEqual(payload["previous_conversation"][-1]["question"], "p24")
        self.assertEqual(payload["commitments"], claims)


class ContextoTest(unittest.TestCase):
    def test_un_inocente_nunca_recibe_culpable_ni_motivo(self):
        game, client = new_game([{}] * 4)
        culprit = game._case["culprit"]
        for character in game.characters:
            if character.name != culprit:
                game.interview(character.name, "¿Qué viste?")
                game.questions_used = 0
        for call in client.character_calls():
            payload = client.payload(call)
            raw = json.dumps(payload, ensure_ascii=False)
            self.assertFalse(payload["case_context"]["is_guilty"])
            self.assertIsNone(payload["case_context"]["guilt_only_facts"])
            self.assertNotIn("cover_story", payload["case_context"]["character_sheet"])
            self.assertNotIn(MOTIVE, raw)
            self.assertNotIn(COVER, raw)
            self.assertNotIn('"culprit"', raw)
            self.assertNotIn('"motive"', raw)

    def test_el_culpable_recibe_motivo_cover_story_y_pistas(self):
        game, client = new_game()
        culprit = game._case["culprit"]
        game.interview(culprit, "¿Dónde estabas?")
        payload = client.payload(client.character_calls()[0])
        ctx = payload["case_context"]
        self.assertTrue(ctx["is_guilty"])
        self.assertEqual(ctx["guilt_only_facts"]["motive"], MOTIVE)
        self.assertEqual(ctx["character_sheet"]["cover_story"], COVER)
        self.assertEqual(len(ctx["guilt_only_facts"]["clues"]), 2)

    def test_todos_reciben_ficha_completa_y_sus_eventos(self):
        game, client = new_game([{}] * 5)
        expected = {}
        for index, character in enumerate(game.characters):
            expected[character.name] = [
                e["event"] for e in game._case["timeline"]
                if character.name in e["involved_characters"]
            ]
            game.questions_used = 0
            game.interview(character.name, "¿Qué pasó?")
        for call, character in zip(client.character_calls(), game.characters):
            ctx = client.payload(call)["case_context"]
            sheet = ctx["character_sheet"]
            for field in ("name", "age", "occupation", "personality", "speech_style",
                          "backstory", "relationship_to_victim", "alibi",
                          "known_facts", "observations", "secret"):
                self.assertTrue(sheet[field], field)
            self.assertEqual([e["event"] for e in ctx["events_you_took_part_in"]], expected[character.name])
            self.assertEqual(set(ctx["crime"]), {"description", "location", "time"})

    def test_idioma_y_temperatura(self):
        game, client = new_game()
        game.interview(game.characters[0].name, "¿Y tú?")
        story_call, char_call = client.calls[0], client.character_calls()[0]
        self.assertEqual(story_call["temperature"], sb.STORY_TEMPERATURE)
        self.assertEqual(char_call["temperature"], sb.CHARACTER_TEMPERATURE)
        self.assertEqual(client.payload(char_call)["response_language"], "Spanish")
        self.assertIn("Spanish", char_call["messages"][0]["content"])


class PresionTest(unittest.TestCase):
    def ask(self, name_of, reply, random_value):
        game, client = new_game([reply])
        name = name_of(game)
        with mock.patch.object(sb.random, "random", return_value=random_value):
            result = game.interview(name, "¿Qué ocultas?")
        return game, client, result

    def test_la_presion_la_decide_el_codigo(self):
        culprit = lambda g: g._case["culprit"]  # noqa: E731
        # El modelo "inventa" una presión: se ignora.
        _, _, r = self.ask(culprit, {"question_exposes_guilt": True, "new_pressure": 99, "pressure_cause": "both"}, 0.99)
        self.assertEqual((r["new_pressure"], r["pressure_cause"]), (1, "guilt_exposure"))
        _, _, r = self.ask(culprit, {"question_exposes_guilt": True}, 0.0)
        self.assertEqual((r["new_pressure"], r["pressure_cause"]), (1, "both"))
        _, _, r = self.ask(culprit, {"question_exposes_guilt": False}, 0.0)
        self.assertEqual((r["new_pressure"], r["pressure_cause"], r["pressure_probability"]), (1, "question_probability", 0.15))
        _, _, r = self.ask(culprit, {"question_exposes_guilt": False}, 0.99)
        self.assertEqual((r["new_pressure"], r["pressure_cause"]), (0, "none"))

    def test_un_inocente_nunca_sube_por_culpabilidad(self):
        innocent = lambda g: next(c.name for c in g.characters if c.name != g._case["culprit"])  # noqa: E731
        _, _, r = self.ask(innocent, {"question_exposes_guilt": True}, 0.99)
        self.assertEqual((r["new_pressure"], r["pressure_cause"]), (0, "none"))

    def test_el_tono_recibe_la_presion_provisional(self):
        culprit = lambda g: g._case["culprit"]  # noqa: E731
        _, client, _ = self.ask(culprit, {}, 0.0)
        self.assertEqual(client.payload(client.character_calls()[0])["tone_pressure"], 1)
        _, client, _ = self.ask(culprit, {}, 0.99)
        self.assertEqual(client.payload(client.character_calls()[0])["tone_pressure"], 0)

    def test_al_llegar_a_presion_5_no_se_guardan_compromisos(self):
        game, client = new_game([{"new_claims": ["Dice algo"], "question_exposes_guilt": True}])
        culprit = game._case["culprit"]
        next(c for c in game.characters if c.name == culprit).current_pressure = 4
        with mock.patch.object(sb.random, "random", return_value=0.99):
            result = game.interview(culprit, "¿Mataste tú?")
        self.assertEqual(result["new_pressure"], 5)
        self.assertEqual(result["answer"], "No tengo nada más que aportar sobre eso.")
        self.assertEqual(game.claims.get(culprit, []), [])


class EstabilidadTest(unittest.TestCase):
    def test_json_invalido_se_reintenta_una_vez(self):
        game, client = new_game(["esto no es json", {"answer": "Ahora sí."}])
        result = game.interview(game.characters[0].name, "¿Y tú?")
        self.assertEqual(result["answer"], "Ahora sí.")
        self.assertEqual(len(client.character_calls()), 2)

    def test_dos_respuestas_invalidas_lanzan_error(self):
        game, client = new_game(["no json", "tampoco"])
        with self.assertRaises(ValueError):
            game.interview(game.characters[0].name, "¿Y tú?")
        self.assertEqual(len(client.character_calls()), 2)
        # Una pregunta que falla no gasta pregunta ni entra en la memoria.
        self.assertEqual(game.questions_used, 0)
        self.assertEqual(game.conversations, {})


class FichaTest(unittest.TestCase):
    def generate(self, mutate):
        def builder(names):
            case = build_case(names)
            mutate(case, names)
            return case
        client = FakeClient(case_builder=builder)
        characters = sb.character_generation("es")
        return sb._story_generation_once(characters, client, "m", setting="El Tren", language="es")

    def test_caso_valido(self):
        case = self.generate(lambda c, n: None)
        self.assertIn("backstory", next(iter(case["character_profiles"].values())))

    def test_campo_faltante_dice_cual_fallo(self):
        for field in ("backstory", "speech_style", "relationship_to_victim", "observations"):
            def mutate(case, names, field=field):
                del case["character_profiles"][names[0]][field]
            with self.assertRaises(ValueError) as ctx:
                self.generate(mutate)
            self.assertIn(field, str(ctx.exception))

    def test_el_culpable_necesita_cover_story(self):
        with self.assertRaises(ValueError) as ctx:
            self.generate(lambda c, n: c["character_profiles"][n[4]].update(cover_story=""))
        self.assertIn("cover_story", str(ctx.exception))

    def test_un_inocente_no_puede_tener_cover_story(self):
        with self.assertRaises(ValueError) as ctx:
            self.generate(lambda c, n: c["character_profiles"][n[0]].update(cover_story="Mentira"))
        self.assertIn("cover_story", str(ctx.exception))
        # Ausente o vacío sí vale.
        self.generate(lambda c, n: c["character_profiles"][n[0]].pop("cover_story"))


class PistaInicialTest(unittest.TestCase):
    """Si la pista inicial no sirve, se elige otra en vez de rechazar el caso."""

    def generate(self, mutate):
        return FichaTest.generate(self, mutate)

    def clue(self, case, clue_id):
        return next(c for c in case["clues"] if c["id"] == clue_id)

    def test_pista_valida_no_se_toca(self):
        case = self.generate(lambda c, n: None)
        self.assertEqual(case["opening_clue_id"], "c3")

    def test_pista_que_nombra_al_culpable_se_reemplaza(self):
        def mutate(case, names):
            self.clue(case, "c3")["description"] = f"{names[4]} dejó el reloj en el despacho."
        case = self.generate(mutate)
        chosen = self.clue(case, case["opening_clue_id"])
        self.assertNotEqual(case["opening_clue_id"], "c3")
        self.assertNotIn(case["culprit"], chosen["description"])
        self.assertTrue(len(chosen["points_to"]) >= 2 or case["culprit"] not in chosen["points_to"])

    def test_pista_que_apunta_solo_al_culpable_se_reemplaza(self):
        def mutate(case, names):
            self.clue(case, "c3")["points_to"] = [names[4]]
        case = self.generate(mutate)
        self.assertNotEqual(case["opening_clue_id"], "c3")
        chosen = self.clue(case, case["opening_clue_id"])
        self.assertFalse(set(chosen["points_to"]) == {case["culprit"]})

    def test_sin_alternativa_valida_se_rechaza_con_el_mismo_error(self):
        def mutate(case, names):
            for clue in case["clues"]:
                clue["description"] += f" ({names[4]})"
        with self.assertRaises(ValueError) as ctx:
            self.generate(mutate)
        self.assertIn("opening_clue_id", str(ctx.exception))

    def test_id_inexistente_sigue_siendo_error(self):
        with self.assertRaises(ValueError) as ctx:
            self.generate(lambda c, n: c.update(opening_clue_id="zzz"))
        self.assertIn("opening_clue_id", str(ctx.exception))


class PersistenciaTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        import app  # noqa: PLC0415
        cls.app = app

    def setUp(self):
        store = {}

        class NoSuchKey(Exception):
            pass

        fake = SimpleNamespace(
            exceptions=SimpleNamespace(NoSuchKey=NoSuchKey),
            put_object=lambda Bucket, Key, Body, **_: store.__setitem__(Key, Body),
            get_object=lambda Bucket, Key: (
                {"Body": io.BytesIO(store[Key].encode() if isinstance(store[Key], str) else store[Key])}
                if Key in store else (_ for _ in ()).throw(NoSuchKey())
            ),
        )
        self.store = store
        patcher = mock.patch.object(self.app, "s3", fake)
        patcher.start()
        self.addCleanup(patcher.stop)

    def old_save(self):
        """Una partida guardada con la versión anterior: sin libreta ni campos nuevos."""
        names = ["Ana", "Beto", "Carla", "Dani", "Eli"]
        case = build_case(names)
        for profile in case["character_profiles"].values():
            for field in ("relationship_to_victim", "backstory", "speech_style", "observations", "cover_story"):
                profile.pop(field)
        return {
            "characters": [
                {"name": n, "age": 30, "gender": "Mujer", "occupation": "chef", "personality": "calmada", "current_pressure": 0}
                for n in names
            ],
            "remaining": names,
            "case": case,
            "case_number": "0042",
            "setting": "El Tren",
            "language": "es",
            "current_round": 1,
            "status": "in_progress",
            "accusation_used": False,
            "conversations": {"Ana": [{"question": "¿Hola?", "answer": "Hola."}]},
            "pressure_probabilities": {n: 0.15 for n in names},
        }

    def test_partida_vieja_carga_y_se_puede_entrevistar(self):
        gid = "11111111-1111-4111-8111-111111111111"
        self.store[self.app._key(gid)] = json.dumps(self.old_save())
        game = self.app.load_game(gid)
        self.assertEqual(game.claims, {})
        client = FakeClient([{"answer": "Hola otra vez.", "new_claims": ["Saluda con cortesía"]}])
        game._client = client
        game.interview("Ana", "¿Me recuerdas?")
        payload = client.payload(client.character_calls()[0])
        # La conversación vieja (sin ronda ni presión) se pasa sin error.
        self.assertEqual(payload["previous_conversation"][0]["question"], "¿Hola?")
        self.assertEqual(payload["case_context"]["character_sheet"]["backstory"], "")
        self.assertEqual(payload["case_context"]["character_sheet"]["speech_style"], "calmada")

    def test_guardar_y_cargar_conserva_la_libreta(self):
        gid = "22222222-2222-4222-8222-222222222222"
        self.store[self.app._key(gid)] = json.dumps(self.old_save())
        game = self.app.load_game(gid)
        game._client = FakeClient([{"new_claims": ["Le gustó la cena"]}])
        game.interview("Beto", "¿Qué tal la cena?")
        self.app.save_game(gid, game)
        again = self.app.load_game(gid)
        self.assertEqual(again.claims, {"Beto": ["Le gustó la cena"]})
        self.assertEqual(again.conversations["Beto"][0]["round"], 1)

    def test_el_navegador_nunca_ve_la_libreta_ni_el_historial(self):
        game, _ = new_game([{"new_claims": ["Algo secreto"]}])
        game.interview(game.characters[0].name, "¿Y tú?")
        state = self.app.public_state("g", game)
        raw = json.dumps(state, ensure_ascii=False)
        for forbidden in ("claims", "conversations", "Algo secreto", "culprit", "motive", COVER):
            self.assertNotIn(forbidden, raw)
        self.assertNotIn("solution", state)


if __name__ == "__main__":
    unittest.main()
