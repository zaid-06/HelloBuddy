import React, { useState, useRef, useEffect } from "react";
import { Plus, Send, Mic } from "lucide-react";

export default function ChatBot() {
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const chatContainerRef = useRef(null); // ✅ ye sirf messages div ke liye hoga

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
    if (inputValue.trim() === "") return;

    const userMsg = { sender: "user", text: inputValue };
    setMessages((prev) => [...prev, userMsg]);
    const prompt = inputValue;
    setInputValue("");

    try {
      setLoading(true);

      const res = await fetch("http://localhost:4000/conversation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: prompt }),
      });

      const data = await res.json();

      const botMsg = {
        sender: "bot",
        corrected: data.valid === "false" ? data.corrected : "",
        text: data.reply || data.error || "No response",
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errMsg = { sender: "bot", text: "⚠️ Network error" };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex fixed flex-col h-screen w-full overflow-hidden">
      {/* 🌆 Background */}
      <img
        className="absolute inset-0 w-full h-full object-cover -z-10"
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
              key={index}
              className={`px-3 py-2 rounded-xl w-fit max-w-[80%] ${
                msg.sender === "user"
                  ? "bg-blue-500 text-white ml-auto"
                  : "bg-gray-200 text-gray-800 mr-auto"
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
          {loading && <p>🤖 Typing...</p>}
        </div>
      </div>

      {/* ✅ Fixed Input Bar */}
      <div className="mb-4 left-0 right-0 flex justify-center px-4">
        <div className="flex items-center bg-white dark:bg-gray-800 rounded-4xl shadow-md px-3 py-2 w-[60%] max-w-3xl border border-gray-200 dark:border-gray-700">
          {/* Left icon */}
          <button className="flex items-center justify-center bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full p-2 transition">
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
            <button className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              <Mic className="h-4 w-4 text-gray-500 dark:text-gray-300" />
            </button>

            <button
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
