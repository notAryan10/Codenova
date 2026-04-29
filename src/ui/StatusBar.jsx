export default function StatusBar({ leftText, rightText }) {
  return (
    <div className="h-full px-3 flex items-center justify-between text-[10px] uppercase tracking-wider font-semibold text-[var(--on-surface-variant)] bg-[var(--surface-container-low)]">
      <div className="flex items-center space-y-2">
        <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse mr-2" />
        <span>{leftText}</span>
      </div>
      
      <div className="flex items-center space-x-4">
        <span className="opacity-50 hover:opacity-100 transition-opacity cursor-default">{rightText}</span>
        <div className="flex items-center space-x-2 text-[var(--primary)]">
          <span>LN 1, COL 1</span>
          <span>UTF-8</span>
        </div>
      </div>
    </div>
  );
}
