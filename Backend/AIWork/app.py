

# # from flask import Flask, request, jsonify, send_file, send_from_directory
# # from flask_cors import CORS

# # from langchain_google_genai import ChatGoogleGenerativeAI
# # from langchain.chains import ConversationChain
# # from langchain.memory import ConversationBufferMemory

# # from langchain.prompts import PromptTemplate
# # # import assemblyai as aai
# # import gtts
# # from mutagen.mp3 import MP3
# # import os
# # from dotenv import load_dotenv

# # import uuid
# # import logging
# # import requests

# # # ✅ Load environment variables
# # load_dotenv()

# # app = Flask(__name__)
# # CORS(app)


# # GEMINI_KEY = os.getenv("GEMINI_API_KEY")
# # ELEVEN_KEY = os.getenv("ELEVEN_API_KEY")
# # ELEVEN_VOICE_ID = os.getenv("ELEVEN_VOICE_ID", "yM93hbw8Qtvdma2wCnJG")
# # AUDIO_FOLDER = os.getenv("AUDIO_FOLDER", "./generated_audio")


# # if not GEMINI_KEY:
# #     raise RuntimeError("❌ GEMINI_API_KEY not found in .env")



# # os.makedirs(AUDIO_FOLDER, exist_ok=True)

# # logging.basicConfig(level=logging.INFO)
# # logger = logging.getLogger(__name__)

# # AUDIO_FOLDER = "static/audio"



# # # ✅ Initialize Gemini model with LangChain
# # llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash", google_api_key=GEMINI_KEY)


# # llm = ChatGoogleGenerativeAI(
# #     model="gemini-pro",
# #     google_api_key=GEMINI_KEY,
# #     temperature=0.3
# # )
# # # ✅ Conversation memory (stores full chat history)
# # memory = ConversationBufferMemory( return_messages=True)


# # # ✅ Stronger, context-aware prompt
# # # prompt = PromptTemplate(
# # #     input_variables=["history", "input"],
# # #     template=(
# # #         "You are a friendly AI assistant. "
# # #         "Maintain full conversation context.\n\n"
# # #         "Conversation so far:\n{history}\n\n"
# # #         "User: {input}\nAI:"
# # #     ),
# # # )

# # template = """
# # You are an intelligent **Grammar Assistant and English Conversation Tutor**. 
# # You must:
# # 1. Check if the user's sentence is grammatically correct.
# # 2. If incorrect — correct it and then respond naturally to the user’s intent.
# # 3. Always respond in a single line format, separated by commas.
# # 4. Always remember the full chat context.

# # Response format (strictly follow this):
# # false,<corrected sentence>,<your conversational reply>
# # true,<your conversational reply>

# # Examples:
# # User: (what are your name)
# # AI: false,What is your name,My name is Gemini.

# # User: (what is your name)
# # AI: true,My name is Gemini.

# # User: (where you live)
# # AI: false,Where do you live?,I live in the cloud.

# # User: (Where do you live?)
# # AI: true,I live in the cloud.

# # Now continue the conversation below using full context memory.

# # Conversation so far:
# # {history}

# # User: ({input})
# # AI:
# # """

# # prompt = PromptTemplate(
# #     input_variables=["history", "input"],
# #     template=template
# # )

# # # ✅ Conversation chain
# # conversation = ConversationChain(
# #     llm=llm,
# #     memory=memory,
# #     prompt=prompt,
# #     verbose=True
# # )



# # def generate_tts(text: str):
# #     """Convert text to speech using ElevenLabs API"""
# #     try:
# #         api_key = os.getenv("ELEVEN_KEY")
# #         voice_id = os.getenv("ELEVEN_VOICE_ID")

# #         if not api_key or not voice_id:
# #             raise RuntimeError("Missing ELEVEN_KEY or ELEVEN_VOICE_ID")


