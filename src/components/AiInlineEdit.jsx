import { useState, useEffect, useRef } from 'react';
import { Sparkles, X, CornerDownLeft, Loader2 } from 'lucide-react';

export default function AiInlineEdit({ isOpen, onClose, onApply, selectionText }) {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!input.trim() || isProcessing) return;
    setIsProcessing(true);
    try {
      await onApply(input);
      onClose();
    } catch {
      // Error handled by caller or kept simple
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-x-0 top-[15%] z-[150] flex justify-center pointer-events-none">
      <div className="w-[600px] bg-[var(--surface-raised)] border border-[var(--primary)] rounded-2xl shadow-2xl overflow-hidden pointer-events-auto animate-scale-in ring-1 ring-[var(--primary-glow)]">
        <div className="px-5 py-4 flex flex-col">
          <div className="flex items-center space-x-2 mb-3">
            <Sparkles size={16} className="text-[var(--primary)] animate-pulse" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-dim)]">AI Inline Edit</span>
            <div className="flex-1" />
            <button 
              onClick={onClose} 
              className="text-[var(--text-dim)] hover:text-[var(--text-main)] transition-colors p-1 hover:bg-[var(--surface-secondary)] rounded-md"
            >
              <X size={16} />
            </button>
          </div>

          <div className="relative">
            <textarea
              ref={inputRef}
              rows={3}
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-4 py-3 text-[14px] text-[var(--text-main)] outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary-glow)] transition-all resize-none placeholder:text-[var(--text-dim)] shadow-inner font-medium"
              placeholder="How should I change this code? (e.g., 'convert to arrow function')"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
                if (e.key === 'Escape') onClose();
              }}
              disabled={isProcessing}
            />
            
            <div className="absolute right-4 bottom-3 flex items-center space-x-3">
               {isProcessing ? (
                 <Loader2 size={18} className="animate-spin text-[var(--primary)]" />
               ) : (
                 <div className="flex items-center space-x-2 text-[10px] font-bold text-[var(--text-dim)] opacity-60">
                   <kbd className="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface-secondary)]">ENTER</kbd>
                   <CornerDownLeft size={12} />
                 </div>
               )}
            </div>
          </div>

          {selectionText && (
            <div className="mt-4 px-4 py-2.5 bg-[var(--background)]/50 rounded-xl border border-[var(--border)] border-dashed">
              <div className="text-[9px] text-[var(--text-dim)] uppercase font-black tracking-widest mb-1.5 flex items-center">
                 <div className="w-1 h-1 rounded-full bg-[var(--primary)] mr-2" />
                 Applying to:
              </div>
              <div className="text-[11px] text-[var(--text-muted)] font-mono truncate leading-relaxed">
                {selectionText.trim().substring(0, 100)}{selectionText.length > 100 ? '...' : ''}
              </div>
            </div>
          )}
        </div>
        
        <div className="px-5 py-3 bg-[var(--surface-secondary)]/30 border-t border-[var(--border)] flex justify-between items-center">
           <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-dim)] flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                 <kbd className="px-1 py-0.5 rounded border border-[var(--border)] bg-[var(--background)]">ESC</kbd>
                 <span>to cancel</span>
              </span>
           </div>
           <button 
             onClick={handleSubmit}
             disabled={isProcessing || !input.trim()}
             className="bg-[var(--primary)] text-white px-4 py-1.5 rounded-lg text-[11px] font-bold hover:bg-[var(--primary-hover)] disabled:opacity-20 transition-all shadow-lg shadow-[var(--primary-glow)] active:scale-95"
           >
             {isProcessing ? 'Thinking...' : 'Generate Change'}
           </button>
        </div>
      </div>
    </div>
  );
}
