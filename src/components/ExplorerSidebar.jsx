import { useState, useEffect } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  Folder, 
  File, 
  FolderOpen,
  RefreshCw,
  MoreVertical,
} from 'lucide-react';

function indentPx(level) {
  return 16 + level * 12;
}

export default function ExplorerSidebar({
  rootPath = null,
  activeFilePath = null,
  onSelectFile = () => {},
  onRootPathChange = () => {},
  onClose = () => {},
}) {
  const [files, setFiles] = useState([]);
  const [expandedFolders, setExpandedFolders] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);

  const rootName = rootPath ? String(rootPath).split(/[/\\]/).pop() : '';

  const refreshFiles = async (path = rootPath) => {
    if (!path || !window?.electron?.readDirectory) return;
    setIsRefreshing(true);
    try {
      const content = await window.electron.readDirectory(path);
      setFiles(content || []);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (rootPath) refreshFiles(rootPath);
  }, [rootPath]);

  const openFolder = async () => {
    if (!window?.electron?.openFolder) return;
    const path = await window.electron.openFolder();
    if (!path) return;
    onRootPathChange(path);
    refreshFiles(path);
  };

  const toggleFolder = async (folderPath) => {
    if (expandedFolders[folderPath]) {
      const next = { ...expandedFolders };
      delete next[folderPath];
      setExpandedFolders(next);
      return;
    }
    const content = await window.electron.readDirectory(folderPath);
    setExpandedFolders({ ...expandedFolders, [folderPath]: content || [] });
  };

  const openFile = async (filePath, fileName) => {
    if (!window?.electron?.readFile) return;
    const data = await window.electron.readFile(filePath);
    onSelectFile(
      { name: fileName || String(filePath).split(/[/\\]/).pop(), path: filePath },
      data,
    );
  };

  const renderItem = (item, level = 0) => {
    const isExpanded = !!expandedFolders[item.path];
    const isActive = activeFilePath === item.path;

    return (
      <div key={item.path} className="opacity-0 animate-fade-in">
        <div
          className={`flex items-center py-1.5 cursor-pointer group relative transition-colors ${
            isActive ? 'bg-[var(--surface-raised)]' : 'hover:bg-[var(--surface-secondary)]'
          }`}
          style={{ paddingLeft: indentPx(level) }}
          onClick={() => (item.isDirectory ? toggleFolder(item.path) : openFile(item.path, item.name))}
        >
          {isActive && (
            <div className="absolute left-0 top-1 bottom-1 w-[3px] bg-[var(--primary)] rounded-r-full" />
          )}

          <div className="w-4 h-4 mr-2 flex items-center justify-center shrink-0 text-[var(--text-dim)]">
            {item.isDirectory ? (
              isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
            ) : null}
          </div>

          <div className="mr-2 shrink-0">
            {item.isDirectory ? (
              <Folder size={16} className={`${isExpanded ? 'text-[var(--primary)]' : 'text-[var(--text-dim)]'} opacity-80`} />
            ) : (
              <File size={16} className="text-[var(--text-muted)] opacity-70" />
            )}
          </div>

          <span className={`truncate select-none text-[13px] font-medium tracking-tight ${isActive ? 'text-[var(--text-main)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text-main)]'}`}>
            {item.name}
          </span>
          
          <div className="ml-auto px-2 opacity-0 group-hover:opacity-100 transition-opacity">
             <MoreVertical size={14} className="text-[var(--text-dim)]" />
          </div>
        </div>

        {item.isDirectory && isExpanded && (
          <div className="animate-fade-in">
            {(expandedFolders[item.path] || []).map((child) => renderItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[var(--surface)] select-none text-[var(--text-main)] min-w-[200px] relative z-20">
      {/* Header */}
      <div className="h-[40px] px-4 flex justify-between items-center bg-[var(--surface)] shrink-0 z-40 relative border-b border-[var(--border)]">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-dim)]">Explorer</span>
        <div className="flex items-center space-x-2.5">
          {rootPath && (
            <button 
              onClick={() => refreshFiles()}
              className={`p-1.5 hover:bg-[var(--surface-raised)] rounded transition-colors text-[var(--text-dim)] hover:text-[var(--text-main)] ${isRefreshing ? 'animate-spin' : ''}`}
              title="Refresh Explorer"
            >
              <RefreshCw size={14} />
            </button>
          )}
          <button 
            onClick={openFolder}
            className="p-1.5 hover:bg-[var(--surface-raised)] rounded transition-colors text-[var(--text-dim)] hover:text-[var(--text-main)]"
            title="Open Folder"
          >
            <FolderOpen size={14} />
          </button>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-[var(--surface-raised)] rounded transition-colors text-[var(--text-dim)] hover:text-[var(--text-main)]"
            title="Hide Sidebar"
          >
            <ChevronRight size={16} className="rotate-180" />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar relative z-20 py-2">
        {!rootPath ? (
          <div className="p-8 flex flex-col items-center justify-center h-full text-center space-y-6 animate-fade-in">
            <div className="w-16 h-16 rounded-3xl bg-[var(--surface-raised)] flex items-center justify-center border border-[var(--border)] shadow-xl mb-2">
              <FolderOpen size={32} className="text-[var(--primary)]" />
            </div>
            <div className="space-y-2">
               <h3 className="text-[13px] font-bold text-[var(--text-main)]">No Folder Opened</h3>
               <p className="text-[11px] text-[var(--text-dim)] leading-relaxed max-w-[140px]">Open a folder to start building with CodeNova.</p>
            </div>
            <button
              onClick={openFolder}
              className="px-6 py-2 bg-[var(--primary)] text-white text-[12px] font-bold rounded-lg hover:bg-[var(--primary-hover)] transition-all active:scale-95 shadow-lg shadow-[var(--primary-glow)]"
            >
              Open Folder
            </button>
          </div>
        ) : (
          <div>
            <div className="px-6 py-2 mb-2 flex items-center justify-between group">
               <span className="text-[11px] font-black uppercase text-[var(--text-dim)] tracking-[0.2em] truncate">
                 {rootName}
               </span>
            </div>
            {files.map((file) => renderItem(file, 0))}
          </div>
        )}
      </div>
    </div>
  );
}