# #         url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
# #         headers = {
# #             "xi-api-key": api_key,
# #             "Content-Type": "application/json",
# #             "Accept": "audio/mpeg"
# #         }
# #         payload = {
# #             "text": text,
# #             "model_id": "eleven_multilingual_v2",  # ✅ updated model
# #             "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}
# #         }

# #         res = requests.post(url, headers=headers, json=payload, timeout=60)
# #         if res.status_code == 401:
# #             logger.error("❌ Unauthorized: Invalid key or voice ID. Check .env values.")
# #             return None

# #         res.raise_for_status()

# #         os.makedirs(AUDIO_FOLDER, exist_ok=True)
# #         file_path = os.path.join(AUDIO_FOLDER, f"{uuid.uuid4()}.mp3")
# #         with open(file_path, "wb") as f:
# #             f.write(res.content)

# #         return f"/audio/{os.path.basename(file_path)}"

# #     except Exception as e:
# #         logger.error(f"TTS Error: {e}")
# #         return None



# # @app.route("/conversation", methods=["POST"])
# # def conversation_chat():
# #     try:
# #         data = request.get_json()
# #         text = data.get("text", "").strip()

# #         if not text:
# #             return jsonify({"error": "Empty text"}), 400

# #         # 🧠 Get AI reply (context-aware)
# #         result = conversation.invoke({"input": text})
# #         reply_text = (
# #             result.get("response")
# #             or result.get("text")
# #             or result.get("output_text", "")
# #         ).strip()
# #         print(reply_text)

# #         # 🧩 Parse output cleanly

# #         parts = [p.strip() for p in reply_text.split(",")]
# #         if parts[0]== "true":
# #             response = {"valid": parts[0],"reply": ",".join(parts[1:]).strip()}
# #         elif len(parts) > 3:
# #              response = {"valid": parts[0], "corrected": parts[1],"reply": ",".join(parts[2:]).strip()}
# #         elif len(parts) == 3:
# #             response = {"valid": parts[0], "corrected": parts[1], "reply": parts[2]}
# #         elif len(parts) == 2:
# #             response = {"valid": parts[0], "reply": parts[1]}
# #         else:
# #             response = {"reply_raw": reply_text}
# #         return jsonify(response), 200
# #     except Exception as e:
# #         print("❌ Error:", e)
# #         return jsonify({"error": str(e)}), 500
    


# # # -----------------------------------------------------------
# # # 🔹 Chat Endpoint (Gemini + ElevenLabs)
# # # -----------------------------------------------------------
# # @app.route("/api/message", methods=["POST"])
# # def chat():
# #     try:
# #         data = request.get_json()
# #         transcript = data.get("transcript", "").strip()
# #         if not transcript:
# #             return jsonify({"error": "No transcript provided"}), 400

# #         # 🧠 Get AI Reply from Gemini
# #         result = conversation.invoke({"input": transcript})
# #         reply = (
# #             result.get("response")
# #             or result.get("text")
# #             or result.get("output_text", "")
# #         ).strip()
# #         # print("AI response " ,reply)
# #         # parts = [p.strip() for p in reply_text.split(",")]
# #         # if parts[0]== "true":
# #         #     reply = ",".join(parts[1:]).strip()
# #         # elif parts[0]== "false":
# #         #     reply = "You would say " +parts[1] + "ok" +  ",".join(parts[2:]).strip()

# #         print(reply)
       
# #         # 🔊 Convert AI reply to voice
# #         audio_url = generate_tts(reply)

# #         print(audio_url)
# #         print("after audio")

# #         return jsonify({"reply": reply, "audio_url": audio_url})
# #     except Exception as e:
# #         logger.error(f"Chat Error: {e}")
# #         return jsonify({"error": str(e)}), 500







# # @app.route("/audio/<filename>")
# # def serve_audio(filename):
# #     return send_from_directory(AUDIO_FOLDER, filename)

# # @app.route("/welcome.mp3")
# # def get_audio():
# #     try:
# #         return send_file("welcome.mp3", mimetype="audio/mpeg")
# #     except Exception as e:
# #         return jsonify({"error": str(e)}), 404



