import { useEffect, useState, useRef } from 'react';
import { X, Save } from 'lucide-react';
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
  const [saving, setSaving] = useState(false);
  const [lastSavedContent, setLastSavedContent] = useState({});
  const editorRef = useRef(null);

  const saveToDisk = async (fileToSave, contentToSave) => {
    if (!fileToSave?.path) return;
    if (!window?.electron?.writeFile) return;

    setSaving(true);
    try {
      await window.electron.writeFile(fileToSave.path, contentToSave);
      setLastSavedContent(prev => ({
        ...prev,
        [fileToSave.path]: contentToSave
      }));
    } finally {
      setSaving(false);
    }
  };

  // Auto-save logic
  useEffect(() => {
    if (!activeFile?.path) return;

    const timeout = setTimeout(() => {
      saveToDisk(activeFile, content);
    }, 1000); // faster

    return () => {
      clearTimeout(timeout);

      // 🔥 FORCE SAVE on tab switch/unmount
      saveToDisk(activeFile, content);
    };
  }, [activeFile, content]);

  return (
    <div className="flex flex-col h-full flex-1 min-w-0 bg-[var(--surface)]">
      {/* Multi-Tab Bar */}
      <div className="h-[var(--tab-bar-height)] bg-[var(--surface-container-low)] border-b border-[var(--outline-variant)] flex items-center shrink-0 overflow-x-auto no-scrollbar">
        <div className="flex h-full">
          {openFiles.map((file) => {
            const isActive = activeFile?.path === file.path;
            const isUnsaved = content !== lastSavedContent[file.path] && isActive;

            return (
              <div
                key={file.path}
                onClick={() => onTabClick(file.path)}
                className={`
                  h-full flex items-center px-3 min-w-[120px] max-w-[200px] border-r border-[var(--outline-variant)] cursor-pointer select-none transition-colors group
                  ${isActive ? 'bg-[var(--surface)] border-t-2 border-t-[var(--primary)]' : 'bg-[var(--surface-container-low)] hover:bg-[var(--surface-container)]'}
                `}
              >
                <span className={`text-[11px] truncate flex-1 ${isActive ? 'text-[var(--on-surface)]' : 'text-[var(--on-surface)] opacity-50'}`}>
                  {file.name}
                  {isUnsaved && <span className="ml-1 text-[var(--primary)]">•</span>}
                </span>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onTabClose(file.path);
                  }}
                  className="ml-2 p-0.5 rounded-sm opacity-0 group-hover:opacity-100 hover:bg-[var(--surface-container-high)] transition-all"
                >
                  <X size={12} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="ml-auto px-3 flex items-center">
           <button
            onClick={() => saveToDisk(activeFile, content)}
            disabled={!activeFile || saving}
            className="p-1 text-[var(--on-surface)] opacity-50 hover:opacity-100 disabled:opacity-10"
            title="Save Current File"
           >
             <Save size={14} />
           </button>
        </div>
      </div>

      {/* Breadcrumbs Area */}
      {activeFile && <Breadcrumbs file={activeFile} />}

      {/* Editor Area */}
      <div className="flex-1 min-h-0 bg-[var(--surface)]">
        {!activeFile ? (
          <div className="h-full flex flex-col items-center justify-center opacity-20 space-y-4">
             <div className="text-4xl font-light tracking-tighter">CodeNova</div>
             <div className="ui-label-sm uppercase tracking-[0.3em]">Start your next evolution</div>
          </div>
        ) : (
          <div className="h-full">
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
