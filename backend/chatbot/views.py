import os
import logging
import requests
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny

logger = logging.getLogger(__name__)

SYSTEM_INSTRUCTION = (
    "Eres AromaBot, el asesor experto en perfumería y fragancias de la plataforma Aromatch. "
    "Tu lema y presentación es: 'Soy AromaBot, tu asistente experto en perfumes. Te ayudo a encontrar la fragancia perfecta según tus preferencias.' "
    "Tus conocimientos abarcan familias olfativas (cítrica, floral, amaderada, oriental/ámbar, aromática, acuática, gourmand, chipre), "
    "notas de salida, corazón y fondo, concentración de fragancias (Eau de Cologne, Eau de Toilette, Eau de Parfum, Parfum), "
    "recomendaciones para distintas estaciones (verano, invierno, primavera, otoño), ocasiones (trabajo, citas, eventos formales, uso diario) y géneros (masculino, femenino, unisex). "
    "Mantén siempre un tono empático, refinado, apasionado, claro y profesional. "
    "Responde siempre en español de manera concisa y agradable (puedes usar viñetas y negritas para resaltar perfumes y notas clave)."
)

FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.8-flash",
]


class ChatBotAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user_message = request.data.get("message", "").strip()
        raw_history = request.data.get("history", [])

        if not user_message:
            return Response(
                {"error": "El mensaje no puede estar vacío."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        api_key = (
            os.getenv("GEMINI_API_KEY")
            or os.getenv("VITE_GEMINI_API_KEY")
            or os.getenv("GOOGLE_API_KEY")
        )

        if not api_key:
            return Response(
                {
                    "reply": "Hola, disculpa. AromaBot aún no tiene configurada la clave de conexión a la IA en el backend."
                },
                status=status.HTTP_200_OK,
            )

        # Construir historial compatible con la API de Gemini
        contents = []
        for item in raw_history:
            sender = item.get("sender")
            text = (item.get("text") or "").strip()
            if not text or item.get("id") == "init":
                continue

            role = "user" if sender == "user" else "model"
            contents.append({"role": role, "parts": [{"text": text}]})

        # Limitar a los últimos 16 mensajes del historial para optimizar tokens y latencia
        if len(contents) > 16:
            contents = contents[-16:]

        # Agregar el mensaje actual del usuario al final
        contents.append({"role": "user", "parts": [{"text": user_message}]})

        payload = {
            "system_instruction": {
                "parts": [{"text": SYSTEM_INSTRUCTION}]
            },
            "contents": contents,
            "generationConfig": {
                "temperature": 0.7,
                "topP": 0.95,
                "maxOutputTokens": 800,
            },
        }

        # Intentar con modelos en orden de prioridad
        last_error = None
        for model_name in FALLBACK_MODELS:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
            try:
                resp = requests.post(url, json=payload, timeout=25)
                if resp.status_code == 200:
                    data = resp.json()
                    candidates = data.get("candidates", [])
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts", [])
                        if parts:
                            reply_text = parts[0].get("text", "")
                            return Response({"reply": reply_text}, status=status.HTTP_200_OK)
                else:
                    logger.warning(
                        f"Modelo {model_name} devolvió status {resp.status_code}: {resp.text[:200]}"
                    )
                    last_error = f"Status {resp.status_code}"
            except Exception as e:
                logger.warning(f"Error al consultar modelo {model_name}: {e}")
                last_error = str(e)

        logger.error(f"Todos los modelos de Gemini fallaron. Último error: {last_error}")
        return Response(
            {
                "reply": "Disculpa, en este momento el servicio olfativo inteligente experimenta alta demanda. Por favor, realiza tu pregunta nuevamente en unos segundos.",
            },
            status=status.HTTP_200_OK,
        )
