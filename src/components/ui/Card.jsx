export function Card({ children, className = '', interactive = false, hoverable = true }) {
  const hoverStyles = interactive
    ? 'cursor-pointer dm-card-hover'
    : hoverable
      ? 'dm-card-hover'
      : '';

  return (
    <div
      className={`min-w-0 rounded-lg border border-dm-border bg-dm-card ${hoverStyles} ${className}`}
    >
      {children}
    </div>
  );
}
