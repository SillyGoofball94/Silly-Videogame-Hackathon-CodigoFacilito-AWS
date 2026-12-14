"""Lambda handler: expone el juego de Pablo como API y guarda cada partida en S3.

Rutas (API Gateway HTTP API):
  POST /games                    -> crea partida nueva
  GET  /games/{id}               -> estado público de la partida
  POST /games/{id}/interview     -> {"character": "Lucía", "question": "..."}
  POST /games/{id}/accuse        -> {"character": "Lucía"}
  POST /games/{id}/end-round     -> termina la ronda
"""
import json
import os
import uuid

import boto3

from silly_backend import Character, get_opening_clue
from bedrock_client import BedrockClient, DEFAULT_MODEL
from silly_game_logic import Game

s3 = boto3.client("s3")
BUCKET = os.environ["BUCKET_NAME"]
MODEL = os.environ.get("MODEL", DEFAULT_MODEL)
client = BedrockClient()


# ---------- Guardar / cargar partidas en S3 ----------

def _key(game_id: str) -> str:
    return f"games/{game_id}.json"


def save_game(game_id: str, game: Game) -> None:
    data = {
        "characters": [
            {
                "name": c.name,
                "age": c.age,
                "gender": c.gender,
                "occupation": c.occupation,
                "personality": c.personality,
                "current_pressure": c.current_pressure,
            }
            for c in game.characters
        ],
        "remaining": [c.name for c in game.remaining_characters],
        "case": game._case,
        "case_number": game.case_number,
        "setting": game.setting,
        "current_round": game.current_round,
        "status": game.status,
        "accusation_used": game.accusation_used,
        "pressure_probabilities": game._pressure_probabilities,
    }
    s3.put_object(
        Bucket=BUCKET,
        Key=_key(game_id),
        Body=json.dumps(data, ensure_ascii=False),
        ContentType="application/json",
    )


def load_game(game_id: str) -> Game | None:
    try:
        obj = s3.get_object(Bucket=BUCKET, Key=_key(game_id))
    except s3.exceptions.NoSuchKey:
        return None
    data = json.loads(obj["Body"].read())

    # Reconstruye el Game sin llamar __init__ (que generaría otro caso).
    game = Game.__new__(Game)
    game._client = client
    game._model = MODEL
    game.characters = []
    for d in data["characters"]:
        c = Character(d["name"], d["age"], d["gender"], d["occupation"], d["personality"])
        c.current_pressure = d["current_pressure"]
        game.characters.append(c)
    by_name = {c.name: c for c in game.characters}
    game.remaining_characters = [by_name[n] for n in data["remaining"]]
    game._case = data["case"]
    # Partidas guardadas antes de esta versión no tienen estos campos.
    game.case_number = data.get("case_number")
    game.setting = data.get("setting") or data["case"].get("setting")
    game._culprit_name = data["case"]["culprit"]
    game.current_round = data["current_round"]
    game.status = data["status"]
    game.accusation_used = data["accusation_used"]
    game._pressure_probabilities = data["pressure_probabilities"]
    return game


# ---------- Lo que sí ve el jugador (nunca el culpable mientras se juega) ----------

def public_state(game_id: str, game: Game) -> dict:
    remaining = {c.name for c in game.remaining_characters}
    opening_clue = get_opening_clue(game._case)
    state = {
        "game_id": game_id,
        "case_number": game.case_number,
        "setting": game.setting,
        "intro": game._case.get("intro"),
        # Solo la descripción: ni el id ni a quién apunta.
        "opening_clue": opening_clue["description"] if opening_clue else None,
        "round": game.current_round,
        "max_rounds": game.max_rounds,
        "status": game.status,
        "accusation_used": game.accusation_used,
        "crime": game._case["crime"],
        "characters": [
            {
                "name": c.name,
                "age": c.age,
                "gender": c.gender,
                "occupation": c.occupation,
                "personality": c.personality,
                "pressure": c.current_pressure,
                "available": c.name in remaining,
            }
            for c in game.characters
        ],
    }
    if game.status != "in_progress":
        # Al terminar se revela la solución.
        state["solution"] = {
            "culprit": game._case["culprit"],
            "motive": game._case["motive"],
        }
    return state


# ---------- Handler ----------

def _resp(status: int, body: dict) -> dict:
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(body, ensure_ascii=False),
    }


def lambda_handler(event, context):
    route = event.get("routeKey", "")
    try:
        body = json.loads(event.get("body") or "{}")
    except json.JSONDecodeError:
        return _resp(400, {"error": "JSON inválido"})

    try:
        if route == "POST /games":
            game_id = str(uuid.uuid4())
            game = Game(client, MODEL)
            save_game(game_id, game)
            return _resp(201, public_state(game_id, game))

        # Todas las demás rutas llevan {id}
        raw_id = (event.get("pathParameters") or {}).get("id", "")
        try:
            game_id = str(uuid.UUID(raw_id))
        except ValueError:
            return _resp(400, {"error": "id de partida inválido"})

        game = load_game(game_id)
        if game is None:
            return _resp(404, {"error": "Partida no encontrada"})

        if route == "GET /games/{id}":
            return _resp(200, public_state(game_id, game))

        if route == "POST /games/{id}/interview":
            interview = game.interview(
                body.get("character", ""),
                body.get("question", ""),
            )
            result = {
                "answer": interview["answer"],
                "conversation_ended": interview["conversation_ended"],
            }
        elif route == "POST /games/{id}/accuse":
            result = game.accuse(body.get("character", ""))
        elif route == "POST /games/{id}/end-round":
            result = game.end_round()
        else:
            return _resp(404, {"error": f"Ruta no encontrada: {route}"})

        save_game(game_id, game)
        return _resp(200, {"result": result, "state": public_state(game_id, game)})

    except (ValueError, RuntimeError) as e:
        # Errores de reglas del juego o respuestas raras del modelo
        return _resp(400, {"error": str(e)})