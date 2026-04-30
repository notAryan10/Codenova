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
import GitSidebar from './components/GitSidebar';
import { inlineEdit, smartInsert } from './services/ollama';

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
  const [isSmartInserting, setIsSmartInserting] = useState(false);
  const [aiSelectionText, setAiSelectionText] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const editorRef = useRef(null);
  const lastSelectionRef = useRef(null);
  const selectionDisposableRef = useRef(null);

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

  const updateSelectedText = () => {
    if (!editorRef.current) {
      setSelectedText('');
      return;
    }
    const selection = editorRef.current.getSelection();
    const text = editorRef.current.getModel().getValueInRange(selection);
    setSelectedText(text);
  };

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) {
      setSelectedText('');
      return;
    }

    selectionDisposableRef.current?.dispose();
    selectionDisposableRef.current = editor.onDidChangeCursorSelection((e) => {
      lastSelectionRef.current = e.selection;
      updateSelectedText();
    });
    updateSelectedText();

    return () => {
      selectionDisposableRef.current?.dispose();
      selectionDisposableRef.current = null;
    };
  }, [activeFilePath]);

  useEffect(() => {
    const handler = async (e) => {
      const { code, mode } = e.detail || {};
      if (!editorRef.current || !activeFilePath || typeof code !== 'string') return;

      const editor = editorRef.current;
      
      if (mode === 'insert') {
        const fullContent = editor.getValue();
        const activeFile = openFiles.find(f => f.path === activeFilePath);
        setIsSmartInserting(true);
        try {
          const result = await smartInsert(code, fullContent, activeFile?.name);
          
          // Clean up markdown if AI returned it
          const cleanResult = result.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '').trim();
          
          editor.setValue(cleanResult);
          editor.pushUndoStop();
          editor.focus();
          setFilesContent(prev => ({ ...prev, [activeFilePath]: cleanResult }));
        } catch (error) {
          console.error('Smart Insert Error:', error);
          alert('Smart insert failed. Make sure Ollama is running.');
        } finally {
          setIsSmartInserting(false);
        }
        return;
      }

      if (mode === 'replace-file') {
        editor.setValue(code);
      } else {
        const selection = lastSelectionRef.current || editor.getSelection();
        // executeEdits handles both replacing selection and inserting at cursor (legacy fallback)
        editor.executeEdits('ai-apply', [{ 
          range: selection, 
          text: code, 
          forceMoveMarkers: true 
        }]);
      }

      editor.pushUndoStop();
      editor.focus();

      const nextValue = editor.getValue();
      setFilesContent(prev => ({ ...prev, [activeFilePath]: nextValue }));
    };

    window.addEventListener('apply-ai-code', handler);
    return () => window.removeEventListener('apply-ai-code', handler);
  }, [activeFilePath, openFiles]);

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

  const aiContext = {
    currentFile: activeFile?.name || null,
    code: content,
    selection: selectedText,
    openFiles: openFiles.map((file) => file.name),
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
        ) : activeSidebarTab === 'git' ? (
          <GitSidebar
            rootPath={rootPath}
            onClose={() => setShowSidebar(false)}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-8 opacity-40 space-y-4 animate-fade-in">
             <div className="w-12 h-12 rounded-2xl bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
             </div>
             <div className="text-[10px] font-bold uppercase tracking-[0.2em]">Coming Soon</div>
          </div>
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
            updateSelectedText();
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
          context={aiContext}
          contextFileName={activeFile?.name || ''}
          onClose={() => setShowAiPanel(false)}
          isSmartInserting={isSmartInserting}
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
