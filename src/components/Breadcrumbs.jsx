import { ChevronRight, FileCode } from 'lucide-react';

export default function Breadcrumbs({ file }) {
  if (!file) return null;
  
  // Clean up path and show last few parts
  const parts = file.path.split(/[/\\]/).filter(Boolean);
  const displayParts = parts.length > 3 ? parts.slice(-3) : parts;

  return (
    <div className="flex items-center space-x-2 h-full overflow-x-auto no-scrollbar whitespace-nowrap select-none animate-fade-in">
      <div className="opacity-40 hover:opacity-100 transition-opacity cursor-pointer">
        <FileCode size={12} className="text-[var(--primary)]" />
      </div>
      
      {displayParts.map((part, i) => (
        <div key={i} className="flex items-center space-x-2 group">
          <span className={`text-[11px] font-medium cursor-pointer transition-colors ${i === displayParts.length - 1 ? 'text-[var(--text-main)]' : 'text-[var(--text-dim)] hover:text-[var(--text-main)]'}`}>
            {part}
          </span>
          {i < displayParts.length - 1 && (
            <ChevronRight size={10} className="text-[var(--text-dim)] opacity-30 group-hover:opacity-60" />
          )}
        </div>
      ))}
    </div>
  );
}
