import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import API from "../api/axios";

function MarkdownText({ text }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-2" />;
        if (line.startsWith("### "))
          return <h4 key={i} className="text-sm font-semibold text-purple-400 mt-3">{line.replace("### ", "")}</h4>;
        if (line.startsWith("## "))
          return <h3 key={i} className="text-base font-semibold text-purple-300 mt-3">{line.replace("## ", "")}</h3>;
        if (line.startsWith("# "))
          return <h2 key={i} className="text-lg font-bold mt-3">{line.replace("# ", "")}</h2>;
        if (line.startsWith("* ") || line.startsWith("- "))
          return (
            <div key={i} className="flex gap-2 items-start ml-2">
              <span className="text-purple-400 mt-1 flex-shrink-0 text-xs">▸</span>
              <span className="text-sm leading-relaxed">{parseBold(line.replace(/^[\*\-]\s/, ""))}</span>
            </div>
          );
        if (/^\d+\.\s/.test(line)) {
          const num = line.match(/^(\d+)\./)[1];
          return (
            <div key={i} className="flex gap-2 items-start ml-2">
              <span className="text-purple-400 font-bold text-xs flex-shrink-0 mt-1">{num}.</span>
              <span className="text-sm leading-relaxed">{parseBold(line.replace(/^\d+\.\s/, ""))}</span>
            </div>
          );
        }
        return <p key={i} className="text-sm leading-relaxed">{parseBold(line)}</p>;
      })}
    </div>
  );
}

