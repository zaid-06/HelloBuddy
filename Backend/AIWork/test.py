# # # import os
# # # import uuid
# # # import requests
# # # from flask import Flask, request, jsonify
# # # from flask_cors import CORS
# # # from dotenv import load_dotenv
# # # from langchain_google_genai import ChatGoogleGenerativeAI
# # # from langchain.chains import ConversationChain
# # # from langchain.memory import ConversationBufferMemory
# # # from langchain.prompts import PromptTemplate

# # # load_dotenv()

# # # app = Flask(__name__)
# # # CORS(app)

# # # # ✅ Load keys
# # # GEMINI_KEY = os.getenv("GEMINI_API_KEY")
# # # ELEVEN_KEY = os.getenv("ELEVEN_API_KEY")
# # # ELEVEN_VOICE_ID = os.getenv("ELEVEN_VOICE_ID", "pNInz6obpgDQGcFmaJgB")
# # # AUDIO_FOLDER = os.getenv("AUDIO_FOLDER", "./generated_audio")
# # # os.makedirs(AUDIO_FOLDER, exist_ok=True)

# # # # ✅ Initialize Gemini (via LangChain)
# # # llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash", google_api_key=GEMINI_KEY)
# # # memory = ConversationBufferMemory(return_messages=True)

# # # prompt = PromptTemplate(
# # #     input_variables=["history", "input"],
# # #     template=(
# # #         "You are a friendly AI assistant. "
# # #         "Maintain full conversation context.\n\n"
# # #         "Conversation so far:\n{history}\n\n"
# # #         "User: {input}\nAI:"
# # #     ),
# # # )

# # # conversation = ConversationChain(llm=llm, memory=memory, prompt=prompt)


# # # def generate_tts(text):
# # #     """Convert text to speech using ElevenLabs."""
# # #     try:
# # #         url = f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVEN_VOICE_ID}"
# # #         headers = {
# # #             "xi-api-key": ELEVEN_KEY,
# # #             "Content-Type": "application/json"
# # #         }
# # #         payload = {
# # #             "text": text,
# # #             "model_id": "eleven_monolingual_v1",
# # #             "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}
# # #         }

# # #         r = requests.post(url, headers=headers, json=payload)
# # #         r.raise_for_status()

# # #         file_path = os.path.join(AUDIO_FOLDER, f"{uuid.uuid4()}.mp3")
# # #         with open(file_path, "wb") as f:
# # #             f.write(r.content)

# # #         return f"/audio/{os.path.basename(file_path)}"
# # #     except Exception as e:
# # #         print("TTS Error:", e)
# # #         return None


# # # @app.route("/api/message", methods=["POST"])
# # # def chat():
# # #     try:
# # #         data = request.get_json()
# # #         transcript = data.get("transcript", "").strip()
# # #         if not transcript:
# # #             return jsonify({"error": "No transcript provided"}), 400

# # #         # 🧠 Get AI reply from Gemini
# # #         result = conversation.invoke({"input": transcript})
# # #         reply = (
# # #             result.get("response")
# # #             or result.get("text")
# # #             or result.get("output_text", "")
# # #         ).strip()

# # #         # 🔊 Generate voice reply
# # #         audio_url = generate_tts(reply)

# # #         return jsonify({"reply": reply, "audio_url": audio_url})
# # #     except Exception as e:
# # #         print("Error:", e)
# # #         return jsonify({"error": str(e)}), 500

# # # @app.route("/get_token")
# # # def get_token():
# # #     import requests
# # #     headers = {"authorization": os.getenv("ASSEMBLYAI_API_KEY")}
# # #     res = requests.post("https://api.assemblyai.com/v2/realtime/token", headers=headers)
# # #     return res.json(), res.status_code



# # # @app.route("/audio/<filename>")
# # # def serve_audio(filename):
# # #     from flask import send_from_directory
# # #     return send_from_directory(AUDIO_FOLDER, filename)


# # # if __name__ == "__main__":
# # #     app.run(host="0.0.0.0", port=4000, debug=True)


