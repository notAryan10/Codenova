import {
  Panel,
  Group as PanelGroup,
  Separator as PanelResizeHandle,
  useDefaultLayout
} from 'react-resizable-panels';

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
  setShowSidebar = () => {},
  setShowAiPanel = () => {},
  setShowBottomPanel = () => {},
}) {
  const mainLayout = useDefaultLayout({ id: 'main-layout' });
  const editorLayout = useDefaultLayout({ id: 'editor-layout' });

  return (
    <div className="h-full w-full flex flex-col bg-[#1e1e1e] text-[#d4d4d4] overflow-hidden font-sans select-none">
      
      {/* 1. Title Bar (Custom Draggable Region) */}
      <div className="drag-region h-[32px] w-full flex items-center px-3 bg-[#1e1e1e] border-b border-[#333] shrink-0 z-50">
        <div className="flex items-center no-drag">
           {/* macOS-style buttons placeholders */}
           <div className="w-[70px] shrink-0" /> 
           
           {/* New Activity Bar Location (Horizontal Top) */}
           <div className="h-[32px] border-l border-[#333] ml-2">
             {activityBar}
           </div>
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
      <div className="flex-1 min-h-0 min-w-0 flex flex-row no-drag">
        {/* Activity Bar removed from here */}

        {/* Resizable Panels System */}
        <div className="flex-1 min-w-0 h-full bg-[#1e1e1e]">
          <PanelGroup 
            id="main-layout" 
            orientation="horizontal" 
            className="h-full w-full"
            defaultLayout={mainLayout.defaultLayout}
            onLayoutChanged={mainLayout.onLayoutChanged}
          >
            {/* Resizable Sidebar */}
            {showSidebar && (
              <>
                <Panel 
                  id="sidebar"
                  defaultSize={20} 
                  minSize={15} 
                  maxSize={45}
                  collapsible={true}
                  onCollapse={() => setShowSidebar(false)}
                  className="bg-[#252526]"
                >
                  <div className="h-full flex flex-col border-r border-[#333]">
                    {sidebar}
                  </div>
                </Panel>
                <PanelResizeHandle 
                  id="sidebar-resizer"
                  className="w-[2px] hover:w-[4px] bg-transparent hover:bg-[#007acc] transition-all duration-150 cursor-col-resize z-30" 
                />
              </>
            )}

            {/* Flexible Editor Area */}
            <Panel id="editor-container" defaultSize={showAiPanel ? 60 : 85} minSize={30}>
              <PanelGroup 
                id="editor-layout" 
                orientation="vertical" 
                className="h-full w-full"
                defaultLayout={editorLayout.defaultLayout}
                onLayoutChanged={editorLayout.onLayoutChanged}
              >
                <Panel id="editor" defaultSize={showBottomPanel ? 70 : 100} minSize={20}>
                  <main className="h-full flex flex-col bg-[#1e1e1e]">
                    {editor}
                  </main>
                </Panel>
                
                {showBottomPanel && (
                  <>
                    <PanelResizeHandle 
                      id="bottom-panel-resizer"
                      className="h-[2px] hover:h-[4px] bg-transparent hover:bg-[#007acc] transition-all duration-150 cursor-row-resize z-30" 
                    />
                    <Panel 
                      id="bottom-panel" 
                      defaultSize={30} 
                      minSize={15}
                      collapsible={true}
                      onCollapse={() => setShowBottomPanel(false)}
                    >
                      <div className="h-full flex flex-col bg-[#1e1e1e] border-t border-[#333] shadow-inner">
                        {bottomPanel}
                      </div>
                    </Panel>
                  </>
                )}
              </PanelGroup>
            </Panel>

            {/* AI Assistant Sidebar */}
            {showAiPanel && (
              <>
                <PanelResizeHandle 
                  id="ai-panel-resizer"
                  className="w-[2px] hover:w-[4px] bg-transparent hover:bg-[#007acc] transition-all duration-150 cursor-col-resize z-30" 
                />
                <Panel 
                  id="ai"
                  defaultSize={25} 
                  minSize={15} 
                  maxSize={45}
                  collapsible={true}
                  onCollapse={() => setShowAiPanel(false)}
                  className="bg-[#252526]"
                >
                  <div className="h-full flex flex-col border-l border-[#333]">
                    {ai}
                  </div>
                </Panel>
              </>
            )}
          </PanelGroup>
        </div>
      </div>

      {/* 3. Status Bar (Fixed 24px) */}
      <div className="h-[24px] bg-[#007acc] text-white shrink-0 z-50 overflow-hidden no-drag">
        {statusBar}
      </div>
    </div>
  );
}
