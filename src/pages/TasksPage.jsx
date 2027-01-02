import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { filterTasks, PRIORITY_OPTIONS } from '../utils/taskUtils';
import { PageHeader } from '../components/layout/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TaskItem } from '../components/tasks/TaskItem';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

export function TasksPage() {
  const { tasks, addTask, updateTask, deleteTask, restoreTask, toggleTask } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [pendingUndo, setPendingUndo] = useState(null);

  const undoTimeoutRef = useRef(null);
  const undoTokenRef = useRef(0);

  useEffect(() => {
    return () => {
      if (undoTimeoutRef.current) {
        window.clearTimeout(undoTimeoutRef.current);
      }
    };
  }, []);

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;
  const highPriorityPendingCount = tasks.filter(
    (t) => !t.completed && t.priority === 'high'
  ).length;

  const filteredTasks = filterTasks(tasks, {
    search,
    status: statusFilter,
    priority: priorityFilter,
  });

  const hasActiveFilters =
    search.trim() !== '' || statusFilter !== 'all' || priorityFilter !== 'all';

  function handleOpenCreate() {
    setEditingTask(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(task) {
    setEditingTask(task);
    setIsFormOpen(true);
  }

  function handleFormSubmit(formData) {
    if (editingTask) {
      updateTask(editingTask.id, formData);
    } else {
      addTask(formData);
    }
    setIsFormOpen(false);
    setEditingTask(null);
  }

  function handleConfirmDelete() {
    if (!taskToDelete) return;

    const taskSnapshot = taskToDelete;
    const originalIndex = tasks.findIndex((t) => t.id === taskSnapshot.id);

    deleteTask(taskSnapshot.id);
    setTaskToDelete(null);

    if (undoTimeoutRef.current) {
      window.clearTimeout(undoTimeoutRef.current);
    }

    const token = undoTokenRef.current + 1;
    undoTokenRef.current = token;

    setPendingUndo({
      task: taskSnapshot,
      index: originalIndex === -1 ? 0 : originalIndex,
      token,
    });

    undoTimeoutRef.current = window.setTimeout(() => {
      undoTimeoutRef.current = null;
      setPendingUndo((current) => (current?.token === token ? null : current));
    }, 5000);
  }

  function handleUndoDelete() {
    if (!pendingUndo) return;
    const { task, index } = pendingUndo;

    if (undoTimeoutRef.current) {
      window.clearTimeout(undoTimeoutRef.current);
      undoTimeoutRef.current = null;
    }

    setPendingUndo(null);
    restoreTask(task, index);
  }

  function handleDismissUndo() {
    if (undoTimeoutRef.current) {
      window.clearTimeout(undoTimeoutRef.current);
      undoTimeoutRef.current = null;
    }
    setPendingUndo(null);
  }

  function handleClearFilters() {
    setSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
  }

  function getFilteredEmptyState() {
    if (search.trim() !== '') {
      return {
        icon: Search,
        title: `No tasks matching "${search.trim()}"`,
        description: 'Try a different keyword or reset your active filters.',
      };
    }
    if (statusFilter === 'pending' && pendingCount === 0 && totalCount > 0) {
      return {
        icon: CheckCircle2,
        title: 'All tasks completed',
        description: 'You have finished every task in your list. Great work.',
      };
    }
    if (statusFilter === 'completed' && completedCount === 0) {
      return {
        icon: CheckSquare,
        title: 'No completed tasks yet',
        description: 'Check off a task from your pending list to see it here.',
      };
    }
    return {
      icon: Search,
      title: 'No tasks match this filter',
      description: 'Adjust the status or priority filter to view your tasks.',
    };
  }

  return (
    <div className="space-y-7">
      <PageHeader
        meta="Workspace"
        title="My Tasks"
        description={
          totalCount === 0
            ? 'Organize your priorities, set due dates, and stay focused.'
            : `${pendingCount} pending · ${completedCount} completed`
        }
        action={
          <button
            type="button"
            onClick={handleOpenCreate}
            className="dm-btn-primary w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Add Task</span>
          </button>
        }
      />

      {/* Compact Horizontal Task Overview Strip */}
      <section
        aria-label="Task overview"
        className="border-y border-dm-border py-4 sm:py-5"
      >
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-dm-border">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-dm-muted">Total Tasks</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text">
              {totalCount}
            </p>
          </div>
          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Completed</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-accent-text">
              {completedCount}
            </p>
          </div>
          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">Pending</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text">
              {pendingCount}
            </p>
          </div>
          <div className="min-w-0 sm:pl-6">
            <p className="text-[13px] font-medium text-dm-muted">High Priority</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-dm-text">
              {highPriorityPendingCount}
            </p>
          </div>
        </div>
      </section>

      {/* Search & Filters Toolbar */}
      <div className="flex flex-col gap-3 rounded-lg border border-dm-border bg-dm-card p-3.5 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dm-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks by title..."
            aria-label="Search tasks by title"
            className="w-full rounded-md border border-dm-border bg-dm-bg py-2 pl-10 pr-9 text-sm text-dm-text placeholder:text-dm-muted/70 transition-colors duration-150 focus:border-dm-accent-text focus:outline-none"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-dm-muted hover:bg-dm-hover hover:text-dm-text"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        {/* Status & Priority Filters */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div
            className="inline-flex rounded-md border border-dm-border bg-dm-bg p-1"
            role="group"
            aria-label="Filter by status"
          >
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  aria-pressed={isActive}
                  className={`flex-1 rounded px-3 py-1.5 text-xs font-medium transition-colors duration-150 sm:flex-initial ${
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

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
            className="rounded-md border border-dm-border bg-dm-bg px-3 py-2 text-xs font-medium text-dm-text transition-colors duration-150 focus:border-dm-accent-text focus:outline-none"
          >
            <option value="all">All Priorities</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label} Priority
              </option>
            ))}
          </select>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-md border border-dm-border bg-dm-bg px-3 py-1.5 text-xs font-medium text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Task List or Empty States */}
      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks yet"
          description="Create your first task to start organizing your day and tracking your daily goals."
          action={
            <button type="button" onClick={handleOpenCreate} className="dm-btn-primary">
              <Plus className="h-4 w-4" />
              <span>Create First Task</span>
            </button>
          }
        />
      ) : filteredTasks.length === 0 ? (
        (() => {
          const empty = getFilteredEmptyState();
          return (
            <EmptyState
              icon={empty.icon}
              title={empty.title}
              description={empty.description}
              action={
                <button type="button" onClick={handleClearFilters} className="dm-btn-secondary">
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Filters</span>
                </button>
              }
            />
          );
        })()
      ) : (
        <div>
          <div className="divide-y divide-dm-border rounded-lg border border-dm-border bg-dm-card">
            {filteredTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onEdit={handleOpenEdit}
                onDelete={setTaskToDelete}
              />
            ))}
          </div>

          {hasActiveFilters ? (
            <div className="mt-3 flex items-center justify-between text-sm text-dm-muted">
              <span>
                Showing {filteredTasks.length} of {tasks.length} tasks
              </span>
              <button
                type="button"
                onClick={handleClearFilters}
                className="font-medium text-dm-accent-text hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : null}
        </div>
      )}

      {/* Create / Edit Modal */}
      <TaskFormModal
        isOpen={isFormOpen}
        initialTask={editingTask}
        onSubmit={handleFormSubmit}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTask(null);
        }}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete task?"
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? The task will be deleted. You can undo this action within 5 seconds after confirming.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />

      {/* Task Deleted Undo Toast */}
      {pendingUndo ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-4 right-4 z-40 flex items-center justify-between gap-4 rounded-lg border border-dm-border bg-dm-card px-4 py-3 shadow-lg sm:left-auto sm:right-6 sm:min-w-[300px]"
        >
          <span className="text-sm font-medium text-dm-text">Task deleted</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndoDelete}
              className="rounded-md px-2.5 py-1 text-sm font-semibold text-dm-accent-text transition-colors duration-150 hover:bg-dm-accent-soft"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={handleDismissUndo}
              className="flex h-8 w-8 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
