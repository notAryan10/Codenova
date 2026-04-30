import { useEffect, useState, useRef } from 'react';
import { X } from 'lucide-react';
import CodeEditor from '../editor/Editor';
import Breadcrumbs from '../components/Breadcrumbs';

export default function EditorPanel({
  activeFile = null,
  openFiles = [],
  content = '',
  onChange = () => {},
  onTabClick = () => {},
  onTabClose = () => {},
  onEditorMount = () => {},
}) {
  const [lastSavedContent, setLastSavedContent] = useState({});
  const editorRef = useRef(null);

  const saveToDisk = async (fileToSave, contentToSave) => {
    if (!fileToSave?.path) return;
    if (!window?.electron?.writeFile) return;

    try {
      await window.electron.writeFile(fileToSave.path, contentToSave);
      setLastSavedContent(prev => ({
        ...prev,
        [fileToSave.path]: contentToSave
      }));
    } catch (error) {
      console.error('Failed to save:', error);
    }
  };

  useEffect(() => {
    if (!activeFile?.path) return;
    const timeout = setTimeout(() => {
      saveToDisk(activeFile, content);
    }, 1000);
    return () => {
      clearTimeout(timeout);
      saveToDisk(activeFile, content);
    };
  }, [activeFile, content]);

  return (
    <div className="flex flex-col h-full flex-1 min-h-0 min-w-0 bg-[#1e1e1e]">
      {/* 32px Tabs Bar */}
      <div className="h-[32px] bg-[#252526] flex items-center shrink-0 overflow-x-auto no-scrollbar border-b border-[#1e1e1e]">
        <div className="flex h-full">
          {openFiles.map((file) => {
            const isActive = activeFile?.path === file.path;
            const isUnsaved = content !== lastSavedContent[file.path] && isActive;

            return (
              <div
                key={file.path}
                onClick={() => onTabClick(file.path)}
                className={`
                  h-full flex items-center px-3 min-w-[120px] max-w-[200px] cursor-pointer select-none transition-colors group border-r border-[#1e1e1e]
                  ${isActive ? 'bg-[#1e1e1e] text-[#ffffff]' : 'bg-[#2d2d2d] text-[#969696] hover:bg-[#2a2d2e]'}
                `}
              >
                <span className="text-[11px] truncate flex-1">
                  {file.name}
                </span>
                
                <div className="flex items-center ml-2 space-x-1">
                  {isUnsaved && <div className="w-2 h-2 rounded-full bg-[#007acc]" />}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTabClose(file.path);
                    }}
                    className="p-0.5 rounded-sm opacity-0 group-hover:opacity-100 hover:bg-[#333] transition-all"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Breadcrumbs Area */}
      {activeFile && (
        <div className="h-8 flex items-center px-4 border-b border-[#333] bg-[#1e1e1e]">
          <Breadcrumbs file={activeFile} />
        </div>
      )}

      {/* Editor Area */}
      <div className="flex-1 min-h-0 overflow-hidden bg-[#1e1e1e]">
        {!activeFile ? (
          <div className="h-full flex flex-col items-center justify-center space-y-6">
             <div className="flex flex-col items-center opacity-10">
                <div className="text-7xl font-bold tracking-tighter text-white">CodeNova</div>
                <div className="text-xs uppercase tracking-[0.5em] mt-2 text-white">Start your next evolution</div>
             </div>
             
             <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-[11px] text-[#858585]">
                <div className="text-right">Quick Open</div>
                <div className="text-left font-mono">Cmd + P</div>
                <div className="text-right">Toggle Sidebar</div>
                <div className="text-left font-mono">Cmd + B</div>
                <div className="text-right">AI Assistant</div>
                <div className="text-left font-mono">Cmd + Shift + I</div>
                <div className="text-right">Global Search</div>
                <div className="text-left font-mono">Cmd + Shift + F</div>
             </div>
          </div>
        ) : (
          <div className="h-full overflow-hidden">
            <CodeEditor 
              file={activeFile} 
              content={content} 
              onChange={onChange} 
              onMount={(editor, monaco) => {
                editorRef.current = editor;
                onEditorMount(editor, monaco);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
