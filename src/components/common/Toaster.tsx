import { Link } from 'react-router-dom';
import { Check, Info, X, AlertCircle } from 'lucide-react';
import { useUi } from '@/store/ui';
import { cn } from '@/utils/cn';

export function Toaster() {
  const toasts = useUi((s) => s.toasts);
  const dismiss = useUi((s) => s.dismiss);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] flex flex-col items-center gap-2 p-4 sm:items-end sm:p-6"
    >
      {toasts.map((t) => {
        const Icon = t.kind === 'success' ? Check : t.kind === 'error' ? AlertCircle : Info;
        return (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full max-w-sm animate-rise items-start gap-3 rounded-lg border border-line bg-paper p-3 shadow-float"
          >
            <Icon size={18} strokeWidth={1.5} className={cn('mt-0.5 shrink-0', t.kind === 'error' ? 'text-negative' : t.kind === 'success' ? 'text-positive' : 'text-ink-mute')} aria-hidden="true" />
            <p className="flex-1 text-sm text-ink">{t.message}</p>
            {t.action && (
              <Link to={t.action.to} onClick={() => dismiss(t.id)} className="shrink-0 text-sm font-medium text-copper underline-offset-4 hover:underline">
                {t.action.label}
              </Link>
            )}
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="-m-1 shrink-0 rounded p-1 text-ink-mute hover:text-ink">
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
