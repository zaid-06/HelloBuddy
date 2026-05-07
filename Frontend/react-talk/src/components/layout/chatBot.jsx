import React, { useState, useRef, useEffect, useCallback } from "react";
import { Plus, Send, Mic } from "lucide-react";
import { useConversations } from "../../context/ConversationContext.jsx";

function mapApiMessages(msgs) {
  if (!Array.isArray(msgs)) return [];
  return msgs.map((m) => ({
    sender: m.sender,
    text: m.text ?? "",
    corrected: m.corrected,
    id: m._id,
  }));
}

export default function ChatBot() {
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const {
    activeConversationId,
    createConversation,
    fetchConversation,
    appendMessage,
    refreshConversations,
  } = useConversations();

  const chatContainerRef = useRef(null); // ✅ ye sirf messages div ke liye hoga
  /** Avoid reloading from server mid-send when `createConversation()` updates active id. */
  const sendingRef = useRef(false);

  const loadThread = useCallback(async () => {
    if (!activeConversationId) {
      setMessages([]);
      return;
    }
    const c = await fetchConversation(activeConversationId);
    if (c?.messages) setMessages(mapApiMessages(c.messages));
    else setMessages([]);
  }, [activeConversationId, fetchConversation]);

  useEffect(() => {
    if (sendingRef.current) return;
    loadThread();
  }, [loadThread]);

  useEffect(() => {
    // ✅ scroll only inside message area
    const container = chatContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth", // smooth scroll
      });
    }
  }, [messages]);

  async function handleSend() {
    const prompt = inputValue.trim();
    if (prompt === "" || loading) return;

    setInputValue("");

    sendingRef.current = true;

    // User message turant dikhna chahiye — AI ka wait nahi
    const userMsgId = `local-user-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: prompt, id: userMsgId },
    ]);

    try {
      setLoading(true);

      // AI — Mongo se pehle fail ho to bhi upar wala user bubble rehta hai
      let res;
      try {
        res = await fetch("http://localhost:4000/conversation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: prompt }),
        });
      } catch (netErr) {
        console.error(netErr);
        throw new Error(
          "Cannot reach AI on http://localhost:4000 — start Backend/AIWork (python app.py)."
        );
      }

      const raw = await res.text();
      let data = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error(
          `AI returned non-JSON (${res.status}). Check Flask logs on port 4000.`
        );
      }

      if (!res.ok) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : `AI error (${res.status})`
        );
      }

      const botText = data.reply ?? data.error ?? "No response";
      const corrected =
        data.valid === "false" || data.valid === false ? data.corrected : "";

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: botText,
          ...(corrected ? { corrected } : {}),
          id: `local-bot-${Date.now()}`,
        },
      ]);

      // Persist when logged in (optional — failures don't block the reply above).
      const token = localStorage.getItem("token");
      if (token) {
        try {
          let convId = activeConversationId;
          if (!convId) {
            const created = await createConversation();
            convId = created._id;
          }
          await appendMessage(convId, { sender: "user", text: prompt });
          await appendMessage(convId, {
            sender: "bot",
            text: botText,
            ...(corrected ? { corrected } : {}),
          });
          await refreshConversations();
          const c = await fetchConversation(convId);
          if (c?.messages?.length)
            setMessages(mapApiMessages(c.messages));
        } catch (persistErr) {
          console.warn("Saved chat unavailable:", persistErr?.message ?? persistErr);
        }
      }
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: `⚠️ ${error?.message ?? "Request failed."}`,
          id: `local-err-${Date.now()}`,
        },
      ]);
    } finally {
      sendingRef.current = false;
      setLoading(false);
    }
  }

  async function handleNewChat() {
    if (!localStorage.getItem("token")) {
      alert("Please log in to start a saved chat.");
      return;
    }
    try {
      await createConversation();
      setMessages([]);
    } catch (e) {
      console.error(e);
      alert("Could not start a new chat.");
    }
  }

  return (
    <div className="relative flex fixed flex-col h-screen w-full overflow-hidden bg-transparent dark:bg-black">
      {/* 🌆 Light: banner image | Dark: solid black (no image) */}
      <img
        className="absolute inset-0 w-full h-full object-cover -z-10 dark:hidden"
        src="/images/banner-background.webp"
        alt=""
      />

      {/* ✅ Scrollable message area */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto w-full flex justify-center mt-2 mb-4 "
        style={{
          overflowAnchor: "none",
          maxHeight: "80vh", // ✅ chat area fixed height
        }}
      >
        <div className="w-[60%] max-w-3xl space-y-2 text-sm text-gray-700 dark:text-gray-200 px-2">
          {messages.map((msg, index) => (
            <div
              key={msg.id || index}
              className={`px-3 py-2 rounded-xl w-fit max-w-[80%] ${
                msg.sender === "user"
                  ? "bg-blue-500 text-white ml-auto"
                  : "bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-100 mr-auto"
              }`}
            >
              {msg.corrected && (
                <p className="text-red-500 font-semibold mb-1">
                  {msg.corrected}
                </p>
              )}
              {msg.text}
            </div>
          ))}

          {/* {loading && <p className="text-center text-gray-500">🤖 Typing...</p>} */}
          {loading && (
            <p className="text-gray-600 dark:text-gray-400">🤖 Typing...</p>
          )}
        </div>
      </div>

      {/* ✅ Fixed Input Bar */}
      <div className="mb-4 left-0 right-0 flex justify-center px-4">
        <div className="flex items-center bg-white dark:bg-black rounded-4xl shadow-md px-3 py-2 w-[60%] max-w-3xl border border-gray-200 dark:border-gray-800">
          {/* Left icon */}
          <button
            type="button"
            onClick={handleNewChat}
            className="flex items-center justify-center bg-gray-100 dark:bg-black hover:bg-gray-200 dark:hover:bg-gray-900 rounded-full p-2 transition border border-transparent dark:border-gray-800"
            aria-label="New chat"
            title="New chat"
          >
            <Plus className="h-5 w-5 text-gray-600 dark:text-gray-300" />
          </button>

          {/* Input field */}
          <input
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !loading) {
                handleSend();
              }
            }}
            value={inputValue}
            type="text"
            placeholder="Message HelloBuddy..."
            className="flex-1 bg-transparent focus:outline-none px-3 text-gray-700 dark:text-gray-200 text-sm"
          />

          {/* Right icons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition dark:bg-black"
              aria-label="Voice input"
            >
              <Mic className="h-4 w-4 text-gray-500 dark:text-gray-300" />
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={handleSend}
              className="p-1.5 rounded-full bg-blue-500 hover:bg-blue-600 transition shadow-sm hover:shadow-blue-300"
            >
              {loading ? "..." : <Send className="h-4 w-4 text-white" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
