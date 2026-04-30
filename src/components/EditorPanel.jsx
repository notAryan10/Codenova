import { useEffect, useState, useRef } from 'react';
import { X, Sparkles, Zap, Shield, Search } from 'lucide-react';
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
    <div className="flex flex-col h-full flex-1 min-h-0 min-w-0 bg-[var(--background)]">
      {/* Tabs Bar */}
      <div className="h-[var(--tab-bar-height)] bg-[var(--background)] flex items-center shrink-0 overflow-x-auto no-scrollbar border-b border-[var(--border)]">
        <div className="flex h-full">
          {openFiles.map((file) => {
            const isActive = activeFile?.path === file.path;
            const isUnsaved = content !== lastSavedContent[file.path] && isActive;

            return (
              <div
                key={file.path}
                onClick={() => onTabClick(file.path)}
                className={`
                  h-full flex items-center px-4 min-w-[120px] max-w-[200px] cursor-pointer select-none transition-all group relative border-r border-[var(--border)] opacity-0 animate-scale-in
                  ${isActive ? 'bg-[var(--surface)] text-[var(--text-main)]' : 'bg-[var(--background)] text-[var(--text-dim)] hover:bg-[var(--surface-secondary)]'}
                `}
              >
                {isActive && (
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-[var(--primary)] shadow-[0_0_8px_var(--primary-glow)]" />
                )}
                
                <span className={`text-[11px] font-medium truncate flex-1 ${isActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}>
                  {file.name}
                </span>
                
                <div className="flex items-center ml-3 space-x-2">
                  {isUnsaved ? (
                    <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onTabClose(file.path);
                      }}
                      className={`p-0.5 rounded-md transition-all ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} hover:bg-[var(--surface-raised)] text-[var(--text-dim)] hover:text-[var(--text-main)]`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Breadcrumbs Area */}
      {activeFile && (
        <div className="h-8 flex items-center px-6 border-b border-[var(--border-subtle)] bg-[var(--background)] opacity-70">
          <Breadcrumbs file={activeFile} />
        </div>
      )}

      {/* Editor Area */}
      <div className="flex-1 min-h-0 overflow-hidden bg-[var(--background)]">
        {!activeFile ? (
          <div className="h-full flex flex-col items-center justify-center p-12 bg-gradient-to-b from-[var(--background)] to-[var(--surface)]">
             <div className="relative mb-12 animate-fade-in">
                <div className="absolute -inset-8 bg-[var(--primary-glow)] rounded-full blur-3xl opacity-20" />
                <div className="relative flex flex-col items-center">
                   <div className="w-20 h-20 rounded-[2.5rem] bg-gradient-to-tr from-[var(--primary)] to-[#818cf8] flex items-center justify-center shadow-2xl shadow-[var(--primary-glow)] mb-6 active:scale-95 transition-transform">
                      <Sparkles size={40} className="text-white" />
                   </div>
                   <h1 className="text-4xl font-black tracking-tight text-[var(--text-main)]">CODENOVA</h1>
                   <div className="h-[2px] w-12 bg-[var(--primary)] mt-2 rounded-full" />
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 max-w-2xl w-full animate-fade-in [animation-delay:0.1s]">
                <ShortcutItem icon={Search} label="Quick Open" command="Cmd + P" />
                <ShortcutItem icon={Zap} label="AI Composer" command="Cmd + I" />
                <ShortcutItem icon={Shield} label="Toggle Sidebar" command="Cmd + B" />
                <ShortcutItem icon={Sparkles} label="AI Panel" command="Cmd + Shift + I" />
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

function ShortcutItem({ icon: Icon, label, command }) {
  return (
    <div className="flex items-center justify-between group cursor-default">
       <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)] flex items-center justify-center group-hover:border-[var(--primary)] transition-colors">
             <Icon size={14} className="text-[var(--text-dim)] group-hover:text-[var(--primary)]" />
          </div>
          <span className="text-[13px] font-medium text-[var(--text-dim)] group-hover:text-[var(--text-main)] transition-colors">{label}</span>
       </div>
       <div className="flex space-x-1">
          {command.split(' + ').map((key, i) => (
             <kbd key={i} className="px-2 py-1 rounded-md border border-[var(--border)] bg-[var(--surface-secondary)] text-[10px] font-mono text-[var(--text-dim)] min-w-[24px] text-center shadow-sm">
                {key}
             </kbd>
          ))}
       </div>
    </div>
  );
}
