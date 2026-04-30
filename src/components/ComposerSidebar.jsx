import { useState } from 'react';
import { Sparkles, Loader2, Check, AlertCircle, FileCode, ChevronRight, Box } from 'lucide-react';
import { composerPlan } from '../services/ollama';

export default function ComposerSidebar({ rootPath, onApplyChanges, onClose = () => {} }) {
  const [instruction, setInstruction] = useState('');
  const [isPlanning, setIsPlanning] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState(null);

  const handlePlan = async () => {
    if (!instruction.trim() || isPlanning || !rootPath) return;
    
    setIsPlanning(true);
    setError(null);
    setPlan(null);

    try {
      const allFiles = await window.electron.listAllFiles(rootPath);
      const proposedPlan = await composerPlan(instruction, allFiles, rootPath);
      setPlan(proposedPlan);
    } catch (err) {
      setError(err.message || 'Failed to generate plan');
    } finally {
      setIsPlanning(false);
    }
  };

  const handleApply = () => {
    if (!plan) return;
    onApplyChanges(plan);
    setPlan(null);
    setInstruction('');
  };

  return (
    <div className="flex flex-col h-full bg-[var(--surface)] select-none">
      <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface)] z-40 relative">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Box size={14} className="text-[var(--primary)]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-dim)]">Composer</span>
          </div>
          <div className="flex items-center space-x-2.5">
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-[var(--surface-raised)] rounded transition-colors text-[var(--text-dim)] hover:text-[var(--text-main)]"
              title="Hide Sidebar"
            >
              <ChevronRight size={16} className="rotate-180" />
            </button>
          </div>
        </div>
        
        <div className="relative group p-1 rounded-xl bg-[var(--background)] border border-[var(--border)] focus-within:border-[var(--primary)] focus-within:ring-1 focus-within:ring-[var(--primary-glow)] transition-all">
          <textarea
            className="w-full bg-transparent px-3 py-3 text-[13px] outline-none text-[var(--text-main)] placeholder:text-[var(--text-dim)] min-h-[140px] resize-none font-medium leading-relaxed"
            placeholder="Describe your architectural goal..."
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            disabled={isPlanning}
          />
          <div className="flex justify-end p-2 border-t border-[var(--border)] bg-[var(--surface-secondary)]/30">
             <button
              onClick={handlePlan}
              disabled={isPlanning || !instruction.trim()}
              className="px-4 py-1.5 bg-[var(--primary)] text-white text-[11px] font-bold rounded-lg disabled:opacity-20 hover:bg-[var(--primary-hover)] transition-all shadow-lg shadow-[var(--primary-glow)]"
             >
               {isPlanning ? 'Planning...' : 'Scan Project'}
             </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
        {isPlanning && (
          <div className="flex flex-col items-center justify-center py-12 space-y-6 opacity-50 animate-fade-in">
            <div className="relative">
               <Loader2 size={32} className="animate-spin text-[var(--primary)]" />
               <Sparkles size={14} className="absolute -top-1 -right-1 text-[var(--primary)] animate-pulse" />
            </div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-center">
              Analyzing Workspace
            </div>
          </div>
        )}

        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start space-x-3 text-rose-400 animate-fade-in">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <div className="text-[11px] font-medium leading-relaxed">{error}</div>
          </div>
        )}

        {plan && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--text-dim)]">Proposed Strategy</span>
               <span className="text-[10px] font-mono bg-[var(--surface-raised)] px-2 py-0.5 rounded border border-[var(--border)] text-[var(--primary)]">{plan.length} Files</span>
            </div>
            
            <div className="space-y-1.5">
              {plan.map((change, i) => (
                <div key={i} className="flex items-center space-x-3 px-3 py-2 bg-[var(--background)]/50 rounded-lg border border-[var(--border)] group hover:border-[var(--primary-glow)] transition-colors">
                  <FileCode size={14} className="text-[var(--primary)] opacity-60" />
                  <span className="text-[12px] font-medium truncate flex-1 text-[var(--text-main)]">{change.path.split(/[/\\]/).pop()}</span>
                  <Check size={12} className="text-emerald-400 opacity-50" />
                </div>
              ))}
            </div>

            <div className="pt-4 space-y-2">
               <button
                 onClick={handleApply}
                 className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[12px] font-bold rounded-xl transition-all shadow-lg shadow-emerald-900/20 active:scale-95"
               >
                 Execute All Changes
               </button>
               <button
                 onClick={() => setPlan(null)}
                 className="w-full py-2.5 bg-transparent border border-[var(--border)] hover:bg-[var(--surface-raised)] text-[11px] font-bold text-[var(--text-dim)] rounded-xl transition-all"
               >
                 Discard Plan
               </button>
            </div>
          </div>
        )}

        {!isPlanning && !plan && !error && (
          <div className="h-full flex flex-col items-center justify-center opacity-40 text-center px-6 space-y-6 animate-fade-in">
             <div className="w-16 h-16 rounded-[2rem] bg-[var(--surface-raised)] flex items-center justify-center border border-[var(--border)] shadow-xl">
                <Box size={32} className="text-[var(--primary)]" />
             </div>
             <div className="text-[12px] font-medium leading-relaxed">
               Describe project-wide changes. CodeNova will plan and execute multi-file refactors autonomously.
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
