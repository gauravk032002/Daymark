import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PRIORITY_OPTIONS, validateTaskInput } from '../../utils/taskUtils';

export function TaskFormModal({ isOpen, initialTask = null, onSubmit, onClose }) {
  const isEditing = Boolean(initialTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initialTask?.title || '');
    setDescription(initialTask?.description || '');
    setPriority(initialTask?.priority || 'medium');
    setDueDate(initialTask?.dueDate || '');
    setErrors({});
  }, [isOpen, initialTask]);

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validateTaskInput({ title, description, priority, dueDate });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-dm-border bg-dm-card p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-dm-border pb-4">
          <div>
            <h2 id="task-modal-title" className="text-lg font-semibold text-dm-text">
              {isEditing ? 'Edit Task' : 'New Task'}
            </h2>
            <p className="mt-0.5 text-xs text-dm-muted">
              {isEditing
                ? 'Update task details, priority, or due date.'
                : 'Add a clear, actionable task to your queue.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-md text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="task-title" className="mb-1.5 block text-sm font-medium text-dm-text">
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., Prepare sprint review notes"
              autoFocus
              maxLength={120}
              className="w-full rounded-md border border-dm-border bg-dm-bg px-3.5 py-2.5 text-[15px] text-dm-text placeholder:text-dm-muted/70 transition-colors duration-150 focus:border-dm-accent-text focus:outline-none"
            />
            {errors.title ? (
              <p className="mt-1.5 text-xs text-rose-500" role="alert">
                {errors.title}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="mb-1.5 block text-sm font-medium text-dm-text"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              placeholder="Optional context or next steps..."
              maxLength={500}
              className="w-full resize-none rounded-md border border-dm-border bg-dm-bg px-3.5 py-2.5 text-sm text-dm-text placeholder:text-dm-muted/70 transition-colors duration-150 focus:border-dm-accent-text focus:outline-none"
            />
            {errors.description ? (
              <p className="mt-1.5 text-xs text-rose-500" role="alert">
                {errors.description}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-sm font-medium text-dm-text">Priority</span>
              <div
                className="grid grid-cols-3 gap-1 rounded-md border border-dm-border bg-dm-bg p-1"
                role="group"
                aria-label="Task priority"
              >
                {PRIORITY_OPTIONS.map((opt) => {
                  const isActive = priority === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPriority(opt.value)}
                      aria-pressed={isActive}
                      className={`rounded py-1.5 text-xs font-medium transition-colors duration-150 ${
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
            </div>

            <div>
              <label
                htmlFor="task-due-date"
                className="mb-1.5 block text-sm font-medium text-dm-text"
              >
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-md border border-dm-border bg-dm-bg px-3 py-2 text-sm text-dm-text transition-colors duration-150 focus:border-dm-accent-text focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-dm-border pt-4 sm:flex-row sm:justify-end sm:gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="dm-btn-secondary w-full sm:w-auto"
            >
              Cancel
            </button>
            <button type="submit" className="dm-btn-primary w-full sm:w-auto">
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
