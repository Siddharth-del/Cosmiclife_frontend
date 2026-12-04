import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

/**
 * The CosmicLife signature: a small paper hang-tag with a punched hole.
 * Used only for discounts and stock states, nowhere else.
 */
export function HangTag({ children, tone = 'default', className }: { children: ReactNode; tone?: 'default' | 'accent' | 'muted'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-md border pl-1.5 pr-2 text-xs font-medium leading-none',
        tone === 'accent' && 'border-copper/30 bg-copper-tint text-copper',
        tone === 'muted' && 'border-line bg-raised text-ink-soft',
        tone === 'default' && 'border-line bg-paper text-ink',
        className,
      )}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full border border-current opacity-60" />
      {children}
    </span>
  );
}
