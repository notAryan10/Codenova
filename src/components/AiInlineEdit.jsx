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
      <div className="w-[600px] bg-[var(--surface-container-high)] border border-[var(--primary)] rounded-lg shadow-2xl overflow-hidden pointer-events-auto animate-in slide-in-from-top-4 duration-200">
        <div className="px-4 py-3 flex flex-col">
          <div className="flex items-center space-x-2 mb-2 opacity-70">
            <Sparkles size={14} className="text-[var(--primary)]" />
            <span className="ui-label-sm uppercase tracking-widest text-[10px]">AI Inline Edit</span>
            <div className="flex-1" />
            <button onClick={onClose} className="hover:opacity-100 opacity-40">
              <X size={14} />
            </button>
          </div>

          <div className="relative">
            <textarea
              ref={inputRef}
              rows={2}
              className="w-full bg-black/30 border border-[var(--outline-variant)] rounded-md px-3 py-2 text-sm text-[var(--on-surface)] outline-none focus:border-[var(--primary)] transition-colors resize-none placeholder:opacity-40"
              placeholder="How should I change this code? (e.g., 'convert to arrow function', 'add error handling')"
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
            
            <div className="absolute right-3 bottom-2.5 flex items-center space-x-2">
               {isProcessing ? (
                 <Loader2 size={16} className="animate-spin text-[var(--primary)]" />
               ) : (
                 <div className="flex items-center space-x-1 opacity-40 text-[10px] font-bold">
                   <span>ENTER</span>
                   <CornerDownLeft size={10} />
                 </div>
               )}
            </div>
          </div>

          {selectionText && (
            <div className="mt-2 px-2 py-1 bg-black/10 rounded border border-[var(--outline-variant)] border-dashed">
              <div className="text-[10px] opacity-30 uppercase font-bold mb-1">Applying to:</div>
              <div className="text-[11px] opacity-50 font-mono truncate">
                {selectionText.trim().substring(0, 100)}{selectionText.length > 100 ? '...' : ''}
              </div>
            </div>
          )}
        </div>
        
        <div className="px-4 py-1.5 bg-[var(--primary)]/5 border-t border-[var(--outline-variant)] flex justify-between items-center">
           <div className="ui-label-sm opacity-40 text-[9px]">ESC to cancel · Use natural language</div>
           <button 
             onClick={handleSubmit}
             disabled={isProcessing || !input.trim()}
             className="text-[var(--primary)] ui-label-sm font-bold hover:brightness-125 disabled:opacity-20"
           >
             {isProcessing ? 'Thinking...' : 'Generate Change'}
           </button>
        </div>
      </div>
    </div>
  );
}
