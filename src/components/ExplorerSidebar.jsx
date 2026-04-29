import { useState, useEffect } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  Folder, 
  File, 
  FolderOpen,
  RefreshCw,
} from 'lucide-react';

function indentPx(level) {
  return 12 + level * 8;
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

  // Sync files when rootPath changes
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
      <div key={item.path}>
        <div
          className={`flex items-center py-[2px] cursor-pointer group relative ${
            isActive ? 'bg-[#37373d]' : 'hover:bg-[#2a2d2e]'
          }`}
          style={{ paddingLeft: indentPx(level) }}
          onClick={() => (item.isDirectory ? toggleFolder(item.path) : openFile(item.path, item.name))}
        >
          {isActive && (
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#007acc]" />
          )}

          <div className="w-4 h-4 mr-1 flex items-center justify-center shrink-0 text-[#858585]">
            {item.isDirectory ? (
              isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
            ) : null}
          </div>

          <div className="mr-1.5 shrink-0">
            {item.isDirectory ? (
              <Folder size={16} className={`${isExpanded ? 'text-[#e8a841]' : 'text-[#dcb67a]'} opacity-80`} />
            ) : (
              <File size={16} className="text-[#858585] opacity-80" />
            )}
          </div>

          <span className={`truncate select-none text-[13px] ${isActive ? 'text-[#fff]' : 'text-[#cccccc]'}`}>
            {item.name}
          </span>
        </div>

        {item.isDirectory && isExpanded && (
          <div>
            {(expandedFolders[item.path] || []).map((child) => renderItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#252526] select-none text-[#d4d4d4] min-w-[170px] relative z-20">
      {/* Header */}
      <div className="h-[35px] px-4 flex justify-between items-center bg-[#252526] shrink-0 z-40 relative">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#969696]">Explorer</span>
        <div className="flex items-center space-x-1">
          {rootPath && (
            <button 
              onClick={() => refreshFiles()}
              className={`p-1 hover:bg-[#333] rounded transition-colors text-[#858585] hover:text-[#d4d4d4] ${isRefreshing ? 'animate-spin' : ''}`}
              title="Refresh Explorer"
            >
              <RefreshCw size={14} />
            </button>
          )}
          <button 
            onClick={openFolder}
            className="p-1 hover:bg-[#333] rounded transition-colors text-[#858585] hover:text-[#d4d4d4]"
            title="Open Folder"
          >
            <FolderOpen size={14} />
          </button>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-[#333] rounded transition-colors text-[#858585] hover:text-[#d4d4d4]"
            title="Hide Sidebar"
          >
            <ChevronRight size={14} className="rotate-180" />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar relative z-20">
        {!rootPath ? (
          <div className="p-8 flex flex-col items-center justify-center h-full text-center space-y-6">
            <div className="opacity-10">
              <FolderOpen size={64} />
            </div>
            <button
              onClick={openFolder}
              className="px-4 py-2 bg-[#007acc] text-white text-[12px] font-medium rounded hover:brightness-110 transition-all active:scale-95"
            >
              Open Folder
            </button>
            <p className="text-[11px] text-[#666]">You have not yet opened a folder.</p>
          </div>
        ) : (
          <div className="py-2">
            <div className="px-5 py-1 mb-1 text-[11px] font-bold uppercase text-[#969696] tracking-widest truncate">
              {rootName}
            </div>
            {files.map((file) => renderItem(file, 0))}
          </div>
        )}
      </div>
    </div>
  );
}
