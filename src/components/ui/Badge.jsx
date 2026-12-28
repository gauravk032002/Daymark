const VARIANT_CLASSES = {
  low: 'border border-dm-border bg-dm-bg text-dm-muted',
  medium: 'border border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  high: 'border border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  success: 'border border-dm-accent/30 bg-dm-accent-soft text-dm-accent-text',
  neutral: 'border border-dm-border bg-dm-bg text-dm-text',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  const styles = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral;
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${styles} ${className}`}
    >
      {children}
    </span>
  );
}
