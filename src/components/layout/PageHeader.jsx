import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function PageHeader({ title, description, action, meta, showBack = true }) {
  const navigate = useNavigate();

  function handleBack() {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  }

  return (
    <div className="mb-7 border-b border-dm-border pb-5 sm:mb-8 sm:pb-6">
      {showBack ? (
        <div className="mb-3">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2 py-1 -ml-2 text-sm font-medium text-dm-muted transition-colors duration-150 hover:bg-dm-hover hover:text-dm-text"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {meta ? (
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-dm-accent-text sm:text-sm">
              {meta}
            </p>
          ) : null}
          <h1 className="text-2xl font-semibold tracking-tight text-dm-text sm:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-1.5 max-w-2xl text-sm text-dm-muted sm:text-base">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}