# # import os
# # import uuid
# # import logging
# # import requests
# # from flask import Flask, request, jsonify, send_from_directory
# # from flask_cors import CORS
# # from dotenv import load_dotenv
# # import assemblyai as aai
# # from assemblyai.streaming.v3 import (
# #     BeginEvent,
# #     StreamingClient,
# #     StreamingClientOptions,
# #     StreamingError,
# #     StreamingEvents,
# #     StreamingParameters,
# #     StreamingSessionParameters,
# #     TerminationEvent,
# #     TurnEvent,
# # )
# # from langchain_google_genai import ChatGoogleGenerativeAI
# # from langchain.chains import ConversationChain
# # from langchain.memory import ConversationBufferMemory
# # from langchain.prompts import PromptTemplate

# # # -----------------------------------------------------------
# # # 🔹 Load environment and configuration
# # # -----------------------------------------------------------
# # load_dotenv()

# # app = Flask(__name__)
# # CORS(app)

# # ASSEMBLYAI_KEY = os.getenv("ASSEMBLYAI_API_KEY")
# # print("ASSEMBLYAI_KEY: ",ASSEMBLYAI_KEY)
# # GEMINI_KEY = os.getenv("GEMINI_API_KEY")
# # ELEVEN_KEY = os.getenv("ELEVEN_API_KEY")
# # ELEVEN_VOICE_ID = os.getenv("ELEVEN_VOICE_ID", "pNInz6obpgDQGcFmaJgB")
# # AUDIO_FOLDER = os.getenv("AUDIO_FOLDER", "./generated_audio")
# # os.makedirs(AUDIO_FOLDER, exist_ok=True)

# # logging.basicConfig(level=logging.INFO)
# # logger = logging.getLogger(__name__)

# # # -----------------------------------------------------------
# # # 🔹 Gemini setup (LangChain)
# # # -----------------------------------------------------------
# # llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash", google_api_key=GEMINI_KEY)
# # memory = ConversationBufferMemory(return_messages=True)
# # prompt = PromptTemplate(
# #     input_variables=["history", "input"],
# #     template=(
# #         "You are a friendly AI assistant. "
# #         "Maintain full conversation context.\n\n"
# #         "Conversation so far:\n{history}\n\n"
# #         "User: {input}\nAI:"
# #     ),
# # )
# # conversation = ConversationChain(llm=llm, memory=memory, prompt=prompt)

# # # -----------------------------------------------------------
# # # 🔹 ElevenLabs Text-to-Speech
# # # -----------------------------------------------------------
# # def generate_tts(text):
# #     """Convert text to speech using ElevenLabs API"""
# #     try:
# #         url = f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVEN_VOICE_ID}"
# #         headers = {"xi-api-key": ELEVEN_KEY, "Content-Type": "application/json"}
# #         payload = {
# #             "text": text,
# #             "model_id": "eleven_monolingual_v1",
# #             "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},
# #         }

# #         res = requests.post(url, headers=headers, json=payload)
# #         res.raise_for_status()

# #         file_path = os.path.join(AUDIO_FOLDER, f"{uuid.uuid4()}.mp3")
# #         with open(file_path, "wb") as f:
# #             f.write(res.content)

# #         return f"/audio/{os.path.basename(file_path)}"
# #     except Exception as e:
# #         logger.error(f"TTS Error: {e}")
# #         return None

# # # -----------------------------------------------------------
# # # 🔹 AssemblyAI Realtime Streaming Handlers
# # # -----------------------------------------------------------



# # # -----------------------------------------------------------
# # # 🔹 Gemini Chat Endpoint
# # # -----------------------------------------------------------
# # @app.route("/api/message", methods=["POST"])
# # def chat():
# #     try:
# #         data = request.get_json()
# #         transcript = data.get("transcript", "").strip()
# #         if not transcript:
# #             return jsonify({"error": "No transcript provided"}), 400

# #         # 🧠 Gemini reply
# #         result = conversation.invoke({"input": transcript})
# #         reply = (
# #             result.get("response")
# #             or result.get("text")
# #             or result.get("output_text", "")
# #         ).strip()

# #         # 🎧 Generate voice
# #         audio_url = generate_tts(reply)

# #         return jsonify({"reply": reply, "audio_url": audio_url})
# #     except Exception as e:
# #         logger.error(f"Chat Error: {e}")
# #         return jsonify({"error": str(e)}), 500




# # # -----------------------------------------------------------
# # # 🔹 Serve generated audio
# # # -----------------------------------------------------------
# # @app.route("/audio/<filename>")
# # def serve_audio(filename):
# #     return send_from_directory(AUDIO_FOLDER, filename)

