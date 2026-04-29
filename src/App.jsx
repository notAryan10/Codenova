import { useState, useEffect, useRef } from 'react';
import CodeNovaDesktopLayout from './layout/CodeNovaDesktopLayout';
import ExplorerSidebar from './components/ExplorerSidebar';
import EditorPanel from './components/EditorPanel';
import ChatAssistantPanel from './components/ChatAssistantPanel';
import StatusBar from './components/StatusBar';
import QuickOpen from './components/QuickOpen';
import ActivityBar from './components/ActivityBar';
import SearchSidebar from './components/SearchSidebar';
import BottomPanel from './components/BottomPanel';
import AiInlineEdit from './components/AiInlineEdit';
import ComposerSidebar from './components/ComposerSidebar';
import { inlineEdit } from './services/ollama';

function App() {
  const [openFiles, setOpenFiles] = useState([]);
  const [activeFilePath, setActiveFilePath] = useState(null);
  const [filesContent, setFilesContent] = useState({});
  const [isQuickOpenOpen, setIsQuickOpenOpen] = useState(false);
  const [rootPath, setRootPath] = useState(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState('explorer');

  // UI Visibility States
  const [showSidebar, setShowSidebar] = useState(true);
  const [showAiPanel, setShowAiPanel] = useState(true);
  const [showBottomPanel, setShowBottomPanel] = useState(false);

  // AI Inline Edit State
  const [isAiInlineOpen, setIsAiInlineOpen] = useState(false);
  const [aiSelectionText, setAiSelectionText] = useState('');
  const editorRef = useRef(null);

  const activeFile = openFiles.find(f => f.path === activeFilePath) || null;
  const content = activeFile ? (filesContent[activeFile.path] ?? '') : '';

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      const isMod = e.metaKey || e.ctrlKey;
      
      // Cmd+P: Quick Open
      if (isMod && e.key === 'p') {
        e.preventDefault();
        setIsQuickOpenOpen(true);
      }
      
      // Cmd+Shift+F: Global Search
      if (isMod && e.shiftKey && e.key === 'f') {
        e.preventDefault();
        setActiveSidebarTab('search');
        setShowSidebar(true);
      }

      // Cmd+I: Composer
      if (isMod && e.key === 'i') {
        e.preventDefault();
        setActiveSidebarTab('composer');
        setShowSidebar(true);
      }

      // Cmd+B: Toggle Sidebar
      if (isMod && e.key === 'b') {
        e.preventDefault();
        setShowSidebar(prev => !prev);
      }

      // Cmd+J: Toggle Bottom Panel
      if (isMod && e.key === 'j') {
        e.preventDefault();
        setShowBottomPanel(prev => !prev);
      }

      // Cmd+Shift+I: Toggle AI Panel
      if (isMod && e.shiftKey && e.key === 'i') {
        e.preventDefault();
        setShowAiPanel(prev => !prev);
      }

      // Cmd+K: Inline AI Edit
      if (isMod && e.key === 'k') {
        e.preventDefault();
        if (editorRef.current) {
          const selection = editorRef.current.getSelection();
          const selectedText = editorRef.current.getModel().getValueInRange(selection);
          setAiSelectionText(selectedText);
          setIsAiInlineOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handleApplyAiEdit = async (instruction) => {
    if (!editorRef.current || !activeFile) return;
    
    const selection = editorRef.current.getSelection();
    const selectedText = editorRef.current.getModel().getValueInRange(selection);
    
    try {
      const result = await inlineEdit(instruction, selectedText, content, activeFile.name);
      const op = { range: selection, text: result, forceMoveMarkers: true };
      editorRef.current.executeEdits('ai-edit', [op]);
      const nextValue = editorRef.current.getValue();
      setFilesContent(prev => ({ ...prev, [activeFile.path]: nextValue }));
    } catch (error) {
      console.error('AI Edit Error:', error);
      alert('AI editing failed. Ensure Ollama is running.');
    }
  };

  const handleApplyComposerPlan = async (plan) => {
    if (!window.electron?.writeFile) return;
    
    try {
      for (const change of plan) {
        // 1. Write to disk
        await window.electron.writeFile(change.path, change.content);
        
        // 2. Update memory state
        setFilesContent(prev => ({ ...prev, [change.path]: change.content }));
      }
      alert(`Applied changes to ${plan.length} files successfully!`);
    } catch (error) {
      alert(`Failed to apply changes: ${error.message}`);
    }
  };

  const handleSelectFile = async (file, fileContent) => {
    let finalContent = fileContent;

    if (finalContent === undefined && window.electron?.readFile) {
      finalContent = await window.electron.readFile(file.path);
    }

    setOpenFiles(prev => {
      if (prev.find(f => f.path === file.path)) return prev;
      return [...prev, file];
    });

    setActiveFilePath(file.path);

    // 🔥 ALWAYS SYNC WITH DISK (fix)
    setFilesContent(prev => ({
      ...prev,
      [file.path]: finalContent ?? '',
    }));
  };

  const handleCloseFile = (path) => {
    const newOpenFiles = openFiles.filter(f => f.path !== path);
    setOpenFiles(newOpenFiles);
    if (activeFilePath === path) {
      setActiveFilePath(newOpenFiles.length > 0 ? newOpenFiles[newOpenFiles.length - 1].path : null);
    }
  };

  const desktopLayout = (
    <CodeNovaDesktopLayout
      showSidebar={showSidebar}
      showAiPanel={showAiPanel}
      showBottomPanel={showBottomPanel}
      setShowSidebar={setShowSidebar}
      setShowAiPanel={setShowAiPanel}
      setShowBottomPanel={setShowBottomPanel}
      activityBar={
        <ActivityBar 
          activeTab={activeSidebarTab} 
          onTabChange={(tab) => {
            if (tab === 'chat') {
              // Toggle AI Panel if already active
              if (activeSidebarTab === 'chat' && showAiPanel) {
                setShowAiPanel(false);
                // Optionally set back to previous tab or just leave it
              } else {
                setActiveSidebarTab('chat');
                setShowAiPanel(true);
              }
            } else {
              // Toggle Sidebar if already active
              if (activeSidebarTab === tab && showSidebar) {
                setShowSidebar(false);
              } else {
                setActiveSidebarTab(tab);
                setShowSidebar(true);
              }
            }
          }} 
        />
      }
      sidebar={
        activeSidebarTab === 'explorer' ? (
          <ExplorerSidebar
            rootPath={rootPath}
            activeFilePath={activeFilePath}
            onSelectFile={handleSelectFile}
            onRootPathChange={setRootPath}
            onClose={() => setShowSidebar(false)}
          />
        ) : activeSidebarTab === 'search' ? (
          <SearchSidebar 
            rootPath={rootPath} 
            onSelectFile={handleSelectFile} 
            onClose={() => setShowSidebar(false)}
          />
        ) : activeSidebarTab === 'composer' ? (
          <ComposerSidebar
            rootPath={rootPath}
            onApplyChanges={handleApplyComposerPlan}
            onClose={() => setShowSidebar(false)}
          />
        ) : (
          <div className="p-4 opacity-30 ui-label-sm text-center">Coming soon...</div>
        )
      }
      editor={
        <EditorPanel
          activeFile={activeFile}
          openFiles={openFiles}
          content={content}
          onTabClick={(path) => setActiveFilePath(path)}
          onTabClose={handleCloseFile}
          onEditorMount={(editor) => {
            editorRef.current = editor;
          }}
          onChange={(next) => {
            if (!activeFilePath) return;
            setFilesContent((prev) => ({
              ...prev,
              [activeFilePath]: next,
            }));
          }}
        />
      }
      ai={
        <ChatAssistantPanel
          content={content}
          contextFileName={activeFile?.name || ''}
          onClose={() => setShowAiPanel(false)}
        />
      }
      bottomPanel={
        <BottomPanel onClose={() => setShowBottomPanel(false)} />
      }
      statusBar={
        <StatusBar
          leftText="Nova Synth Engine"
          rightText={activeFile?.name ? activeFile.name : 'No workspace'}
        />
      }
    />
  );

  return (
    <>
      {desktopLayout}

      <QuickOpen
        key={`quickopen-${isQuickOpenOpen ? 'open' : 'closed'}`}
        isOpen={isQuickOpenOpen}
        onClose={() => setIsQuickOpenOpen(false)}
        rootPath={rootPath}
        onSelectFile={handleSelectFile}
      />

      <AiInlineEdit
        key={`ai-inline-${isAiInlineOpen ? 'open' : 'closed'}`}
        isOpen={isAiInlineOpen}
        onClose={() => setIsAiInlineOpen(false)}
        onApply={handleApplyAiEdit}
        selectionText={aiSelectionText}
      />
    </>
  );
}

export default App;
