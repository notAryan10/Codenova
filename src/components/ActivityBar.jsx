import { Files, Search, MessageSquare, GitBranch, Settings, Box } from 'lucide-react';

export default function ActivityBar({ activeTab, onTabChange }) {
  const topTabs = [
    { id: 'explorer', icon: Files, label: 'Explorer' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'git', icon: GitBranch, label: 'Source Control' },
    { id: 'composer', icon: Box, label: 'Composer' },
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
          w-full h-[52px] flex items-center justify-center transition-all relative group cursor-pointer
          ${isActive ? 'text-[var(--primary)]' : 'text-[var(--text-dim)] hover:text-[var(--text-main)]'}
        `}
        title={tab.label}
      >
        <div className={`
          absolute inset-y-2 left-2 right-2 rounded-xl transition-all duration-200
          ${isActive ? 'bg-[var(--primary-glow)] scale-100' : 'bg-transparent scale-90 group-hover:bg-[var(--surface-raised)]'}
        `} />
        
        <Icon 
          size={22} 
          strokeWidth={isActive ? 2.5 : 2} 
          className={`relative z-10 transition-transform duration-200 ${isActive ? 'scale-110' : 'scale-100 group-hover:scale-105'}`} 
        />
        
        {isActive && (
          <div className="absolute left-0 top-3 bottom-3 w-[3px] bg-[var(--primary)] rounded-r-full shadow-[0_0_8px_var(--primary)] animate-fade-in" />
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col justify-between h-full bg-[var(--background)] border-r border-[var(--border)] w-[var(--activity-bar-width)] py-2 no-drag shrink-0 z-30">
      {/* TOP */}
      <div className="flex flex-col space-y-1">
        {topTabs.map(renderTab)}
      </div>

      {/* BOTTOM */}
      <div className="flex flex-col space-y-1">
        {bottomTabs.map(renderTab)}
      </div>
    </div>
  );
}
