import { useState, useRef, useEffect } from "react";
import { chatWithContext } from "../services/ollama";

export default function ChatAssistantPanel({ content, contextFileName }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  // Auto-scroll to bottom whenever messages change or thinking state toggles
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

    // Add user message
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setIsLoading(true);

    try {
      // Use the central service for AI logic
      const response = await chatWithContext(userMsg, content, contextFileName || 'Untitled');
      
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: response },
      ]);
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
    <div className="flex flex-col h-full bg-[var(--surface-container)]">

      {/* Header */}
      <div className="px-3 py-2 border-b border-[var(--outline-variant)] text-xs uppercase flex justify-between items-center">
        <span className="ui-label-sm">AI Assistant</span>
        <button 
          onClick={clearChat}
          className="opacity-50 hover:opacity-100 transition-opacity ui-label-sm"
          title="Clear Chat"
        >
          Clear
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3 space-y-3"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center px-6">
             <div className="ui-label-sm leading-relaxed">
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
              className={`text-sm p-3 rounded-md chat-bubble leading-relaxed ${
                m.role === "user"
                  ? "bg-[var(--surface-container-high)] text-[var(--on-surface)] max-w-[90%]"
                  : "bg-[var(--surface-container)] border-l-2 border-[var(--primary)] text-[var(--on-surface)] w-full"
              }`}
            >
              <div className="whitespace-pre-wrap">{m.text}</div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2 px-2 opacity-50">
            <div className="w-1.5 h-1.5 bg-[var(--primary)] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-1.5 h-1.5 bg-[var(--primary)] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1.5 h-1.5 bg-[var(--primary)] rounded-full animate-bounce"></div>
            <span className="text-[10px] uppercase font-bold tracking-wider">Thinking</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-[var(--outline-variant)]">
        <div className="relative focus-state p-1 rounded-md bg-[var(--surface-container-high)]">
          <textarea
            className="w-full bg-transparent px-2 py-2 text-sm outline-none text-[var(--on-surface)] resize-none placeholder:opacity-40 min-h-[60px]"
            placeholder="Ask CodeNova..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />

          <div className="flex justify-end p-1">
            <button
              onClick={send}
              disabled={isLoading || !input.trim()}
              className="px-4 py-1.5 bg-[var(--primary)] text-black text-[11px] font-bold rounded-sm disabled:opacity-20 transition-all hover:brightness-110 active:scale-95"
            >
              {isLoading ? 'Processing' : 'Send'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
