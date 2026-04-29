export default function StatusBar({ leftText = '', rightText = '' }) {
  return (
    <div
      className="h-full w-full flex items-center px-[var(--panel-padding)] justify-between ui-label-sm text-[var(--on-surface)] opacity-70"
    >
      <div className="truncate">{leftText}</div>
      <div className="truncate">{rightText}</div>
    </div>
  );
}