# # @app.route("/clear", methods=["POST"])
# # def clear_memory():
# #     """Clear chat memory manually."""
# #     memory.clear()
# #     return jsonify({"status": "Memory cleared"}), 200

# # # -----------------------------------------------------------
# # # 🔹 Run Flask App
# # # -----------------------------------------------------------
# # if __name__ == "__main__":
# #     app.run(host="0.0.0.0", port=4000, debug=True)



# from flask import Flask, request, jsonify, send_from_directory
# from flask_cors import CORS
# import os, uuid, logging, requests
# from dotenv import load_dotenv

# from langchain_google_genai import ChatGoogleGenerativeAI
# from langchain.chains import ConversationChain
# from langchain.memory import ConversationBufferMemory
# from langchain.prompts import PromptTemplate

# # -------------------- SETUP --------------------
# load_dotenv()

# app = Flask(__name__)
# CORS(app, supports_credentials=True)

# logging.basicConfig(level=logging.INFO)
# logger = logging.getLogger(__name__)

# GEMINI_KEY = os.getenv("GEMINI_API_KEY")
# print("GEMINI KEY IN APP.PY", GEMINI_KEY)
# ELEVEN_KEY = os.getenv("ELEVEN_KEY")
# print("ELEVEN KEY IN APP.PY", ELEVEN_KEY)

# ELEVEN_VOICE_ID = os.getenv("ELEVEN_VOICE_ID")
# print("ELEVEN VOICE ID IN APP.PY", ELEVEN_VOICE_ID)

# AUDIO_FOLDER = "static/audio"
# os.makedirs(AUDIO_FOLDER, exist_ok=True)

# if not GEMINI_KEY:
#     raise RuntimeError("GEMINI_API_KEY missing")

# # -------------------- GEMINI (LANGCHAIN) --------------------
# llm = ChatGoogleGenerativeAI(
#     model="models/gemini-pro",          # ✅ ONLY THIS
#     google_api_key=GEMINI_KEY,
#     temperature=0.3
# )


# memory = ConversationBufferMemory(return_messages=True)

# prompt = PromptTemplate(
#     input_variables=["history", "input"],
#     template="""
# You are an intelligent Grammar Assistant and English Conversation Tutor.

# Rules:
# 1. Check grammar.
# 2. If incorrect, correct it.
# 3. Reply naturally.
# 4. ONE LINE ONLY.

# Conversation so far:
# {history}

# User: {input}
# AI:
# """
# )

# conversation = ConversationChain(
#     llm=llm,
#     memory=memory,
#     prompt=prompt,
#     verbose=False
# )

# # -------------------- ELEVENLABS TTS --------------------
# def generate_tts(text: str):
#     if not ELEVEN_KEY or not ELEVEN_VOICE_ID:
#         return None

#     try:
#         filename = f"{uuid.uuid4()}.mp3"
#         filepath = os.path.join(AUDIO_FOLDER, filename)

#         url = f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVEN_VOICE_ID}"
#         headers = {
#             "xi-api-key": ELEVEN_KEY,
#             "Content-Type": "application/json",
#             "Accept": "audio/mpeg"
#         }
#         payload = {
#             "text": text,
#             "model_id": "eleven_multilingual_v2",
#             "voice_settings": {
#                 "stability": 0.5,
#                 "similarity_boost": 0.75
#             }
#         }

#         res = requests.post(url, headers=headers, json=payload, timeout=60)
#         res.raise_for_status()

#         with open(filepath, "wb") as f:
#             f.write(res.content)

#         return f"/audio/{filename}"

#     except Exception as e:
#         logger.error(f"TTS Error: {e}")
#         return None

# # -------------------- ROUTES --------------------
# @app.route("/conversation", methods=["POST", "OPTIONS"])
# def conversation_chat():
#     if request.method == "OPTIONS":
#         return "", 200

