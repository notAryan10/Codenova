import { useState, useEffect, useCallback } from 'react';
import { FileText, Loader2, ChevronRight } from 'lucide-react';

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
    <div className="flex flex-col h-full bg-[var(--surface-container-low)] select-none">
      <div className="px-3 py-2 border-b border-[var(--outline-variant)] bg-[var(--surface-container)] z-40 relative">
        <div className="flex justify-between items-center mb-3">
          <div className="ui-label-sm uppercase tracking-wider opacity-70">Search</div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-black/20 rounded transition-colors text-[var(--on-surface)] opacity-50 hover:opacity-100"
            title="Hide Sidebar"
          >
            <ChevronRight size={14} className="rotate-180" />
          </button>
        </div>
        
        <div className="relative focus-state p-1 rounded-sm bg-[var(--surface-container-high)]">
          <input
            className="w-full bg-transparent px-2 py-1 text-sm outline-none text-[var(--on-surface)] placeholder:opacity-40"
            placeholder="Search in project..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {isSearching && (
            <div className="absolute right-2 top-1.5">
              <Loader2 size={14} className="animate-spin opacity-50" />
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {results.length === 0 ? (
          <div className="p-8 text-center opacity-30 ui-label-sm">
            {query.length < 2 ? 'Type at least 2 characters to search' : 'No results found'}
          </div>
        ) : (
          <div className="space-y-1">
            <div className="px-3 pb-2 ui-label-sm opacity-50 uppercase text-[9px]">
              {results.length} results found
            </div>
            {results.map((res, i) => (
              <div
                key={`${res.path}-${res.line}-${i}`}
                className="px-3 py-2 hover:bg-[var(--surface-container-high)] cursor-pointer transition-colors group"
                onClick={() => onSelectFile(res)}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <FileText size={14} className="opacity-50 text-[var(--primary)]" />
                  <span className="text-[12px] font-medium truncate text-[var(--on-surface)]">
                    {res.name}
                  </span>
                  <span className="text-[10px] opacity-30">
                    line {res.line}
                  </span>
                </div>
                <div className="text-[11px] opacity-60 truncate pl-5 font-mono bg-black/20 py-0.5 rounded">
                   {res.content}
                </div>
                <div className="text-[9px] opacity-30 pl-5 truncate mt-1">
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
