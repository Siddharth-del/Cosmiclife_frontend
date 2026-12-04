import { cn } from '@/utils/cn';

/** Wordmark plus a small open-ring mark: the ring is a bottle neck seen from above, the dot is a drop. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-ink', className)}>
      <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M23 10.6A8.5 8.5 0 1 0 23 21.4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="23.2" cy="16" r="2.1" fill="#8f4a1d" />
      </svg>
      {!compact && <span className="text-lg font-medium leading-none tracking-[-0.01em]">CosmicLife</span>}
      {compact && <span className="sr-only">CosmicLife</span>}
    </span>
  );
}