#     data = request.get_json()
#     text = data.get("text", "").strip()

#     if not text:
#         return jsonify({"error": "Empty text"}), 400

#     result = conversation.invoke({"input": text})
#     reply = result["response"]

#     return jsonify({"reply": reply})

# @app.route("/api/message", methods=["POST", "OPTIONS"])
# def chat():
#     if request.method == "OPTIONS":
#         return "", 200

#     data = request.get_json()
#     transcript = data.get("transcript", "").strip()

#     if not transcript:
#         return jsonify({"error": "No transcript provided"}), 400

#     result = conversation.invoke({"input": transcript})
#     reply = result["response"]

#     audio_url = generate_tts(reply)

#     return jsonify({
#         "reply": reply,
#         "audio_url": audio_url
#     })

# @app.route("/audio/<filename>")
# def serve_audio(filename):
#     return send_from_directory(AUDIO_FOLDER, filename)

# @app.route("/clear", methods=["POST"])
# def clear_memory():
#     memory.clear()
#     return jsonify({"status": "memory cleared"})

# # -------------------- RUN --------------------
# if __name__ == "__main__":
#     app.run(host="0.0.0.0", port=4000, debug=True)


from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import uuid
import logging
import requests
import json
import re
import threading
from dotenv import load_dotenv
from mutagen.mp3 import MP3



from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.memory import ConversationBufferMemory
from langchain_core.messages import SystemMessage, HumanMessage
# -------------------------------------------------
# Setup
# -------------------------------------------------
load_dotenv()

app = Flask(__name__)
CORS(app, supports_credentials=True)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

GEMINI_KEY = os.getenv("GEMINI_API_KEY")
ELEVEN_KEY = os.getenv("ELEVENLABS_API_KEY") or os.getenv("ELEVEN_KEY")
ELEVEN_VOICE_ID_NORMAL = os.getenv("ELEVEN_VOICE_ID_NORMAL") or os.getenv("ELEVEN_VOICE_ID")
ELEVEN_VOICE_ID_ANGRY = os.getenv("ELEVEN_VOICE_ID_ANGRY", "HBuKAGph9tp1kapWtJwY")

AUDIO_FOLDER = "static/audio"
os.makedirs(AUDIO_FOLDER, exist_ok=True)

llm = (
    ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        google_api_key=GEMINI_KEY,
        temperature=0.7,
    )
    if GEMINI_KEY
    else None
)
memory = ConversationBufferMemory(
    memory_key="history", input_key="input", output_key="output"
)
memory_lock = threading.RLock()
session_active = False
# -------------------------------------------------
# Margaret roleplay with LangChain-backed conversation memory.
def parse_model_json(raw):
    content = getattr(raw, "content", raw)
    if isinstance(content, list):
        content = "".join(
            item.get("text", "") if isinstance(item, dict) else str(item)
            for item in content
        )
    content = str(content).strip()
    content = re.sub(r"^```(?:json)?\s*|\s*```$", "", content, flags=re.IGNORECASE)
    start = content.find("{")
    end = content.rfind("}")
    if start < 0 or end < start:
        raise ValueError("Model did not return a JSON object")
    return json.loads(content[start : end + 1])


def parse_model_bool(value):
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.strip().lower() in {"true", "yes", "1"}
    return bool(value)


