import { Minus, Plus } from 'lucide-react';
import { cn } from '@/utils/cn';

interface Props {
  value: number;
  min?: number;
  max: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  label?: string;
}

export function QuantityStepper({ value, min = 1, max, onChange, disabled, size = 'md', label = 'Quantity' }: Props) {
  const btn = cn(
    'flex items-center justify-center text-ink transition-colors duration-150 ease-cosmic hover:bg-raised disabled:pointer-events-none disabled:opacity-35',
    size === 'sm' ? 'h-8 w-8' : 'h-10 w-10',
  );
  return (
    <div role="group" aria-label={label} className="inline-flex items-center overflow-hidden rounded-md border border-edge">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={disabled || value <= min} aria-label={`Decrease ${label.toLowerCase()}`}>
        <Minus size={16} strokeWidth={1.5} />
      </button>
      <span className={cn('tabular min-w-8 text-center text-base', size === 'sm' && 'text-sm')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label={`Increase ${label.toLowerCase()}`}>
        <Plus size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}
