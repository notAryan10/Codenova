import { ChevronRight, FileCode } from 'lucide-react';

export default function Breadcrumbs({ file }) {
  if (!file) return null;
  
  // Clean up path and show last few parts
  const parts = file.path.split(/[/\\]/).filter(Boolean);
  const displayParts = parts.length > 3 ? parts.slice(-3) : parts;

  return (
    <div className="flex items-center space-x-1.5 px-4 py-2 bg-[var(--surface)] border-b border-[var(--outline-variant)] overflow-x-auto no-scrollbar whitespace-nowrap select-none">
      <div className="opacity-50 hover:opacity-100 transition-opacity cursor-pointer">
        <FileCode size={14} className="text-[var(--primary)]" />
      </div>
      
      {displayParts.map((part, i) => (
        <div key={i} className="flex items-center space-x-1.5 group">
          <span className={`text-[11px] cursor-pointer hover:underline underline-offset-2 ${i === displayParts.length - 1 ? 'text-[var(--on-surface)] font-medium opacity-90' : 'opacity-40'}`}>
            {part}
          </span>
          {i < displayParts.length - 1 && (
            <ChevronRight size={10} className="opacity-20 group-hover:opacity-40" />
          )}
        </div>
      ))}
    </div>
  );
}
