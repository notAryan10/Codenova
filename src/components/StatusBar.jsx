export default function StatusBar({ leftText, rightText }) {
  return (
    <div className="h-full px-4 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-white/90 bg-gradient-to-r from-[var(--primary)] to-[#818cf8] select-none">
      <div className="flex items-center space-x-4 h-full">
        <div className="flex items-center hover:bg-black/10 px-2 h-full cursor-pointer transition-colors space-x-2">
          <span>{leftText}</span>
        </div>
      </div>
      
      <div className="flex items-center h-full">
        <div className="flex items-center h-full px-3 hover:bg-black/10 cursor-pointer transition-colors">
          <span>{rightText}</span>
        </div>
        <div className="flex items-center h-full px-3 hover:bg-black/10 cursor-pointer transition-colors border-l border-white/5">
          <span>UTF-8</span>
        </div>
        <div className="flex items-center h-full px-3 hover:bg-black/10 cursor-pointer transition-colors border-l border-white/5">
          <span className="opacity-80">Line 1, Col 1</span>
        </div>
        <div className="flex items-center h-full px-4 hover:bg-black/10 cursor-pointer transition-colors border-l border-white/5">
          <span>JS</span>
        </div>
      </div>
    </div>
  );
}
