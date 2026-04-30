export default function CodeNovaDesktopLayout({
  activityBar,
  sidebar,
  editor,
  ai,
  bottomPanel,
  statusBar,
  showSidebar = true,
  showAiPanel = true,
  showBottomPanel = false,
}) {
  return (
    <div className="h-full w-full flex flex-col min-h-0 bg-[var(--background)] text-[var(--text-main)] overflow-hidden font-sans select-none">
      
      {/* 1. Title Bar */}
      <div className="drag-region h-[var(--title-bar-height)] w-full flex items-center px-4 bg-[var(--background)] border-b border-[var(--border)] shrink-0 z-50">
        <div className="flex items-center no-drag">
           {/* macOS-style buttons placeholders */}
           <div className="w-[70px] shrink-0" /> 
        </div>
        
        <div className="flex-1 text-center text-[11px] text-[var(--text-dim)] font-semibold tracking-wider truncate px-4 flex items-center justify-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
          <span>CODENOVA</span>
        </div>

        <div className="flex items-center space-x-4 no-drag pl-4 text-[var(--text-dim)]">
          <div className="text-[11px] font-medium hover:text-[var(--text-main)] cursor-pointer transition-colors px-2 py-0.5 rounded hover:bg-[var(--surface-raised)]">Search</div>
          <div className="text-[11px] font-medium hover:text-[var(--text-main)] cursor-pointer transition-colors px-2 py-0.5 rounded hover:bg-[var(--surface-raised)]">Settings</div>
        </div>
      </div>

      {/* 2. Main Workspace */}
      <div className="flex-1 min-h-0 min-w-0 flex flex-row no-drag overflow-hidden">
        {/* Activity Bar */}
        {activityBar}

        {/* Sidebar */}
        {showSidebar && (
          <div className="w-[240px] shrink-0 flex flex-col min-h-0 border-r border-[var(--border)] bg-[var(--surface)] shadow-lg z-20">
            {sidebar}
          </div>
        )}

        {/* Center: Editor + Bottom Panel */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden bg-[var(--background)]">
          {/* Editor Area */}
          <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {editor}
          </main>

          {/* Bottom Panel */}
          {showBottomPanel && (
            <div className="h-[220px] shrink-0 flex flex-col min-h-0 bg-[var(--surface)] border-t border-[var(--border)] shadow-inner z-10">
              {bottomPanel}
            </div>
          )}
        </div>

        {/* AI Assistant Sidebar */}
        {showAiPanel && (
          <div className="w-[320px] shrink-0 flex flex-col min-h-0 border-l border-[var(--border)] bg-[var(--surface)] shadow-lg z-20 animate-slide-in-right">
            {ai}
          </div>
        )}
      </div>

      {/* 3. Status Bar */}
      <div className="h-[var(--status-bar-height)] bg-[var(--primary)] text-white shrink-0 z-50 overflow-hidden no-drag shadow-[0_-2px_10px_rgba(0,0,0,0.3)]">
        {statusBar}
      </div>
    </div>
  );
}
