import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Bot, User } from "lucide-react";
import { Link } from "react-router-dom";

const StudentChat = () => {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const token = localStorage.getItem("access");

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setQuestion("");
    setIsTyping(true);

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/gemini-chat/",
        { question },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessages((prev) => [
        ...prev,
        { role: "bot", text: res.data.reply },
      ]);
    } catch (err) {
      console.error("Error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "❌ Error: Could not get a response from Gemini." },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-indigo-100 flex justify-center items-center p-6">
      <div className="w-full max-w-2xl h-[90vh] bg-white p-6 md:p-8 rounded-xl shadow-xl flex flex-col">
        
        {/* 🔗 Breadcrumbs */}
        <div className="text-sm text-gray-500 mb-2">
          <Link to="/student/dashboard" className="hover:underline text-blue-600">
            Dashboard
          </Link>{" "}
          / <span>Chat With AI</span>
        </div>

        {/* 🤖 Title */}
        <h2 className="text-2xl font-bold text-indigo-700 mb-4 text-center flex items-center justify-center gap-2">
          <Bot size={26} /> AI Assistant — Ask Anything!
        </h2>

        {/* 💬 Scrollable Chat Box */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`max-w-[85%] p-4 rounded-xl shadow-md ${
                msg.role === "user"
                  ? "bg-blue-100 self-end ml-auto"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              <div className="flex items-center gap-2 mb-1 text-sm font-semibold">
                {msg.role === "user" ? (
                  <>
                    <User size={16} /> You
                  </>
                ) : (
                  <>
                    <Bot size={16} /> Gemini
                  </>
                )}
              </div>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          ))}

          {/* ⏳ Typing animation */}
          {isTyping && (
            <div className="bg-gray-200 px-4 py-3 max-w-[85%] rounded-xl shadow-sm animate-pulse">
              <p>🤖 Gemini is typing...</p>
            </div>
          )}

          {/* Dummy element to scroll to bottom */}
          <div ref={chatEndRef} />
        </div>

        {/* 📝 Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label htmlFor="chat-question" className="block text-gray-700 font-medium">
            Type your question below:
          </label>
          <textarea
            id="chat-question"
            className="w-full p-4 border border-gray-300 rounded-lg resize-none shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows="3"
            placeholder="Type your question here..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
          ></textarea>

          <div className="text-center">
            <button
              type="submit"
              disabled={isTyping}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2 rounded-md transition duration-200 disabled:opacity-60"
            >
              Ask the Bot
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentChat;
