import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatDisplayDate,
  formatDuration,
  formatTimeFromISO,
} from '../utils/dateUtils';
import { filterSessionsByRange, getSessionSummary } from '../utils/sessionUtils';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

const RANGE_TABS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: '7days', label: 'Last 7 Days' },
];

function groupSessionsByDate(sessions) {
  const groups = [];
  const byDate = new Map();

  sessions.forEach((session) => {
    if (!byDate.has(session.date)) {
      const group = { date: session.date, totalMinutes: 0, items: [] };
      byDate.set(session.date, group);
      groups.push(group);
    }
    const group = byDate.get(session.date);
    group.items.push(session);
    group.totalMinutes += Number(session.durationMinutes) || 0;
  });

  return groups;
}

export function HistoryPage() {
  const { sessions } = useApp();
  const [range, setRange] = useState('all');

  const summary = getSessionSummary(sessions);
  const filteredSessions = filterSessionsByRange(sessions, range);
  const groupedDays = groupSessionsByDate(filteredSessions);

  return (
    <div className="space-y-8">
      <PageHeader
        meta="Focus Log"
        title="Focus History"
        description="A chronological record of your completed Pomodoro focus sessions."
        action={
          <Link to="/timer" className="dm-btn-primary w-full sm:w-auto">
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Start Focus</span>
          </Link>
        }
      />

      {/* Compact Summary Metrics Strip */}
      <section aria-label="Focus summary" className="border-y border-dm-border py-5">
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-dm-border">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-dm-muted">Total Focus Time</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text sm:text-3xl">
              {formatDuration(summary.totalMinutes)}
            </p>
          </div>
          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Total Sessions</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text sm:text-3xl">
              {summary.totalSessions}
            </p>
          </div>
          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Today&apos;s Focus</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-accent-text sm:text-3xl">
              {formatDuration(summary.todayMinutes)}
            </p>
          </div>
          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Average Session</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text sm:text-3xl">
              {formatDuration(summary.averageMinutes)}
            </p>
          </div>
        </div>
      </section>

      {/* Date Range Filters */}
      {sessions.length > 0 ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-flex w-full rounded-lg border border-dm-border bg-dm-card p-1 sm:w-auto"
            role="group"
            aria-label="Filter focus history by date"
          >
            {RANGE_TABS.map((tab) => {
              const isActive = range === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setRange(tab.value)}
                  aria-pressed={isActive}
                  className={`flex-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 sm:flex-initial sm:px-3.5 ${
                    isActive
                      ? 'bg-dm-accent-soft text-dm-accent-text'
                      : 'text-dm-muted hover:text-dm-text'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <p className="text-sm text-dm-muted">
            Showing {filteredSessions.length} of {sessions.length}{' '}
            {sessions.length === 1 ? 'session' : 'sessions'}
          </p>
        </div>
      ) : null}

      {/* Grouped Chronological Timeline or Empty States */}
      {sessions.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No focus sessions recorded yet"
          description="Start a Pomodoro focus block to build a meaningful log of your deep work."
          action={
            <Link to="/timer" className="dm-btn-primary">
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Start Focus Session</span>
            </Link>
          }
        />
      ) : filteredSessions.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No sessions in this range"
          description="Try switching to All Time to view earlier completed focus sessions."
          action={
            <button
              type="button"
              onClick={() => setRange('all')}
              className="dm-btn-secondary"
            >
              <span>Show All Time</span>
            </button>
          }
        />
      ) : (
        <div className="space-y-8">
          {groupedDays.map((group) => (
            <section key={group.date} aria-label={`Sessions on ${formatDisplayDate(group.date)}`}>
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-dm-text">
                  {formatDisplayDate(group.date)}
                </h2>
                <span className="text-sm tabular-nums text-dm-muted">
                  {formatDuration(group.totalMinutes)} total
                </span>
              </div>

              <ol className="relative space-y-3 border-l border-dm-border pl-6">
                {group.items.map((session) => (
                  <li key={session.id} className="relative">
                    <span
                      className="absolute -left-[29px] top-5 h-2.5 w-2.5 rounded-full border-2 border-dm-bg bg-dm-accent"
                      aria-hidden="true"
                    />
                    <Card className="p-4 sm:p-5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <h3 className="truncate text-[15px] font-medium text-dm-text">
                            {session.label || 'Focus Session'}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[13px] text-dm-muted">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" />
                              {formatDisplayDate(session.date)}
                            </span>
                            {session.completedAt ? (
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5" />
                                {formatTimeFromISO(session.completedAt)}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <div className="shrink-0">
                          <Badge variant="success">
                            {formatDuration(session.durationMinutes)}
                          </Badge>
                        </div>
                      </div>
                    </Card>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
