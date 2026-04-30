import { useState, useRef, useEffect, useMemo } from "react";
import { chatWithContext } from "../services/ollama";
import { Send, Trash2, ChevronRight, Sparkles, Command } from "lucide-react";

export default function ChatAssistantPanel({ content, context = {}, contextFileName, onClose = () => {}, isSmartInserting }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  const currentFileName = context.currentFile || contextFileName || 'Untitled';
  const lastAssistant = useMemo(
    () => messages.slice().reverse().find((msg) => msg.role === 'assistant'),
    [messages]
  );

  const normalizeCode = (text) => {
    const match = text.match(/```[\s\S]*?```/);
    if (!match) return text.trim();
    return match[0].replace(/```[a-z]*\n?/, '').replace(/```$/, '').trim();
  };

  const parseAIResponse = (text) => {
    const parts = text.split(/```/);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        const lines = part.split('\n');
        const firstLine = lines[0].trim();
        const content = lines.slice(1).join('\n').trim();
        return {
          type: 'code',
          language: firstLine || 'code',
          content: content
        };
      }
      return {
        type: 'text',
        content: part
      };
    });
  };

  const applyCode = (code, mode = 'replace-selection') => {
    window.dispatchEvent(
      new CustomEvent('apply-ai-code', {
        detail: { code, mode },
      })
    );
  };

  const dispatchApplyAiCode = (mode) => {
    if (!lastAssistant) return;
    const code = normalizeCode(lastAssistant.text);
    applyCode(code, mode);
  };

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
      const response = await chatWithContext(userMsg, context);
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
    <div className="flex flex-col h-full min-h-0 bg-[var(--surface)] text-[var(--text-main)]">
      {/* Header */}
      <div className="shrink-0">
        <div className="h-[40px] px-4 border-b border-[var(--border)] flex justify-between items-center bg-[var(--surface)]">
          <div className="flex items-center space-x-2">
            <Sparkles size={14} className="text-[var(--primary)]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Assistant</span>
          </div>
          <div className="flex items-center space-x-2.5">
            <button 
              onClick={clearChat}
              className="text-[var(--text-dim)] hover:text-[var(--text-main)] transition-colors p-1.5 rounded hover:bg-[var(--surface-raised)]"
              title="Clear Chat"
            >
              <Trash2 size={14} />
            </button>
            <button 
              onClick={onClose}
              className="text-[var(--text-dim)] hover:text-[var(--text-main)] transition-colors p-1.5 rounded hover:bg-[var(--surface-raised)]"
              title="Hide AI Assistant"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="px-4 py-2 bg-[var(--surface-secondary)] border-b border-[var(--border)] flex items-center justify-between text-[10px] text-[var(--text-dim)]">
          <div className="truncate flex items-center space-x-1.5">
             <div className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
             <span className="truncate">{currentFileName}</span>
          </div>
          <div className="shrink-0 ml-2 font-mono">
             {context.selection ? `${context.selection.length} chars` : 'No selection'}
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-clip min-h-0 max-w-full p-4 space-y-6 no-scrollbar bg-[var(--background)]"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-40 text-center px-6 animate-fade-in">
             <div className="w-12 h-12 rounded-2xl bg-[var(--surface-raised)] flex items-center justify-center mb-4 border border-[var(--border)]">
                <Sparkles size={24} className="text-[var(--primary)]" />
             </div>
             <div className="text-[12px] font-medium leading-relaxed max-w-[200px]">
               Ask CodeNova about your workspace or a specific file.
             </div>
          </div>
        )}
        
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex flex-col opacity-0 animate-slide-in-up ${m.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`text-[13px] leading-relaxed w-full min-w-0 break-words ${
                m.role === "user"
                  ? "bg-[var(--surface-raised)] border border-[var(--border)] text-[var(--text-main)] p-3 rounded-2xl rounded-tr-none ml-auto max-w-[90%] shadow-sm"
                  : "bg-transparent text-[var(--text-main)]"
              }`}
            >
              {m.role === "user" ? (
                <div className="whitespace-pre-wrap">{m.text}</div>
              ) : (
                <div className="space-y-4 min-w-0 w-full">
                  <div className="flex items-center space-x-2 mb-1">
                     <div className="w-5 h-5 rounded-md bg-[var(--primary)] flex items-center justify-center">
                        <Sparkles size={12} className="text-white" />
                     </div>
                     <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Nova</span>
                  </div>
                  {parseAIResponse(m.text).map((block, bi) => (
                    block.type === 'code' ? (
                      <div key={bi} className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden min-w-0 my-4 shadow-lg group">
                        <div className="flex items-center justify-between px-4 py-2 bg-[var(--surface-secondary)] border-b border-[var(--border)] text-[10px] font-mono uppercase tracking-wider text-[var(--text-dim)]">
                          <span>{block.language}</span>
                          <button
                            onClick={() => applyCode(block.content)}
                            className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-bold transition-colors flex items-center space-x-1"
                          >
                            <Command size={10} />
                            <span>Apply</span>
                          </button>
                        </div>
                        <pre className="p-4 text-[12px] font-mono overflow-x-auto bg-[var(--surface)] text-[var(--text-main)] leading-normal">
                          <code>{block.content}</code>
                        </pre>
                      </div>
                    ) : (
                      block.content.trim() && (
                        <div key={bi} className="whitespace-pre-wrap break-words opacity-95 leading-relaxed pl-7">
                          {block.content}
                        </div>
                      )
                    )
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2 px-2 pl-9">
            <div className="w-1.5 h-1.5 bg-[var(--primary)] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-1.5 h-1.5 bg-[var(--primary)] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1.5 h-1.5 bg-[var(--primary)] rounded-full animate-bounce"></div>
          </div>
        )}
      </div>

      {/* Quick Action Footer */}
      {lastAssistant && (
        <div className="shrink-0 px-4 py-3 bg-[var(--surface-secondary)] border-t border-[var(--border)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[var(--text-dim)]">Apply Changes</span>
            <div className="h-[1px] flex-1 bg-[var(--border)] ml-3" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => dispatchApplyAiCode('replace-selection')}
              className="flex-1 rounded-lg px-3 py-2 text-[11px] font-bold bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] transition shadow-md shadow-[var(--primary-glow)] active:scale-95"
            >
              Replace Selection
            </button>
            <button
              onClick={() => dispatchApplyAiCode('insert')}
              disabled={isSmartInserting}
              className="flex-1 rounded-lg px-3 py-2 text-[11px] font-bold bg-[var(--surface-raised)] text-[var(--text-main)] border border-[var(--border)] hover:bg-[var(--surface-raised)] transition disabled:opacity-50 active:scale-95"
            >
              {isSmartInserting ? 'Inserting...' : 'Insert at Cursor'}
            </button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="shrink-0 p-4 border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="relative border border-[var(--border)] rounded-2xl bg-[var(--background)] focus-within:border-[var(--primary)] focus-within:ring-1 focus-within:ring-[var(--primary-glow)] transition-all overflow-hidden shadow-inner">
          <textarea
            className="w-full bg-transparent px-4 py-3 text-[13px] outline-none text-[var(--text-main)] resize-none placeholder:text-[var(--text-dim)] min-h-[90px]"
            placeholder="How can I help you today?"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />

          <div className="flex justify-between items-center px-4 py-2.5 bg-[var(--surface-secondary)]/30 border-t border-[var(--border)]">
            <div className="flex items-center space-x-2 text-[10px] text-[var(--text-dim)]">
               <kbd className="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-raised)] font-mono">Enter</kbd>
               <span>to send</span>
            </div>
            <button
              onClick={send}
              disabled={isLoading || !input.trim()}
              className="p-1.5 bg-[var(--primary)] text-white rounded-lg hover:bg-[var(--primary-hover)] transition-all disabled:opacity-20 disabled:grayscale shadow-lg shadow-[var(--primary-glow)]"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
