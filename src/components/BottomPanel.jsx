import { useState, useRef, useEffect } from 'react';
import { X, Trash2, Maximize2, Terminal } from 'lucide-react';

export default function BottomPanel({ onClose }) {
  const [activeTab, setActiveTab] = useState('terminal');
  const [history, setHistory] = useState([
    { type: 'info', text: 'Welcome to CodeNova Terminal v1.0.4' },
    { type: 'info', text: 'Ready for evolution.' },
    { type: 'prompt', text: 'nova@synth:~/project $' }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleCommand = (cmd) => {
    const newHistory = [...history];
    newHistory[newHistory.length - 1].text += ` ${cmd}`;
    
    const command = cmd.trim().toLowerCase();
    
    if (command === 'help') {
      newHistory.push({ type: 'output', text: 'Available commands: help, clear, ls, date, whoami' });
    } else if (command === 'ls') {
      newHistory.push({ type: 'output', text: 'src/  public/  node_modules/  package.json  vite.config.js' });
    } else if (command === 'date') {
      newHistory.push({ type: 'output', text: new Date().toString() });
    } else if (command === 'whoami') {
      newHistory.push({ type: 'output', text: 'nova-commander' });
    } else if (command === 'clear') {
      setHistory([{ type: 'prompt', text: 'nova@synth:~/project $' }]);
      return;
    } else if (command !== '') {
      newHistory.push({ type: 'error', text: `Command not found: ${cmd}` });
    }

    newHistory.push({ type: 'prompt', text: 'nova@synth:~/project $' });
    setHistory(newHistory);
  };

  return (
    <div className="flex flex-col h-full border-t border-[var(--border)] bg-[var(--background)]">
      {/* Tabs */}
      <div className="flex items-center px-4 bg-[var(--surface)] border-b border-[var(--border)] shrink-0 h-[36px]">
        <div className="flex h-full">
          {['terminal', 'output', 'problems'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                px-4 flex items-center h-full text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative
                ${activeTab === tab ? 'text-[var(--text-main)] bg-[var(--background)]' : 'text-[var(--text-dim)] hover:text-[var(--text-main)]'}
              `}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-[var(--primary)] shadow-[0_0_8px_var(--primary-glow)]" />
              )}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center space-x-2.5">
          <button className="p-1.5 text-[var(--text-dim)] hover:text-[var(--text-main)] transition-colors rounded hover:bg-[var(--surface-raised)]" title="Clear">
            <Trash2 size={14} />
          </button>
          <button className="p-1.5 text-[var(--text-dim)] hover:text-[var(--text-main)] transition-colors rounded hover:bg-[var(--surface-raised)]" title="Maximize">
            <Maximize2 size={14} />
          </button>
          <button 
            onClick={onClose}
            className="p-1.5 text-[var(--text-dim)] hover:text-[var(--text-main)] transition-colors rounded hover:bg-[var(--surface-raised)]" 
            title="Close Panel"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === 'terminal' ? (
          <div 
            ref={scrollRef}
            className="h-full p-4 font-mono text-[13px] overflow-y-auto bg-[var(--background)] no-scrollbar"
            onClick={() => document.getElementById('terminal-input')?.focus()}
          >
            {history.map((line, i) => (
              <div key={i} className={`mb-1.5 ${line.type === 'error' ? 'text-rose-400' : line.type === 'info' ? 'text-indigo-400' : 'text-[var(--text-main)]'}`}>
                {line.text}
              </div>
            ))}
            <div className="flex items-center animate-fade-in">
              <input
                id="terminal-input"
                autoFocus
                className="bg-transparent border-none outline-none flex-1 text-[var(--text-main)] font-mono"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleCommand(input);
                    setInput('');
                  }
                }}
              />
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center opacity-30 space-y-4 animate-fade-in">
             <Terminal size={32} />
             <div className="text-[11px] font-bold uppercase tracking-[0.3em]">
               {activeTab} content log empty
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
