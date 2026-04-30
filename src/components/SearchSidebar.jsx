import { useState, useEffect, useCallback } from 'react';
import { FileText, Loader2, ChevronRight, Search } from 'lucide-react';

export default function SearchSidebar({ rootPath, onSelectFile, onClose = () => {} }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const performSearch = useCallback(async () => {
    if (!rootPath || !window.electron?.searchInFiles || query.trim().length < 2) return;
    setIsSearching(true);
    try {
      const searchResults = await window.electron.searchInFiles(rootPath, query);
      setResults(searchResults || []);
    } finally {
      setIsSearching(false);
    }
  }, [rootPath, query]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim().length >= 2) {
        performSearch();
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query, performSearch]);

  return (
    <div className="flex flex-col h-full bg-[var(--surface)] select-none">
      <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface)] z-40 relative">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <Search size={14} className="text-[var(--primary)]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-dim)]">Search</span>
          </div>
          <div className="flex items-center space-x-2.5">
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-[var(--surface-raised)] rounded transition-colors text-[var(--text-dim)] hover:text-[var(--text-main)]"
              title="Hide Sidebar"
            >
              <ChevronRight size={16} className="rotate-180" />
            </button>
          </div>
        </div>
        
        <div className="relative group p-1 rounded-lg bg-[var(--background)] focus-within:ring-1 focus-within:ring-[var(--primary-glow)] transition-all">
          <input
            className="w-full bg-transparent px-3 py-1.5 text-[13px] outline-none text-[var(--text-main)] placeholder:text-[var(--text-dim)] font-medium"
            placeholder="Search in project..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {isSearching && (
            <div className="absolute right-3 top-2">
              <Loader2 size={16} className="animate-spin text-[var(--primary)]" />
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2 no-scrollbar">
        {results.length === 0 ? (
          <div className="p-12 text-center opacity-40 animate-fade-in flex flex-col items-center justify-center space-y-4">
            <Search size={32} className="text-[var(--text-dim)]" />
            <div className="text-[11px] font-medium max-w-[120px]">
              {query.length < 2 ? 'Type at least 2 chars to scan' : 'No matches found'}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="px-5 pb-2 text-[9px] font-black uppercase tracking-[0.2em] text-[var(--text-dim)]">
              {results.length} Matches Found
            </div>
            {results.map((res, i) => (
              <div
                key={`${res.path}-${res.line}-${i}`}
                className="px-4 py-3 hover:bg-[var(--surface-raised)] cursor-pointer transition-colors group relative border-y border-transparent hover:border-[var(--border)] opacity-0 animate-fade-in"
                style={{ animationDelay: `${Math.min(i * 0.03, 0.3)}s` }}
                onClick={() => onSelectFile(res)}
              >
                <div className="flex items-center space-x-2 mb-2">
                  <FileText size={14} className="text-[var(--primary)] opacity-80" />
                  <span className="text-[13px] font-bold truncate text-[var(--text-main)]">
                    {res.name}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-dim)]">
                    L{res.line}
                  </span>
                </div>
                <div className="text-[11px] font-mono opacity-60 truncate pl-4 border-l border-[var(--primary)] py-1 bg-[var(--background)]/50 rounded-r-md">
                   {res.content}
                </div>
                <div className="text-[9px] font-medium text-[var(--text-dim)] pl-4 truncate mt-2 opacity-50 uppercase tracking-tighter">
                  {res.relativeDir || '.'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
