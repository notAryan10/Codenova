import { Files, Search, MessageSquare, Sparkles, Settings } from 'lucide-react';

export default function ActivityBar({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'explorer', icon: Files, label: 'Explorer' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'chat', icon: MessageSquare, label: 'AI Chat' },
    { id: 'composer', icon: Sparkles, label: 'AI Composer' },
  ];

  return (
    <div className="w-[52px] h-full flex flex-col items-center py-4 bg-[var(--surface-container-low)] border-r border-[var(--outline-variant)] select-none">
      <div className="flex-1 w-full flex flex-col items-center space-y-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200 group relative
                ${isActive ? 'bg-[var(--primary)] text-white shadow-lg shadow-indigo-500/20' : 'text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-high)] hover:text-[var(--on-surface)]'}
              `}
              title={tab.label}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 1.5} className="group-hover:scale-110 transition-transform" />
              {isActive && (
                <div className="absolute -left-[6px] w-[3px] h-5 bg-[var(--primary)] rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-auto">
        <button className="w-10 h-10 flex items-center justify-center rounded-xl text-[var(--on-surface-variant)] hover:bg-[var(--surface-container-high)] hover:text-[var(--on-surface)] transition-all">
          <Settings size={20} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
