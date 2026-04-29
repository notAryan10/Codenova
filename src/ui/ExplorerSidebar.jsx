import { useState } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  Folder, 
  File, 
  Plus, 
  FolderOpen,
  RefreshCw
} from 'lucide-react';

function indentPx(level) {
  return 8 + level * 12;
}
export default function ExplorerSidebar({
  activeFilePath = null,
  onSelectFile = () => {},
  onRootPathChange = () => {},
}) {
  const [rootPath, setRootPath] = useState(null);
  const [rootName, setRootName] = useState('');
  const [files, setFiles] = useState([]);
  const [expandedFolders, setExpandedFolders] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);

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

  const openFolder = async () => {
    if (!window?.electron?.openDirectory) return;
    const path = await window.electron.openDirectory();
    if (!path) return;
    setRootPath(path);
    setRootName(String(path).split(/[/\\]/).pop());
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

  const createNewFile = async () => {
    if (!rootPath || !window?.electron?.writeFile) return;
    const fileName = window.prompt('Enter new file name:');
    if (!fileName) return;

    const filePath = `${rootPath}/${fileName}`;
    try {
      await window.electron.writeFile(filePath, '');
      await refreshFiles();
      // Optionally open it immediately
      openFile(filePath, fileName);
    } catch (error) {
      alert(`Error creating file: ${error.message}`);
    }
  };

  const renderItem = (item, level = 0) => {
    const isExpanded = !!expandedFolders[item.path];
    const isActive = activeFilePath === item.path;

    return (
      <div key={item.path}>
        <div
          className={`flex items-center py-[4px] cursor-pointer transition-colors duration-100 group relative ${
            isActive ? 'bg-[var(--surface-container-high)]' : 'hover:bg-[var(--surface-container-high)]'
          }`}
          style={{ paddingLeft: indentPx(level) }}
          onClick={() => (item.isDirectory ? toggleFolder(item.path) : openFile(item.path, item.name))}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              item.isDirectory ? toggleFolder(item.path) : openFile(item.path, item.name);
            }
          }}
        >
          {isActive && (
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[var(--primary)]" />
          )}

          <div className="w-4 h-4 mr-1.5 flex items-center justify-center shrink-0 opacity-70">
            {item.isDirectory ? (
              isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
            ) : null}
          </div>

          <div className="mr-2 shrink-0">
            {item.isDirectory ? (
              <Folder size={16} className="text-[#dcb67a] opacity-80" />
            ) : (
              <File size={16} className="text-[#858585] opacity-80" />
            )}
          </div>

          <span className="truncate select-none text-[13px] text-[var(--on-surface)] opacity-80 group-hover:opacity-100">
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
    <div className="flex flex-col h-full bg-[var(--surface-container-low)] select-none">
      <div className="px-3 py-2 border-b border-[var(--outline-variant)] flex justify-between items-center bg-[var(--surface-container)]">
        <div className="ui-label-sm uppercase tracking-wider opacity-70">{'Explorer'}</div>
        <div className="flex items-center space-x-1">
          {rootPath && (
            <>
              <button 
                onClick={createNewFile}
                className="p-1 hover:bg-[var(--surface-container-high)] rounded-sm transition-colors text-[var(--on-surface)] opacity-70 hover:opacity-100"
                title="New File"
              >
                <Plus size={14} />
              </button>
              <button 
                onClick={() => refreshFiles()}
                className={`p-1 hover:bg-[var(--surface-container-high)] rounded-sm transition-colors text-[var(--on-surface)] opacity-70 hover:opacity-100 ${isRefreshing ? 'animate-spin' : ''}`}
                title="Refresh"
              >
                <RefreshCw size={14} />
              </button>
            </>
          )}
          <button 
            onClick={openFolder}
            className="p-1 hover:bg-[var(--surface-container-high)] rounded-sm transition-colors text-[var(--on-surface)] opacity-70 hover:opacity-100"
            title="Open Folder"
          >
            <FolderOpen size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {!rootPath ? (
          <div className="p-6 flex flex-col items-center justify-center h-full text-center space-y-4">
            <div className="opacity-20">
              <FolderOpen size={48} />
            </div>
            <button
              type="button"
              onClick={openFolder}
              className="px-4 py-2 bg-[var(--primary)] text-black text-[12px] font-bold rounded-sm hover:brightness-110 transition-all active:scale-95"
            >
              Open Project Folder
            </button>
            <p className="ui-label-sm opacity-40">No workspace open</p>
          </div>
        ) : (
          <div className="py-2">
            <div className="px-3 py-1 mb-2 text-[11px] font-bold uppercase opacity-40 tracking-widest truncate">
              {rootName}
            </div>
            {files.map((file) => renderItem(file, 0))}
          </div>
        )}
      </div>
    </div>
  );
}
