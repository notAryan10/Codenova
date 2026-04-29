export default function StatusBar({ leftText, rightText }) {
  return (
    <div className="h-full px-3 flex items-center justify-between text-[11px] text-white bg-[#007acc] select-none">
      <div className="flex items-center space-x-3">
        <div className="flex items-center hover:bg-white/10 px-1.5 h-full cursor-pointer transition-colors">
          <span className="font-medium">{leftText}</span>
        </div>
      </div>
      
      <div className="flex items-center h-full">
        <div className="flex items-center h-full px-3 hover:bg-white/10 cursor-pointer transition-colors">
          <span>{rightText}</span>
        </div>
        <div className="flex items-center h-full px-3 hover:bg-white/10 cursor-pointer transition-colors border-l border-white/10">
          <span>UTF-8</span>
        </div>
        <div className="flex items-center h-full px-3 hover:bg-white/10 cursor-pointer transition-colors border-l border-white/10">
          <span>JavaScript</span>
        </div>
      </div>
    </div>
  );
}
