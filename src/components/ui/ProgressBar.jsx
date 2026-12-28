export function ProgressBar({ value = 0, max = 100, colorClass = 'bg-dm-accent' }) {
  const percentage = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-dm-bg ring-1 ring-inset ring-dm-border"
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
