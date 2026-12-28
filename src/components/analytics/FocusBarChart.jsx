import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { BarChart2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDuration } from '../../utils/dateUtils';
import { EmptyState } from '../ui/EmptyState';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-md border border-dm-border bg-dm-card px-3.5 py-2.5 text-xs shadow-lg">
      <p className="text-sm font-semibold text-dm-text">{point.shortDate}</p>
      <p className="mt-1 font-medium tabular-nums text-dm-accent-text">
        {formatDuration(point.minutes)} ({point.minutes} min)
      </p>
      <p className="mt-0.5 tabular-nums text-dm-muted">
        {point.sessions} {point.sessions === 1 ? 'session' : 'sessions'}
      </p>
    </div>
  );
}

export function FocusBarChart({
  data,
  heightClass = 'h-64',
  emptyTitle = 'No focus activity yet',
  emptyDescription = 'Complete a Pomodoro focus session to see your daily focus minutes here.',
  emptyAction = null,
}) {
  const { settings } = useApp();
  const isDark = settings.theme === 'dark';

  const hasData = data.some((d) => d.minutes > 0);
  if (!hasData) {
    return (
      <EmptyState
        compact
        icon={BarChart2}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  const gridStroke = isDark ? '#262C27' : '#E2E3DC';
  const axisTickColor = isDark ? '#9CA49B' : '#5C6159';
  const barFill = isDark ? '#C3E88D' : '#5F8723';

  return (
    <div className={`w-full min-w-0 ${heightClass}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
          <XAxis
            dataKey="dayLabel"
            tick={{ fill: axisTickColor, fontSize: 12 }}
            axisLine={{ stroke: gridStroke }}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: axisTickColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            unit="m"
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: isDark ? 'rgba(195, 232, 141, 0.08)' : 'rgba(95, 135, 35, 0.08)' }}
          />
          <Bar
            dataKey="minutes"
            fill={barFill}
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
