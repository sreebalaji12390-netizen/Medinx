"""
MEDINEXUS — REAL GEMINI AI STREAMING FLASK BACKEND
Official Google GenAI Python SDK (google-genai)
"""

import os
import json
import logging
from flask import Flask, request, jsonify, send_from_directory, Response, stream_with_context
from flask_cors import CORS
from dotenv import load_dotenv

# Configure Clean Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s'
)
logger = logging.getLogger("medinexus-ai")

# 1. Initialize Flask App & Enable CORS
app = Flask(__name__, static_folder='.', static_url_path='')
CORS(app)

# 2. Medical AI System Instruction for Fast, Concise Clinical Education
SYSTEM_INSTRUCTION = """You are Medinexus AI, a fast, intelligent, and empathetic healthcare education assistant for the Medinexus platform.

STYLE & SPEED GUIDELINES:
- Provide clear, direct, and concise health guidance in simple, reassuring language.
- Keep answers focused (typically 2 to 4 short paragraphs or bullet points, under 150 words).
- Explain medical terms, vital signs (e.g., 120/80 mmHg), and health metrics clearly and directly.
- Help prepare practical questions for upcoming doctor consultations.
- Never generate long essays, unnecessary disclaimers, or excessive preamble.

CRITICAL MEDICAL SAFETY:
- You are an educational AI assistant, NOT a doctor. Never claim to diagnose conditions or change prescribed medications.
- Emergency notice: If severe symptoms (e.g., crushing chest pain, acute shortness of breath, signs of stroke) are described, prominently recommend immediate emergency medical services (911)."""

# 3. Helper to get initialized GenAI client
def get_genai_client():
    load_dotenv(override=True)
    api_key = os.getenv("GEMINI_API_KEY", "").strip()

    if not api_key or api_key == "YOUR_KEY_HERE":
        return None, None

    try:
        from google import genai
        client = genai.Client(api_key=api_key)
        return client, api_key
    except Exception as e:
        logger.error(f"Failed to initialize Google GenAI Client: {e.__class__.__name__}")
        return None, None


# 4. Static Root & Health Route Handlers
@app.route('/')
def root():
    return send_from_directory('.', 'index.html')


@app.route('/api/health', methods=['GET'])
def health_check():
    load_dotenv(override=True)
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    has_key = bool(api_key and api_key != "YOUR_KEY_HERE")
    return jsonify({
        "status": "online",
        "service": "Medinexus AI Backend",
        "sdk": "google-genai (official)",
        "streaming": True,
        "gemini_configured": has_key
    }), 200


# 5. Dedicated Real-Time Gemini AI Chat Endpoint (Streaming Enabled)
@app.route('/api/medinexus-ai', methods=['POST'])
def medinexus_ai_chat():
    try:
        data = request.get_json(force=True, silent=True)
        if not data or not isinstance(data, dict):
            return jsonify({
                "status": "error",
                "error": "Invalid request payload. Expected JSON object with 'message'."
            }), 400

        user_message = data.get("message", "").strip()
        if not user_message:
            return jsonify({
                "status": "error",
                "error": "User message cannot be empty."
            }), 400

        # Safety length limit
        if len(user_message) > 4000:
            user_message = user_message[:4000]

        # Retrieve Gemini Client
        client, api_key = get_genai_client()

        if not client:
            return jsonify({
                "status": "error",
                "error": "Gemini API key is not configured."
            }), 500

        from google.genai import types

        # Current active and reliable model candidates
        model_candidates = ["gemini-3.5-flash-lite", "gemini-3.6-flash"]
        config = types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            temperature=0.3,
            max_output_tokens=600
        )

        is_stream = data.get("stream", True) is not False

        # Non-streaming fallback if explicitly requested
        if not is_stream:
            for model_name in model_candidates:
                try:
                    response = client.models.generate_content(
                        model=model_name,
                        contents=user_message,
                        config=config
                    )
                    if response and response.text:
                        return jsonify({
                            "status": "success",
                            "response": response.text.strip(),
                            "model": model_name
                        }), 200
                except Exception as model_err:
                    logger.warning(f"Model {model_name} invocation failed: {model_err.__class__.__name__}")
            return jsonify({
                "status": "error",
                "error": "Medinexus AI is temporarily unavailable. Please try again in a moment."
            }), 503

        # Ultra-Fast Real SSE Streaming Generator
        def generate():
            success = False
            for model_name in model_candidates:
                try:
                    response_stream = client.models.generate_content_stream(
                        model=model_name,
                        contents=user_message,
                        config=config
                    )
                    for chunk in response_stream:
                        if chunk.text:
                            yield f"data: {json.dumps({'chunk': chunk.text})}\n\n"
                    success = True
                    yield "data: [DONE]\n\n"
                    break
                except Exception as stream_err:
                    logger.warning(f"Stream on {model_name} failed: {stream_err}")
                    continue

            if not success:
                yield f"data: {json.dumps({'error': 'Medinexus AI is temporarily unavailable. Please try again in a moment.'})}\n\n"
                yield "data: [DONE]\n\n"

        return Response(
            stream_with_context(generate()),
            mimetype='text/event-stream',
            headers={
                'Cache-Control': 'no-cache',
                'X-Accel-Buffering': 'no',
                'Connection': 'keep-alive'
            }
        )

    except Exception as e:
        logger.error(f"Server error in /api/medinexus-ai: {e.__class__.__name__}")
        return jsonify({
            "status": "error",
            "error": "Medinexus AI is temporarily unavailable. Please try again in a moment."
        }), 500


if __name__ == '__main__':
    load_dotenv(override=True)
    port = int(os.environ.get("PORT", 5000))
    print(f"Starting Medinexus AI Streaming Flask Server on http://127.0.0.1:{port}")
    app.run(host='127.0.0.1', port=port, debug=False, threaded=True)
