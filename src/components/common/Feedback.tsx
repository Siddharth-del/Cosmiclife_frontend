import type { ReactNode } from 'react';
import { AlertCircle, Loader2, type LucideIcon } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

export function Spinner({ label = 'Loading', className }: { label?: string; className?: string }) {
  return (
    <span role="status" className={cn('inline-flex items-center gap-2 text-ink-soft', className)}>
      <Loader2 size={18} strokeWidth={1.5} className="animate-spin" aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </span>
  );
}

export function PageSpinner() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner label="Loading" />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-skeleton rounded-md bg-sunken', className)} />;
}

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  text?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center', className)}>
      {Icon && <Icon size={28} strokeWidth={1.25} className="mb-4 text-ink-mute" aria-hidden="true" />}
      <h2 className="text-xl font-medium text-ink">{title}</h2>
      {text && <p className="mt-2 text-base text-ink-soft">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  className,
}: {
  title?: string;
  message?: string | null;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div role="alert" className={cn('mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center', className)}>
      <AlertCircle size={28} strokeWidth={1.25} className="mb-4 text-negative" aria-hidden="true" />
      <h2 className="text-xl font-medium text-ink">{title}</h2>
      {message && <p className="mt-2 text-base text-ink-soft">{message}</p>}
      {onRetry && (
        <Button variant="secondary" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

/** Inline message block for forms and panels. */
export function Notice({ tone = 'info', children, className }: { tone?: 'info' | 'error' | 'success'; children: ReactNode; className?: string }) {
  const tones = {
    info: 'border-line bg-raised text-ink-soft',
    error: 'border-negative/30 bg-negative/5 text-negative',
    success: 'border-positive/30 bg-positive/5 text-positive',
  } as const;
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('rounded-md border px-3 py-2.5 text-sm', tones[tone], className)}>
      {children}
    </div>
  );
}
