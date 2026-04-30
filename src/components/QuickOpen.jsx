import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, File } from 'lucide-react';

/* eslint-disable react-hooks/set-state-in-effect */

export default function QuickOpen({ isOpen, onClose, rootPath, onSelectFile }) {
  const [query, setQuery] = useState('');
  const [files, setFiles] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  // Load files when rootPath changes
  useEffect(() => {
    const loadFiles = async () => {
      if (!rootPath || !window.electron?.listAllFiles) {
        setFiles([]);
        return;
      }
      const allFiles = await window.electron.listAllFiles(rootPath);
      setFiles(allFiles || []);
    };
    
    if (isOpen) {
      loadFiles();
    }
  }, [rootPath, isOpen]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filteredFiles = useMemo(() => {
    const q = query.toLowerCase();
    return files
      .filter(f => f.name.toLowerCase().includes(q) || f.path.toLowerCase().includes(q))
      .slice(0, 10);
  }, [query, files]);

  // Ensure selectedIndex is within bounds if filteredFiles changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredFiles.length]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (filteredFiles.length > 0 ? (prev + 1) % filteredFiles.length : 0));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (filteredFiles.length > 0 ? (prev - 1 + filteredFiles.length) % filteredFiles.length : 0));
    }
    if (e.key === 'Enter') {
      const selected = filteredFiles[selectedIndex];
      if (selected) {
        onSelectFile(selected);
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/60 backdrop-blur-sm">
      <div 
        className="w-[600px] bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden animate-scale-in ring-1 ring-white/5"
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center px-5 py-4 bg-[var(--surface-secondary)]/50 backdrop-blur-md">
          <Search size={20} className="mr-4 text-[var(--primary)]" />
          <input
            ref={inputRef}
            className="flex-1 bg-transparent border-none outline-none text-[var(--text-main)] text-base placeholder:text-[var(--text-dim)] font-medium"
            placeholder="Search files by name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="text-[10px] font-bold text-[var(--text-dim)] px-2 py-0.5 border border-[var(--border)] rounded bg-[var(--background)]">ESC</div>
        </div>

        <div className="max-h-[420px] overflow-y-auto py-2 no-scrollbar bg-[var(--surface)]">
          {filteredFiles.length === 0 ? (
            <div className="px-6 py-12 text-center text-[var(--text-dim)] text-sm font-medium">No results found</div>
          ) : (
            filteredFiles.map((file, idx) => (
              <div
                key={file.path}
                className={`
                  mx-2 px-4 py-3 flex items-center cursor-pointer transition-all rounded-xl mb-1
                  ${idx === selectedIndex ? 'bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary-glow)] scale-[1.02]' : 'hover:bg-[var(--surface-raised)] text-[var(--text-main)]'}
                `}
                onClick={() => {
                  onSelectFile(file);
                  onClose();
                }}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-4 ${idx === selectedIndex ? 'bg-[var(--primary-glow)]' : 'bg-[var(--surface-raised)]'}`}>
                   <File size={16} className={`${idx === selectedIndex ? 'text-white' : 'text-[var(--text-dim)]'}`} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[14px] font-bold truncate">{file.name}</span>
                  <span className={`text-[11px] truncate font-medium opacity-60`}>
                    {file.relativeDir || '.'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="px-5 py-3 border-t border-[var(--border)] bg-[var(--surface-secondary)]/30 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-[var(--text-dim)]">
           <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-1">
                 <kbd className="px-1 py-0.5 rounded bg-[var(--surface-raised)] border border-[var(--border)]">↑↓</kbd>
                 <span>navigate</span>
              </span>
              <span className="flex items-center space-x-1">
                 <kbd className="px-1 py-0.5 rounded bg-[var(--surface-raised)] border border-[var(--border)]">↵</kbd>
                 <span>open</span>
              </span>
           </div>
           <div>{files.length} FILES</div>
        </div>
      </div>
    </div>
  );
}
