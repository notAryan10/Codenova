import { useState } from 'react';
import { Sparkles, Loader2, Check, AlertCircle, FileCode, ChevronRight } from 'lucide-react';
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
      // 1. Get all files for context
      const allFiles = await window.electron.listAllFiles(rootPath);
      
      // 2. Ask AI for a plan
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
    <div className="flex flex-col h-full bg-[var(--surface-container-low)] select-none">
      <div className="px-3 py-2 border-b border-[var(--outline-variant)] bg-[var(--surface-container)] z-40 relative">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Sparkles size={16} className="text-[var(--primary)]" />
            <div className="ui-label-sm uppercase tracking-wider opacity-70">Composer</div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-black/20 rounded transition-colors text-[var(--on-surface)] opacity-50 hover:opacity-100"
            title="Hide Sidebar"
          >
            <ChevronRight size={14} className="rotate-180" />
          </button>
        </div>
        
        <div className="relative focus-state p-1 rounded-sm bg-[var(--surface-container-high)]">
          <textarea
            className="w-full bg-transparent px-2 py-2 text-sm outline-none text-[var(--on-surface)] placeholder:opacity-40 min-h-[120px] resize-none"
            placeholder="Tell CodeNova what to build or refactor across the project..."
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            disabled={isPlanning}
          />
          <div className="flex justify-end p-1">
             <button
              onClick={handlePlan}
              disabled={isPlanning || !instruction.trim()}
              className="px-3 py-1 bg-[var(--primary)] text-black text-[11px] font-bold rounded-sm disabled:opacity-20 hover:brightness-110"
             >
               {isPlanning ? 'Planning...' : 'Generate Plan'}
             </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {isPlanning && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4 opacity-50">
            <Loader2 size={24} className="animate-spin text-[var(--primary)]" />
            <div className="ui-label-sm text-center">
              Analyzing project structure...<br/>Generating multi-file plan.
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-md flex items-start space-x-2 text-red-400">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">{error}</div>
          </div>
        )}

        {plan && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="ui-label-sm opacity-50 uppercase tracking-widest text-[9px]">
              Proposed Changes ({plan.length} files)
            </div>
            
            <div className="space-y-2">
              {plan.map((change, i) => (
                <div key={i} className="flex items-center space-x-2 px-2 py-1.5 bg-black/20 rounded border border-[var(--outline-variant)]">
                  <FileCode size={14} className="text-[var(--primary)] opacity-70" />
                  <span className="text-[11px] truncate flex-1 opacity-80">{change.path.split(/[/\\]/).pop()}</span>
                  <Check size={12} className="text-green-500 opacity-50" />
                </div>
              ))}
            </div>

            <button
              onClick={handleApply}
              className="w-full py-2 bg-green-600 hover:bg-green-500 text-white text-[12px] font-bold rounded-sm transition-colors shadow-lg"
            >
              Apply All Changes
            </button>
            <button
              onClick={() => setPlan(null)}
              className="w-full py-2 bg-transparent border border-[var(--outline-variant)] hover:bg-white/5 text-[11px] opacity-50 rounded-sm"
            >
              Discard Plan
            </button>
          </div>
        )}

        {!isPlanning && !plan && !error && (
          <div className="h-full flex flex-col items-center justify-center opacity-20 text-center px-4">
             <Sparkles size={32} className="mb-4" />
             <div className="ui-label-sm leading-relaxed">
               Use the Composer to perform architectural changes, refactorings, or add new features that span multiple files.
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
