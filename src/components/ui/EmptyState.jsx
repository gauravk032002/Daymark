export function EmptyState({ icon: Icon, title, description, action, compact = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-lg border border-dashed border-dm-border bg-dm-bg/50 px-6 text-center ${
        compact ? 'py-8' : 'py-12'
      }`}
    >
      {Icon ? (
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-dm-border bg-dm-card text-dm-muted">
          <Icon className="h-4 w-4" />
        </div>
      ) : null}
      <h3 className="text-base font-medium text-dm-text">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-dm-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
