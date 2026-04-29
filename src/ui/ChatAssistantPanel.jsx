import { useState, useRef, useEffect } from "react";
import { chatWithContext } from "../services/ollama";
import { Send, Trash2, ChevronRight } from "lucide-react";

export default function ChatAssistantPanel({ content, contextFileName, onClose = () => {} }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const send = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg = trimmed;
    setInput("");

    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setIsLoading(true);

    try {
      const response = await chatWithContext(userMsg, content, contextFileName || 'Untitled');
      setMessages((prev) => [...prev, { role: "assistant", text: response }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Error: Could not connect to Ollama. Make sure it is running on http://localhost:11434" },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => setMessages([]);

  return (
    <div className="flex flex-col h-full bg-[#252526] text-[#d4d4d4]">
      {/* Professional IDE Header */}
      <div className="h-[35px] px-4 border-b border-[#333] flex justify-between items-center bg-[#252526] shrink-0">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#969696]">AI Assistant</span>
        <div className="flex items-center space-x-1">
          <button 
            onClick={clearChat}
            className="text-[#858585] hover:text-[#d4d4d4] transition-colors p-1"
            title="Clear Chat"
          >
            <Trash2 size={14} />
          </button>
          <button 
            onClick={onClose}
            className="text-[#858585] hover:text-[#d4d4d4] transition-colors p-1"
            title="Hide AI Assistant"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-[#1e1e1e]"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center px-6">
             <div className="text-[11px] leading-relaxed">
               Ask CodeNova about {contextFileName ? `"${contextFileName}"` : 'your code'}...
             </div>
          </div>
        )}
        
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`text-[13px] p-3 rounded-md leading-relaxed ${
                m.role === "user"
                  ? "bg-[#2d2d2d] border border-[#444] text-[#d4d4d4] max-w-[85%]"
                  : "bg-transparent text-[#d4d4d4] w-full border-l-2 border-[#007acc] pl-4"
              }`}
            >
              <div className="whitespace-pre-wrap">{m.text}</div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2 px-2 opacity-50">
            <div className="w-1 h-1 bg-[#007acc] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-1 h-1 bg-[#007acc] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1 h-1 bg-[#007acc] rounded-full animate-bounce"></div>
          </div>
        )}
      </div>

      {/* Input Area (Cursor Style) */}
      <div className="p-4 border-t border-[#333] bg-[#252526]">
        <div className="relative border border-[#444] rounded bg-[#1e1e1e] focus-within:border-[#007acc] transition-colors overflow-hidden">
          <textarea
            className="w-full bg-transparent px-3 py-2 text-[13px] outline-none text-[#d4d4d4] resize-none placeholder:text-[#666] min-h-[80px]"
            placeholder="Ask anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />

          <div className="flex justify-between items-center px-3 py-2 bg-[#252526]/50 border-t border-[#333]">
            <span className="text-[10px] text-[#666]">Press Enter to send</span>
            <button
              onClick={send}
              disabled={isLoading || !input.trim()}
              className="p-1.5 text-[#007acc] hover:bg-[#333] rounded transition-all disabled:opacity-20"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
