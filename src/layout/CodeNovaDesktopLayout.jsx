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
    <div className="h-full w-full flex flex-col min-h-0 bg-[#1e1e1e] text-[#d4d4d4] overflow-hidden font-sans select-none">
      
      {/* 1. Title Bar (Custom Draggable Region) */}
      <div className="drag-region h-[32px] w-full flex items-center px-3 bg-[#1e1e1e] border-b border-[#333] shrink-0 z-50">
        <div className="flex items-center no-drag">
           {/* macOS-style buttons placeholders */}
           <div className="w-[70px] shrink-0" /> 
        </div>
        
        <div className="flex-1 text-center text-[11px] text-[#858585] font-medium truncate px-4">
          CodeNova
        </div>

        <div className="flex items-center space-x-3 no-drag pl-4 text-[#858585]">
          <div className="text-[11px] hover:text-white cursor-pointer transition-colors">Search</div>
          <div className="text-[11px] hover:text-white cursor-pointer transition-colors">Settings</div>
        </div>
      </div>

      {/* 2. Main Workspace (Flex Row) */}
      <div className="flex-1 min-h-0 min-w-0 flex flex-row no-drag overflow-hidden">
        {/* Activity Bar */}
        {activityBar}

        {/* Sidebar */}
        {showSidebar && (
          <div className="w-[220px] shrink-0 flex flex-col min-h-0 border-r border-[#333] bg-[#252526]">
            {sidebar}
          </div>
        )}

        {/* Center: Editor + Bottom Panel */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden bg-[#1e1e1e]">
          {/* Editor Area */}
          <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {editor}
          </main>

          {/* Bottom Panel */}
          {showBottomPanel && (
            <div className="h-[200px] shrink-0 flex flex-col min-h-0 bg-[#1e1e1e] border-t border-[#333] shadow-inner">
              {bottomPanel}
            </div>
          )}
        </div>

        {/* AI Assistant Sidebar */}
        {showAiPanel && (
          <div className="w-[300px] shrink-0 flex flex-col min-h-0 border-l border-[#333] bg-[#252526]">
            {ai}
          </div>
        )}
      </div>

      {/* 3. Status Bar (Fixed 24px) */}
      <div className="h-[24px] bg-[#007acc] text-white shrink-0 z-50 overflow-hidden no-drag">
        {statusBar}
      </div>
    </div>
  );
}
