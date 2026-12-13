"""Adaptador mínimo: expone `client.chat.completions.create(...)` sobre Amazon Bedrock.

Así `silly_backend.py` no necesita saber qué proveedor hay detrás.
Usa la API Converse, que funciona igual para cualquier modelo de Bedrock.
"""
import os
import re
from types import SimpleNamespace

import boto3

DEFAULT_MODEL = "global.amazon.nova-2-lite-v1:0"
DEFAULT_REGION = "us-east-1"

_FENCE = re.compile(r"^\s*```(?:json)?\s*(.*?)\s*```\s*$", re.DOTALL)


def _strip_fences(text: str) -> str:
    """Nova suele envolver el JSON en ```json ... ```; lo quitamos."""
    match = _FENCE.match(text)
    return match.group(1) if match else text.strip()


class _Completions:
    def __init__(self, runtime):
        self._runtime = runtime

    def create(self, model, messages, response_format=None, max_tokens=4096, **_):
        system = [
            {"text": m["content"]} for m in messages if m["role"] == "system"
        ]
        chat = [
            {"role": m["role"], "content": [{"text": m["content"]}]}
            for m in messages
            if m["role"] != "system"
        ]
        kwargs = {
            "modelId": model,
            "messages": chat,
            "inferenceConfig": {"maxTokens": max_tokens},
        }
        if system:
            kwargs["system"] = system

        response = self._runtime.converse(**kwargs)
        parts = response["output"]["message"]["content"]
        text = "".join(p.get("text", "") for p in parts)
        if response_format and response_format.get("type") == "json_object":
            text = _strip_fences(text)

        message = SimpleNamespace(content=text)
        return SimpleNamespace(choices=[SimpleNamespace(message=message)])


class BedrockClient:
    def __init__(self, region_name: str | None = None):
        runtime = boto3.client(
            "bedrock-runtime",
            region_name=region_name
            or os.environ.get("AWS_REGION")
            or DEFAULT_REGION,
        )
        self.chat = SimpleNamespace(completions=_Completions(runtime))
