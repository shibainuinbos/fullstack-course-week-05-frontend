"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const [mode, setMode] = useState<"chat" | "recommend">("chat");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Clear history on mode switch
  const handleModeChange = (newMode: "chat" | "recommend") => {
    setMode(newMode);
    setMessages([]);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");

    // Append user message to state
    const updatedMessages: Message[] = [
      ...messages,
      { role: "user", content: userMessage },
    ];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const endpoint = mode === "chat" ? "/ai/chat" : "/ai/recommend";
      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          conversation_history: messages, // Send history (from state, before appending userMessage)
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      console.error("Error communicating with AI assistant:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error connecting to the book assistant. Please check that the backend is running.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-4rem)] flex flex-col">
      {/* Title & Mode Switcher Header */}
      <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <span>✨</span> AI Book Assistant
          </h1>
          <p className="text-sm text-slate-500">
            Ask general questions or get personalized recommendations based on your library database.
          </p>
        </div>

        {/* Glassmorphic Mode Toggle Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => handleModeChange("chat")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
              mode === "chat"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-800"
            }`}
          >
            💬 General Chat
          </button>
          <button
            onClick={() => handleModeChange("recommend")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
              mode === "recommend"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-800"
            }`}
          >
            📚 Recommend Books
          </button>
        </div>
      </div>

      {/* Main Chat Display Window */}
      <div className="flex-1 bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col mb-4">
        {/* Scrollable chat body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-2xl font-bold mb-4 animate-bounce">
                {mode === "chat" ? "💬" : "📚"}
              </div>
              <h3 className="text-lg font-bold text-slate-800">
                {mode === "chat"
                  ? "Start a chat with your Book Assistant!"
                  : "Get personalized book recommendations!"}
              </h3>
              <p className="text-sm text-slate-500 max-w-sm mt-2">
                {mode === "chat"
                  ? "Ask about book theories, summaries, or just discuss literature. The assistant is ready."
                  : "This mode dynamically reads your personal book tracker library (read/reading status & ratings) to recommend new books."}
              </p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-3 max-w-[85%] ${
                  msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                {/* Avatar Icon */}
                <div
                  className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-sm ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 border border-slate-200"
                  }`}
                >
                  {msg.role === "user" ? "👤" : "🤖"}
                </div>

                {/* Message Bubble */}
                <div
                  className={`p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white rounded-tr-none"
                      : "bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none shadow-sm"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))
          )}

          {/* Thinking loading indicator */}
          {isLoading && (
            <div className="flex gap-3 max-w-[85%] mr-auto">
              <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center bg-slate-100 text-slate-600 border border-slate-200 text-sm">
                🤖
              </div>
              <div className="bg-slate-50 border border-slate-100 text-slate-500 rounded-2xl rounded-tl-none p-4 shadow-sm flex items-center gap-2">
                <span className="text-xs font-medium">Thinking</span>
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-300"></span>
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input box form container */}
        <form
          onSubmit={handleSend}
          className="border-t border-slate-100 p-4 bg-slate-50/50 flex gap-2 items-center"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder={
              mode === "chat"
                ? "Ask the assistant about books..."
                : "Ask for recommendations (e.g. 'What sci-fi should I read next?')"
            }
            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-800 placeholder-slate-400 transition"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center justify-center px-4 py-3 border border-transparent rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send 🚀
          </button>
        </form>
      </div>
    </div>
  );
}
