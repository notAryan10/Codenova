import { useState, useRef, useEffect } from 'react';
import { X, Trash2, Maximize2 } from 'lucide-react';

export default function BottomPanel({ onClose }) {
  const [activeTab, setActiveTab] = useState('terminal');
  const [history, setHistory] = useState([
    { type: 'info', text: 'Welcome to CodeNova Terminal' },
    { type: 'info', text: 'Type "help" for a list of available mock commands.' },
    { type: 'prompt', text: '~/project $' }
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
      newHistory.push({ type: 'output', text: 'codenova-user' });
    } else if (command === 'clear') {
      setHistory([{ type: 'prompt', text: '~/project $' }]);
      return;
    } else if (command !== '') {
      newHistory.push({ type: 'error', text: `Command not found: ${cmd}` });
    }

    newHistory.push({ type: 'prompt', text: '~/project $' });
    setHistory(newHistory);
  };

  return (
    <div className="flex flex-col h-full border-t border-[var(--outline-variant)] bg-[var(--surface-container-low)]">
      {/* Tabs */}
      <div className="flex items-center px-4 bg-[var(--surface-container)] border-b border-[var(--outline-variant)] shrink-0">
        <div className="flex h-[32px]">
          {['terminal', 'output', 'problems'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                px-4 flex items-center h-full ui-label-sm uppercase tracking-wider transition-colors relative
                ${activeTab === tab ? 'text-[var(--on-surface)]' : 'text-[var(--on-surface)] opacity-40 hover:opacity-100'}
              `}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--primary)]" />
              )}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center space-x-2">
          <button className="p-1 opacity-40 hover:opacity-100 transition-opacity" title="Clear">
            <Trash2 size={14} />
          </button>
          <button className="p-1 opacity-40 hover:opacity-100 transition-opacity" title="Maximize">
            <Maximize2 size={14} />
          </button>
          <button 
            onClick={onClose}
            className="p-1 opacity-40 hover:opacity-100 transition-opacity" 
            title="Close Panel"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === 'terminal' ? (
          <div 
            ref={scrollRef}
            className="h-full p-4 font-mono text-[13px] overflow-y-auto bg-black/20 custom-scrollbar"
            onClick={() => document.getElementById('terminal-input')?.focus()}
          >
            {history.map((line, i) => (
              <div key={i} className={`mb-1 ${line.type === 'error' ? 'text-red-400' : line.type === 'info' ? 'text-blue-400' : ''}`}>
                {line.text}
              </div>
            ))}
            <div className="flex items-center">
              <input
                id="terminal-input"
                autoFocus
                className="bg-transparent border-none outline-none flex-1 text-[var(--on-surface)]"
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
          <div className="h-full flex items-center justify-center opacity-20 ui-label-sm">
            {activeTab.toUpperCase()} CONTENT LOGS
          </div>
        )}
      </div>
    </div>
  );
}
