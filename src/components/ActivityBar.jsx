import { Files, Search, MessageSquare, GitBranch } from 'lucide-react';

export default function ActivityBar({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'explorer', icon: Files, label: 'Explorer' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'git', icon: GitBranch, label: 'Source Control' },
    { id: 'chat', icon: MessageSquare, label: 'AI Assistant' },
  ];

  return (
    <div className="flex flex-row items-center h-full no-drag">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <div
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            role="button"
            className={`
              h-full px-3 flex items-center justify-center transition-all relative group cursor-pointer
              ${isActive ? 'text-[#fff] bg-[#2d2d2d]' : 'text-[#858585] hover:text-[#d4d4d4] hover:bg-[#2d2d2d]'}
            `}
            title={tab.label}
          >
            <Icon size={16} strokeWidth={isActive ? 2 : 1.5} className="flex-none" />
            {isActive && (
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#007acc]" />
            )}
          </div>
        );
      })}
    </div>
  );
}