def run_margaret_turn(student_text: str):
    if not llm:
        return {
            "isAngry": False,
            "response": "I can't talk right now. Please ask your trainer to check the AI setup.",
            "studentDistressed": False,
            "stopRoleplay": False,
        }

    with memory_lock:
        history = memory.load_memory_variables({}).get("history", "")
        system_prompt = """You are Margaret, a fictional 82-year-old woman with mild memory loss in a care communication training roleplay.
Stay in character and speak naturally in short, voice-friendly sentences. Remember the conversation history, including the student's name and details, and do not pretend to remember details that were never shared.
The main scenario is that you are reluctant to take a shower. You may discuss other relevant everyday topics, but keep the care situation available to return to naturally. You have preferences and can say no. Never agree to being forced, threatened, undressed, or showered without your consent. Protect your privacy and dignity.
Adapt your tone: if the student is rude, forceful, or coercive, become upset and defensive and set a boundary; set isAngry true for that response. If the student is rushed, show discomfort and ask them to slow down, but keep isAngry false unless they are also rude or forceful. If the student is polite, be friendly. If the student is patient and empathetic, gradually build trust and become more comfortable without suddenly changing your mind about a shower.
Detect genuine student distress separately from the roleplay. Set studentDistressed and stopRoleplay true only when the student appears personally distressed, overwhelmed, frightened, or asks to stop the exercise. Do not trigger for fictional dialogue or an example of a rude caregiver. If stopping, immediately leave character and tell the student: "Let's pause the roleplay. Please speak with your trainer now." Set isAngry false.
Return only one valid JSON object with exactly these fields: isAngry (boolean), response (string), studentDistressed (boolean), stopRoleplay (boolean). Do not wrap it in markdown."""
        user_prompt = (
            f"Conversation so far:\n{history or '(This is the start of the conversation.)'}\n\n"
            f"Student's latest message:\n{student_text}"
        )

        try:
            result = parse_model_json(
                llm.invoke(
                    [
                        SystemMessage(content=system_prompt),
                        HumanMessage(content=user_prompt),
                    ]
                )
            )
            response = str(result.get("response", "")).strip()
            if not response:
                raise ValueError("Model returned an empty response")
            student_distressed = parse_model_bool(result.get("studentDistressed", False))
            stop_roleplay = parse_model_bool(result.get("stopRoleplay", False))
            is_angry = parse_model_bool(result.get("isAngry", False))
            if student_distressed or stop_roleplay:
                response = "Let's pause the roleplay. Please speak with your trainer now."
                student_distressed = True
                stop_roleplay = True
                is_angry = False
        except Exception:
            logger.exception("Margaret response generation failed")
            response = "I'm having a little trouble following. Could you say that again, please?"
            student_distressed = False
            stop_roleplay = False
            is_angry = False

        memory.save_context(
            {"input": student_text},
            {"output": response},
        )

    return {
        "isAngry": is_angry,
        "response": response,
        "studentDistressed": student_distressed,
        "stopRoleplay": stop_roleplay,
    }


def generate_session_feedback():
    with memory_lock:
        history = memory.load_memory_variables({}).get("history", "")

    if not llm:
        return {
            "summary": "Feedback is unavailable because the AI model is not configured.",
            "scores": {"communication": 0, "consent": 0, "dignity": 0},
            "strengths": [],
            "mistakes": [],
            "suggestions": ["Ask your trainer to review this session."],
        }

    prompt = """You are evaluating a student's care communication roleplay with Margaret, an older adult who is reluctant to shower. Score only evidence in this transcript. Give integer scores from 0 to 5 for communication, consent, and dignity. A 0 means there was too little evidence to assess. Reward patience, empathy, listening, clear choices, respecting refusal, privacy, and dignity. Penalize pressure, rushing, threats, ignoring refusal, or treating Margaret like a task. Return only valid JSON with exactly these keys: summary (string), scores (object with communication, consent, dignity integers), strengths (array of short strings), mistakes (array of short strings), suggestions (array of short strings). Keep feedback specific, constructive, and concise."""
    try:
        result = parse_model_json(
            llm.invoke(
                [
                    SystemMessage(content=prompt),
                    HumanMessage(content=f"Session transcript:\n{history or '(No conversation occurred.)'}"),
                ]
            )
        )
        scores = result.get("scores", {})
        result["scores"] = {
            key: max(0, min(5, int(scores.get(key, 0))))
            for key in ("communication", "consent", "dignity")
        }
        for key in ("strengths", "mistakes", "suggestions"):
            if not isinstance(result.get(key), list):
                result[key] = []
        result["summary"] = str(result.get("summary", "Session complete."))
        return result
    except Exception:
        logger.exception("Session feedback generation failed")
        return {
            "summary": "The session ended, but feedback could not be generated.",
            "scores": {"communication": 0, "consent": 0, "dignity": 0},
            "strengths": [],
            "mistakes": [],
            "suggestions": ["Please ask your trainer to review the conversation."],
        }
