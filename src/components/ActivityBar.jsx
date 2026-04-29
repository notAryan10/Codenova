import { Files, Search, MessageSquare, GitBranch, Settings } from 'lucide-react';

export default function ActivityBar({ activeTab, onTabChange }) {
  const topTabs = [
    { id: 'explorer', icon: Files, label: 'Explorer' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'git', icon: GitBranch, label: 'Source Control' },
    { id: 'chat', icon: MessageSquare, label: 'AI Assistant' },
  ];

  const bottomTabs = [
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  const renderTab = (tab) => {
    const Icon = tab.icon;
    const isActive = activeTab === tab.id;
    
    return (
      <div
        key={tab.id}
        onClick={() => onTabChange(tab.id)}
        role="button"
        className={`
          w-full h-[48px] flex items-center justify-center transition-all relative group cursor-pointer
          ${isActive ? 'text-[#fff] bg-[#2d2d2d]' : 'text-[#858585] hover:text-[#d4d4d4] hover:bg-[#2d2d2d]'}
        `}
        title={tab.label}
      >
        <Icon size={24} strokeWidth={isActive ? 2 : 1.5} className="flex-none" />
        {isActive && (
          <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#007acc]" />
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col justify-between h-full bg-[#333333] border-r border-[#1e1e1e] w-[48px] py-2 no-drag shrink-0">
      {/* TOP */}
      <div className="flex flex-col">
        {topTabs.map(renderTab)}
      </div>

      {/* BOTTOM */}
      <div className="flex flex-col">
        {bottomTabs.map(renderTab)}
      </div>
    </div>
  );
}
