import {
  Panel,
  Group,
  Separator
} from 'react-resizable-panels';

/**
 * Enhanced Modern Resizable Layout for CodeNova.
 */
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
    <div className="h-screen w-screen flex flex-col bg-[var(--surface)] text-[var(--on-surface)] overflow-hidden font-sans selection:bg-[var(--primary)] selection:bg-opacity-30">
      {/* Main Content Area */}
      <div className="flex-1 min-h-0 min-w-0 flex flex-row">
        
        {/* Fixed Activity Bar */}
        <div className="shrink-0 h-full z-20 shadow-lg">
          {activityBar}
        </div>

        {/* Resizable Panels */}
        <div className="flex-1 min-w-0 h-full bg-[var(--surface-container-low)]">
          <Group id="main-horizontal-group" orientation="horizontal">
            {/* Sidebar (Explorer/Search) */}
            {showSidebar && (
              <>
                <Panel 
                  id="sidebar-panel"
                  defaultSize={15} 
                  minSize={10} 
                  maxSize={30}
                  className="bg-[var(--surface-container-low)] z-10"
                >
                  <div className="h-full flex flex-col border-r border-[var(--outline-variant)]">
                    {sidebar}
                  </div>
                </Panel>
                <Separator 
                  id="sidebar-resizer"
                  className="w-[2px] hover:w-[4px] bg-transparent hover:bg-[var(--primary)] transition-all duration-150 cursor-col-resize z-30" 
                />
              </>
            )}

            {/* Middle Section (Editor + Bottom Panel) */}
            <Panel id="center-panel" defaultSize={showAiPanel ? 60 : 85} minSize={30}>
              <Group id="center-vertical-group" orientation="vertical">
                <Panel id="editor-panel" defaultSize={showBottomPanel ? 70 : 100} minSize={20}>
                  <main className="h-full flex flex-col bg-[var(--surface)]">
                    {editor}
                  </main>
                </Panel>
                
                {showBottomPanel && (
                  <>
                    <Separator 
                      id="bottom-panel-resizer"
                      className="h-[2px] hover:h-[4px] bg-transparent hover:bg-[var(--primary)] transition-all duration-150 cursor-row-resize z-30" 
                    />
                    <Panel id="bottom-panel" defaultSize={30} minSize={15}>
                      <div className="h-full flex flex-col bg-[var(--surface-container-low)] border-t border-[var(--outline-variant)] shadow-inner">
                        {bottomPanel}
                      </div>
                    </Panel>
                  </>
                )}
              </Group>
            </Panel>

            {/* AI Assistant Sidebar */}
            {showAiPanel && (
              <>
                <Separator 
                  id="ai-panel-resizer"
                  className="w-[2px] hover:w-[4px] bg-transparent hover:bg-[var(--primary)] transition-all duration-150 cursor-col-resize z-30" 
                />
                <Panel 
                  id="ai-panel"
                  defaultSize={25} 
                  minSize={15} 
                  maxSize={40}
                  className="bg-[var(--surface-container-low)] z-10"
                >
                  <div className="h-full flex flex-col border-l border-[var(--outline-variant)]">
                    {ai}
                  </div>
                </Panel>
              </>
            )}
          </Group>
        </div>
      </div>

      {/* Status Bar */}
      <div className="h-[var(--status-bar-height)] bg-[var(--surface-container-low)] border-t border-[var(--outline-variant)] shrink-0 z-40">
        {statusBar}
      </div>
    </div>
  );
}