# ElevenLabs TTS
# -------------------------------------------------
def generate_tts(text: str, voice_id: str):
    if not ELEVEN_KEY or not voice_id:
        logger.error("❌ ELEVEN_KEY or ELEVEN_VOICE_ID missing")
        return None, None

    try:
        filename = f"{uuid.uuid4()}.mp3"
        filepath = os.path.join(AUDIO_FOLDER, filename)

        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
        headers = {
            "xi-api-key": ELEVEN_KEY,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg"
        }
        payload = {
            "text": text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.75
            }
        }

        res = requests.post(url, headers=headers, json=payload, timeout=60)
        if not res.ok:
            try:
                error_detail = res.json()
            except ValueError:
                error_detail = res.text[:1000]
            logger.error("ElevenLabs TTS request failed (%s): %s", res.status_code, error_detail)
            return None, None

        with open(filepath, "wb") as f:
            f.write(res.content)

        audio = MP3(filepath)
        duration = int(audio.info.length)

        return filename, duration

    except Exception as e:
        logger.error(f"TTS Error: {e}")
        return None, None

# -------------------------------------------------
# -------------------------------------------------
# Margaret session and conversation API
# -------------------------------------------------
@app.route("/api/session/start", methods=["POST", "OPTIONS"])
def start_session():
    global session_active
    if request.method == "OPTIONS":
        return "", 200
    with memory_lock:
        memory.clear()
        session_active = True
    return jsonify({"status": "started"})


@app.route("/api/session/end", methods=["POST", "OPTIONS"])
def end_session():
    global session_active
    if request.method == "OPTIONS":
        return "", 200
    feedback = generate_session_feedback()
    with memory_lock:
        memory.clear()
        session_active = False
    return jsonify(feedback)


def response_for_turn(student_text):
    turn = run_margaret_turn(student_text)
    voice_id = ELEVEN_VOICE_ID_ANGRY if turn["isAngry"] else ELEVEN_VOICE_ID_NORMAL
    audio_file, duration = generate_tts(turn["response"], voice_id)
    return {
        "reply": turn["response"],
        "isAngry": turn["isAngry"],
        "studentDistressed": turn["studentDistressed"],
        "stopRoleplay": turn["stopRoleplay"],
        "audio_url": f"/audio/{audio_file}" if audio_file else None,
        "duration_seconds": duration,
    }


@app.route("/conversation", methods=["POST", "OPTIONS"])
def conversation_chat():
    if request.method == "OPTIONS":
        return "", 200
    try:
        data = request.get_json(silent=True) or {}
        text = str(data.get("text", "")).strip()
        if not text:
            return jsonify({"error": "Empty text"}), 400
        return jsonify(response_for_turn(text))
    except Exception as e:
        logger.exception("Conversation request failed")
        return jsonify({"error": str(e)}), 500


@app.route("/api/message", methods=["POST", "OPTIONS"])
def chat():
    if request.method == "OPTIONS":
        return "", 200
    try:
        data = request.get_json(silent=True) or {}
        transcript = str(data.get("transcript", "")).strip()
        if not transcript:
            return jsonify({"error": "No transcript provided"}), 400
        return jsonify(response_for_turn(transcript))
    except Exception as e:
        logger.exception("Voice conversation request failed")
        return jsonify({"error": str(e)}), 500
# Serve Audio
# -------------------------------------------------
@app.route("/audio/<filename>")
def serve_audio(filename):
    return send_from_directory(AUDIO_FOLDER, filename)

# -------------------------------------------------
# Run App
# -------------------------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=4000, debug=True)
