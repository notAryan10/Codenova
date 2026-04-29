import { Files, Search, MessageSquare, Sparkles, Settings } from 'lucide-react';

export default function ActivityBar({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'explorer', icon: Files, label: 'Explorer' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'chat', icon: MessageSquare, label: 'AI Chat' },
    { id: 'composer', icon: Sparkles, label: 'AI Composer' },
  ];

  return (
    <div className="w-[48px] h-full flex flex-col items-center py-2 bg-[var(--surface-container-low)] border-r border-[var(--outline-variant)] select-none">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              w-full py-3 flex justify-center relative transition-colors
              ${isActive ? 'text-[var(--on-surface)]' : 'text-[var(--on-surface)] opacity-40 hover:opacity-100'}
            `}
            title={tab.label}
          >
            {isActive && (
              <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[var(--primary)]" />
            )}
            <Icon size={22} strokeWidth={isActive ? 2 : 1.5} />
          </button>
        );
      })}

      <div className="mt-auto pb-4">
        <button className="p-2 text-[var(--on-surface)] opacity-40 hover:opacity-100 transition-opacity">
          <Settings size={22} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
