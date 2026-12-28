import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart2, ListTodo, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDuration } from '../utils/dateUtils';
import {
  getDailyFocusSeries,
  getProductivitySummary,
  getTaskStats,
} from '../utils/analyticsUtils';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { FocusBarChart } from '../components/analytics/FocusBarChart';

const RANGE_OPTIONS = [
  { value: 7, label: 'Last 7 Days' },
  { value: 14, label: 'Last 14 Days' },
  { value: 30, label: 'Last 30 Days' },
];

export function AnalyticsPage() {
  const { tasks, sessions } = useApp();
  const [daysRange, setDaysRange] = useState(7);

  const focusSeries = getDailyFocusSeries(sessions, daysRange);
  const summary = getProductivitySummary(sessions, daysRange);
  const taskStats = getTaskStats(tasks);

  return (
    <div className="space-y-8">
      <PageHeader
        meta="Insights"
        title="Productivity Analytics"
        description="Understand your focus trends, session rhythm, and task completion across time."
        action={
          <div
            className="inline-flex w-full rounded-lg border border-dm-border bg-dm-card p-1 sm:w-auto"
            role="group"
            aria-label="Analytics date range"
          >
            {RANGE_OPTIONS.map((opt) => {
              const isActive = daysRange === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDaysRange(opt.value)}
                  aria-pressed={isActive}
                  className={`flex-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 sm:flex-initial sm:px-3.5 ${
                    isActive
                      ? 'bg-dm-accent-soft text-dm-accent-text'
                      : 'text-dm-muted hover:text-dm-text'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        }
      />

      {/* Compact Productivity Summary Strip */}
      <section aria-label="Productivity summary" className="border-y border-dm-border py-5">
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-dm-border">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-dm-muted">Total Focus Time</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-accent-text sm:text-3xl">
              {formatDuration(summary.totalMinutes)}
            </p>
            <p className="mt-1 text-[13px] text-dm-muted">Last {daysRange} days</p>
          </div>

          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Total Sessions</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text sm:text-3xl">
              {summary.totalSessions}
            </p>
            <p className="mt-1 text-[13px] text-dm-muted">Completed blocks</p>
          </div>

          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Average Session</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text sm:text-3xl">
              {formatDuration(summary.averageMinutes)}
            </p>
            <p className="mt-1 text-[13px] text-dm-muted">Per session</p>
          </div>

          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Most Productive Day</p>
            <p className="mt-1 truncate text-2xl font-semibold tabular-nums text-dm-text sm:text-3xl">
              {summary.mostProductiveDay ? summary.mostProductiveDay.shortDate : '—'}
            </p>
            <p className="mt-1 text-[13px] text-dm-muted">
              {summary.mostProductiveDay
                ? `${formatDuration(summary.mostProductiveDay.minutes)} · ${summary.mostProductiveDay.sessions} ${summary.mostProductiveDay.sessions === 1 ? 'session' : 'sessions'}`
                : 'No sessions in range'}
            </p>
          </div>
        </div>
      </section>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Focus Time Chart */}
        <Card className="p-6 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-dm-text">
                {daysRange === 7 ? 'Weekly Focus Time' : `Focus Time (${daysRange} Days)`}
              </h2>
              <p className="mt-0.5 text-sm text-dm-muted">
                Daily completed focus minutes
              </p>
            </div>
            <BarChart2 className="h-4 w-4 shrink-0 text-dm-accent-text" />
          </div>

          <FocusBarChart
            data={focusSeries}
            heightClass="h-64 sm:h-72"
            emptyTitle="No focus data for this period"
            emptyDescription="Complete a Pomodoro focus session to populate your daily focus chart."
            emptyAction={
              <Link to="/timer" className="dm-btn-primary">
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Start Focus Session</span>
              </Link>
            }
          />
        </Card>

        {/* Task Statistics */}
        <Card className="p-6 lg:col-span-5">
          <div className="mb-5 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-dm-text">Task Statistics</h2>
              <p className="mt-0.5 text-sm text-dm-muted">
                Completion rate and priority breakdown
              </p>
            </div>
            <ListTodo className="h-4 w-4 shrink-0 text-dm-accent-text" />
          </div>

          {taskStats.total === 0 ? (
            <EmptyState
              compact
              icon={ListTodo}
              title="No tasks created yet"
              description="Add tasks to track completion rates and priority distribution."
              action={
                <Link to="/tasks" className="dm-btn-secondary">
                  <span>Go to Tasks</span>
                </Link>
              }
            />
          ) : (
            <div className="space-y-6">
              {/* Completion Rate */}
              <div className="rounded-lg border border-dm-border bg-dm-bg p-4">
                <div className="mb-2.5 flex items-baseline justify-between">
                  <span className="text-sm font-medium text-dm-text">Completion Rate</span>
                  <span className="text-2xl font-semibold tabular-nums text-dm-accent-text">
                    {taskStats.completionRate}%
                  </span>
                </div>
                <ProgressBar value={taskStats.completed} max={taskStats.total} />

                <div className="mt-4 grid grid-cols-3 divide-x divide-dm-border border-t border-dm-border pt-3 text-center">
                  <div>
                    <p className="text-xs text-dm-muted">Total</p>
                    <p className="mt-0.5 text-base font-semibold tabular-nums text-dm-text">
                      {taskStats.total}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-dm-muted">Completed</p>
                    <p className="mt-0.5 text-base font-semibold tabular-nums text-dm-accent-text">
                      {taskStats.completed}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-dm-muted">Pending</p>
                    <p className="mt-0.5 text-base font-semibold tabular-nums text-dm-text">
                      {taskStats.pending}
                    </p>
                  </div>
                </div>
              </div>

              {/* Priority Breakdown */}
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-dm-muted">
                  By Priority
                </p>
                {taskStats.byPriority.map((item) => (
                  <div key={item.priority}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <Badge variant={item.priority}>{item.label}</Badge>
                      <span className="tabular-nums text-dm-muted">
                        {item.completed} / {item.total} completed
                      </span>
                    </div>
                    <ProgressBar
                      value={item.completed}
                      max={item.total > 0 ? item.total : 1}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