function parseBold(text) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => { fetchChats(); }, []);
  useEffect(() => { scrollToBottom(); }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchChats = async () => {
    try {
      const { data } = await API.get("/ai/chats");
      setChats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadChat = async (chatId) => {
    try {
      const { data } = await API.get(`/ai/chat/${chatId}`);
      setActiveChatId(chatId);
      setMessages(data.messages);
    } catch (err) {
      console.error(err);
    }
  };

  const newChat = () => {
    setActiveChatId(null);
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  };

  const deleteChat = async (e, chatId) => {
    e.stopPropagation();
    try {
      await API.delete(`/ai/chat/${chatId}`);
      setChats(prev => prev.filter(c => c._id !== chatId));
      if (activeChatId === chatId) newChat();
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");
    setLoading(true);

    // Optimistically add user message
    setMessages(prev => [...prev, { role: "user", content: userMsg, _id: Date.now() }]);

    try {
      const { data } = await API.post("/ai/chat", {
        chatId: activeChatId,
        message: userMsg
      });

      setActiveChatId(data.chatId);
      setMessages(prev => [...prev, { role: "assistant", content: data.message, _id: Date.now() + 1 }]);
      fetchChats();
    } catch (err) {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Sorry, something went wrong. Please try again.",
        _id: Date.now() + 1
      }]);
    } finally {
      setLoading(false);
    }
  };

  const bg = isDark ? "bg-gray-950" : "bg-white";
  const sidebarBg = isDark ? "bg-gray-900" : "bg-gray-50";
  const borderColor = isDark ? "border-white/10" : "border-gray-200";
  const textMuted = isDark ? "text-gray-400" : "text-gray-500";
  const hoverBg = isDark ? "hover:bg-white/5" : "hover:bg-gray-100";
  const activeBg = isDark ? "bg-white/10" : "bg-gray-200";
  const inputBg = isDark ? "bg-gray-800 border-white/10 text-white placeholder-gray-500" : "bg-gray-100 border-gray-200 text-gray-900 placeholder-gray-400";

  return (
    <div className={`flex h-screen ${bg} ${isDark ? "text-white" : "text-gray-900"} overflow-hidden`}>

      {/* Sidebar */}
      <div className={`${sidebarOpen ? "w-64" : "w-0"} transition-all duration-300 flex-shrink-0 ${sidebarBg} border-r ${borderColor} flex flex-col overflow-hidden`}>
        
        {/* Sidebar Header */}
        <div className={`p-3 border-b ${borderColor} flex-shrink-0`}>
          <button
            onClick={newChat}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-purple-500/40 hover:bg-purple-500/10 transition-all text-sm text-purple-400 hover:text-purple-300"
          >
            <span className="text-lg">✏️</span>
            <span>New Chat</span>
          </button>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto py-2 px-2">
          {chats.length === 0 ? (
            <p className={`text-xs ${textMuted} text-center mt-4 px-3`}>No chats yet. Start a new conversation!</p>
          ) : (
            <>
              <p className={`text-xs ${textMuted} px-2 mb-2 font-medium`}>Recent</p>
              {chats.map((chat) => (
                <div
                  key={chat._id}
                  onClick={() => loadChat(chat._id)}
                  className={`group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all mb-1 ${activeChatId === chat._id ? activeBg : hoverBg}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm flex-shrink-0">💬</span>
                    <span className={`text-sm truncate ${activeChatId === chat._id ? "" : textMuted}`}>
                      {chat.title || "New Chat"}
                    </span>
                  </div>
                  <button
                    onClick={(e) => deleteChat(e, chat._id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-all flex-shrink-0 ml-1 text-xs"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className={`p-3 border-t ${borderColor} flex-shrink-0`}>
          <Link
            to="/profile"
            className={`flex items-center gap-2 px-3 py-2 rounded-xl ${hoverBg} transition-all`}
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="avatar" className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-purple-600/50 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                {user?.name?.[0]?.toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className={`text-xs ${textMuted} truncate`}>{user?.email}</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top Bar */}
        <div className={`flex items-center justify-between px-4 py-3 border-b ${borderColor} flex-shrink-0`}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`p-2 rounded-lg ${hoverBg} transition-all`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <span></span>
              <span className="font-semibold text-sm">Career <span className="text-purple-400">Mentor Pro</span></span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className={`p-2 rounded-lg ${hoverBg} transition-all text-sm`}>
              {isDark ? "☀️" : "🌙"}
            </button>
            <button
              onClick={() => { logout(); navigate("/login"); }}
              className={`px-3 py-1.5 rounded-lg text-sm ${textMuted} ${hoverBg} transition-all`}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            // Empty state
            <div className="h-full flex flex-col items-center justify-center px-4">
              <div className="w-14 h-14 bg-purple-600/20 border border-purple-500/30 rounded-2xl flex items-center justify-center mb-4">
                <span className="text-3xl"></span>
              </div>
              <h2 className="text-2xl font-bold mb-2">Career Mentor Pro</h2>
              <p className={`${textMuted} text-sm mb-8 text-center max-w-sm`}>
                Ask me anything about your career path, skills to learn, or job opportunities.
              </p>
              {/* Suggestion chips */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                {[
                  "How do I become a MERN developer?",
                  "What skills are needed for Data Science?",
                  "Career roadmap for AI/ML engineer",
                  "How to get a job at a top tech company?"
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className={`text-left px-4 py-3 rounded-xl border ${borderColor} ${hoverBg} transition-all text-sm ${textMuted}`}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            // Chat messages
            <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
              {messages.map((msg, i) => (
                <div key={msg._id || i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 bg-purple-600/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-sm"></span>
                    </div>
                  )}
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-purple-600 text-white rounded-tr-sm"
                      : isDark ? "bg-gray-800 text-gray-100 rounded-tl-sm" : "bg-gray-100 text-gray-900 rounded-tl-sm"
                  }`}>
                    {msg.role === "assistant" ? (
                      <MarkdownText text={msg.content} />
                    ) : (
                      <p className="text-sm">{msg.content}</p>
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="w-8 h-8 bg-purple-600/50 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      {user?.avatar ? (
                        <img src={user.avatar} alt="" className="w-8 h-8 rounded-lg object-cover" />
                      ) : (
                        <span className="text-xs font-bold text-white">{user?.name?.[0]?.toUpperCase()}</span>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* Loading bubble */}
              {loading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 bg-purple-600/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-sm">🤖</span>
                  </div>
                  <div className={`rounded-2xl rounded-tl-sm px-4 py-3 ${isDark ? "bg-gray-800" : "bg-gray-100"}`}>
                    <div className="flex gap-1 items-center">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: "0ms"}}></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: "150ms"}}></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: "300ms"}}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className={`px-4 py-4 border-t ${borderColor} flex-shrink-0`}>
          <div className="max-w-3xl mx-auto">
            <form onSubmit={sendMessage} className="relative">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your career path..."
                className={`w-full border rounded-2xl px-5 py-4 pr-14 text-sm focus:outline-none focus:border-purple-500/60 transition-all ${inputBg}`}
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-all"
              >
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </form>
            <p className={`text-xs ${textMuted} text-center mt-2`}>Career Mentor Pro — Powered by AI</p>
          </div>
        </div>
      </div>
    </div>
  );
}