import { Check, Calendar, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { formatDisplayDate, getLocalDateString } from '../../utils/dateUtils';

const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const todayStr = getLocalDateString();
  const isOverdue = Boolean(task.dueDate && !task.completed && task.dueDate < todayStr);

  return (
    <div className="flex flex-col gap-3 px-4 py-4 transition-colors duration-150 first:rounded-t-lg last:rounded-b-lg hover:bg-dm-hover/60 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-5">
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          aria-label={
            task.completed
              ? `Mark "${task.title}" incomplete`
              : `Mark "${task.title}" complete`
          }
          aria-pressed={task.completed}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-150 ${
            task.completed
              ? 'border-dm-accent bg-dm-accent text-dm-accent-ink'
              : 'border-dm-border bg-dm-bg hover:border-dm-accent-text'
          }`}
        >
          {task.completed ? <Check className="h-3 w-3 stroke-[2.5]" /> : null}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3
              className={`break-words text-[15px] font-medium leading-snug transition-colors duration-150 ${
                task.completed ? 'text-dm-muted line-through' : 'text-dm-text'
              }`}
            >
              {task.title}
            </h3>
            <Badge variant={task.priority}>{PRIORITY_LABELS[task.priority] || 'Medium'}</Badge>
          </div>

          {task.description ? (
            <p
              className={`mt-1.5 break-words text-sm leading-relaxed ${
                task.completed ? 'text-dm-muted/75' : 'text-dm-muted'
              }`}
            >
              {task.description}
            </p>
          ) : null}

          {task.dueDate ? (
            <div
              className={`mt-2 inline-flex items-center gap-1.5 text-[13px] ${
                isOverdue ? 'font-medium text-rose-500' : 'text-dm-muted'
              }`}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isOverdue ? 'Overdue · ' : 'Due '}
                {formatDisplayDate(task.dueDate)}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Always-accessible actions */}
      <div className="flex shrink-0 items-center justify-end gap-1 pl-8 sm:pl-0">
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="flex h-9 w-9 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text active:brightness-95"
          aria-label={`Edit "${task.title}"`}
          title="Edit task"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          className="flex h-9 w-9 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-rose-500/10 hover:text-rose-500 active:brightness-95"
          aria-label={`Delete "${task.title}"`}
          title="Delete task"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
