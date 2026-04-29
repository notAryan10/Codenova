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
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/40 backdrop-blur-[2px]">
      <div 
        className="w-[600px] bg-[var(--surface-container)] border border-[var(--outline-variant)] rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200"
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center px-4 py-3 border-b border-[var(--outline-variant)] bg-[var(--surface-container-high)]">
          <Search size={18} className="mr-3 opacity-50" />
          <input
            ref={inputRef}
            className="flex-1 bg-transparent border-none outline-none text-[var(--on-surface)] text-sm placeholder:opacity-40"
            placeholder="Search files by name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="ui-label-sm opacity-30 px-2 border border-[var(--outline-variant)] rounded">ESC</div>
        </div>

        <div className="max-h-[400px] overflow-y-auto py-2">
          {filteredFiles.length === 0 ? (
            <div className="px-4 py-8 text-center opacity-30 ui-label-sm">No files found</div>
          ) : (
            filteredFiles.map((file, idx) => (
              <div
                key={file.path}
                className={`
                  px-4 py-2 flex items-center cursor-pointer transition-colors
                  ${idx === selectedIndex ? 'bg-[var(--primary)] text-black' : 'hover:bg-[var(--surface-container-high)] text-[var(--on-surface)]'}
                `}
                onClick={() => {
                  onSelectFile(file);
                  onClose();
                }}
              >
                <File size={16} className={`mr-3 ${idx === selectedIndex ? 'text-black' : 'opacity-50'}`} />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium truncate">{file.name}</span>
                  <span className={`text-[10px] truncate ${idx === selectedIndex ? 'text-black/70' : 'opacity-40'}`}>
                    {file.relativeDir || '.'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="px-4 py-2 border-t border-[var(--outline-variant)] bg-[var(--surface-container-low)] flex justify-between items-center opacity-40">
           <div className="ui-label-sm">↑↓ to navigate · ↵ to open</div>
           <div className="ui-label-sm">{files.length} files indexed</div>
        </div>
      </div>
    </div>
  );
}