# # # -----------------------------------------------------------
# # # 🔹 Run Flask App
# # # -----------------------------------------------------------
# # if __name__ == "__main__":
# #     app.run(host="0.0.0.0", port=4000, debug=True)


# import os
# import uuid
# import logging
# import requests
# from flask import Flask, request, jsonify, send_from_directory
# from flask_cors import CORS
# from dotenv import load_dotenv
# from langchain_google_genai import ChatGoogleGenerativeAI
# from langchain.chains import ConversationChain
# from langchain.memory import ConversationBufferMemory
# from langchain.prompts import PromptTemplate

# # -----------------------------------------------------------
# # 🔹 Load Environment and Config
# # -----------------------------------------------------------
# load_dotenv()

# app = Flask(__name__)
# CORS(app)

# GEMINI_KEY = os.getenv("GEMINI_API_KEY")
# ELEVEN_KEY = os.getenv("ELEVEN_API_KEY")
# ELEVEN_VOICE_ID = os.getenv("ELEVEN_VOICE_ID", "yM93hbw8Qtvdma2wCnJG")
# AUDIO_FOLDER = os.getenv("AUDIO_FOLDER", "./generated_audio")
# os.makedirs(AUDIO_FOLDER, exist_ok=True)

# logging.basicConfig(level=logging.INFO)
# logger = logging.getLogger(__name__)

# # -----------------------------------------------------------
# # 🔹 Initialize Gemini (LangChain)
# # -----------------------------------------------------------
# llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash", google_api_key=GEMINI_KEY)
# memory = ConversationBufferMemory(return_messages=True)

# prompt = PromptTemplate(
#     input_variables=["history", "input"],
#     template=(
#         "You are a friendly AI assistant. "
#         "Maintain full conversation context.\n\n"
#         "Conversation so far:\n{history}\n\n"
#         "User: {input}\nAI:"
#     ),
# )

# conversation = ConversationChain(llm=llm, memory=memory, prompt=prompt)

# # -----------------------------------------------------------
# # 🔹 ElevenLabs Text-to-Speech (TTS)
# # -----------------------------------------------------------
# def generate_tts(text):
#     """Convert text to speech using ElevenLabs API"""
#     try:
#         url = f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVEN_VOICE_ID}"
#         headers = {"xi-api-key": ELEVEN_KEY, "Content-Type": "application/json"}
#         payload = {
#             "text": text,
#             "model_id": "eleven_monolingual_v1",
#             "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},
#         }

#         res = requests.post(url, headers=headers, json=payload)
#         res.raise_for_status()

#         file_path = os.path.join(AUDIO_FOLDER, f"{uuid.uuid4()}.mp3")
#         with open(file_path, "wb") as f:
#             f.write(res.content)

#         return f"/audio/{os.path.basename(file_path)}"
#     except Exception as e:
#         logger.error(f"TTS Error: {e}")
#         return None

# # -----------------------------------------------------------
# # 🔹 Chat Endpoint (Gemini + ElevenLabs)
# # -----------------------------------------------------------
# @app.route("/api/message", methods=["POST"])
# def chat():
#     try:
#         data = request.get_json()
#         transcript = data.get("transcript", "").strip()
#         if not transcript:
#             return jsonify({"error": "No transcript provided"}), 400

#         # 🧠 Get AI Reply from Gemini
#         result = conversation.invoke({"input": transcript})
#         reply = (
#             result.get("response")
#             or result.get("text")
#             or result.get("output_text", "")
#         ).strip()

#         # 🔊 Convert AI reply to voice
#         audio_url = generate_tts(reply)

#         return jsonify({"reply": reply, "audio_url": audio_url})
#     except Exception as e:
#         logger.error(f"Chat Error: {e}")
#         return jsonify({"error": str(e)}), 500

# # -----------------------------------------------------------
# # 🔹 Serve Generated Audio
# # -----------------------------------------------------------
# @app.route("/audio/<filename>")
# def serve_audio(filename):
#     return send_from_directory(AUDIO_FOLDER, filename)

# # -----------------------------------------------------------
# # 🔹 Run Flask App
# # -----------------------------------------------------------
# if __name__ == "__main__":
#     app.run(host="0.0.0.0", port=4000, debug=True)
