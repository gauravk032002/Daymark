import { Card } from './Card';

export function StatCard({ title, value, subtext, icon: Icon }) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-dm-muted">
            {title}
          </p>
          <p className="mt-2.5 text-3xl font-semibold tabular-nums tracking-tight text-dm-text">
            {value}
          </p>
          {subtext ? (
            <p className="mt-1.5 text-sm text-dm-muted">{subtext}</p>
          ) : null}
        </div>
        {Icon ? (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-dm-border bg-dm-bg text-dm-accent-text">
            <Icon className="h-4 w-4" />
          </div>
        ) : null}
      </div>
    </Card>
  );
}
