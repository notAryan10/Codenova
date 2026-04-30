import { useState, useEffect } from 'react';
import { GitBranch, GitCommit, GitPullRequest, RotateCcw, Plus, Check } from 'lucide-react';

export default function GitSidebar({ rootPath, onClose = () => {} }) {
  const [changedFiles, setChangedFiles] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [commitMessage, setCommitMessage] = useState('');

  const refreshStatus = async () => {
    if (!rootPath) return;
    setIsRefreshing(true);
    // Mocking git status for now since we don't have a real git helper yet
    // In a real app, we'd use isomorphic-git or call git via electron
    setTimeout(() => {
      setChangedFiles([
        { name: 'App.jsx', status: 'M', path: 'src/App.jsx' },
        { name: 'index.css', status: 'M', path: 'src/index.css' },
        { name: 'NewComponent.jsx', status: 'U', path: 'src/components/NewComponent.jsx' },
      ]);
      setIsRefreshing(false);
    }, 600);
  };

  useEffect(() => {
    refreshStatus();
  }, [rootPath]);

  return (
    <div className="flex flex-col h-full bg-[var(--surface)] select-none">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <GitBranch size={14} className="text-[var(--primary)]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-dim)]">Source Control</span>
          </div>
          <div className="flex items-center space-x-2.5">
             <button 
               onClick={refreshStatus}
               className={`p-1.5 hover:bg-[var(--surface-raised)] rounded transition-colors text-[var(--text-dim)] ${isRefreshing ? 'animate-spin' : ''}`}
               title="Refresh"
             >
               <RotateCcw size={14} />
             </button>
             <button 
               className="p-1.5 hover:bg-[var(--surface-raised)] rounded transition-colors text-[var(--text-dim)]"
               title="Commit All"
             >
               <Check size={16} />
             </button>
          </div>
        </div>

        <div className="space-y-2">
           <textarea
             className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2 text-[12px] outline-none text-[var(--text-main)] placeholder:text-[var(--text-dim)] resize-none min-h-[70px] focus:border-[var(--primary)] transition-all shadow-inner font-medium"
             placeholder="Message (Cmd+Enter to commit)"
             value={commitMessage}
             onChange={(e) => setCommitMessage(e.target.value)}
           />
           <button className="w-full py-2 bg-[var(--primary)] text-white text-[11px] font-bold rounded-lg hover:bg-[var(--primary-hover)] transition-all shadow-lg shadow-[var(--primary-glow)] active:scale-[0.98]">
             Commit to main
           </button>
        </div>
      </div>

      {/* Changes List */}
      <div className="flex-1 overflow-y-auto no-scrollbar py-2">
        <div className="px-5 py-2 flex items-center justify-between mb-1 group">
           <span className="text-[9px] font-black uppercase text-[var(--text-dim)] tracking-[0.2em]">Changes</span>
           <span className="text-[10px] font-mono bg-[var(--surface-raised)] px-1.5 py-0.5 rounded border border-[var(--border)] text-[var(--text-dim)]">{changedFiles.length}</span>
        </div>

        {changedFiles.length === 0 ? (
          <div className="p-12 text-center opacity-30 flex flex-col items-center justify-center space-y-4">
             <GitPullRequest size={32} />
             <div className="text-[11px] font-medium max-w-[120px]">No pending changes detected.</div>
          </div>
        ) : (
          <div className="space-y-0.5 px-2">
            {changedFiles.map((file, i) => (
              <div 
                key={file.path} 
                className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-[var(--surface-raised)] cursor-pointer group transition-all border border-transparent hover:border-[var(--border)] opacity-0 animate-fade-in"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${file.status === 'M' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                <span className="text-[13px] font-medium truncate flex-1 text-[var(--text-main)]">{file.name}</span>
                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button className="p-1 hover:bg-[var(--surface-secondary)] rounded transition-colors text-[var(--text-dim)]">
                      <Plus size={14} />
                   </button>
                   <button className="p-1 hover:bg-[var(--surface-secondary)] rounded transition-colors text-[var(--text-dim)]">
                      <RotateCcw size={12} />
                   </button>
                </div>
                <span className={`text-[10px] font-bold font-mono px-1 ${file.status === 'M' ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {file.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
