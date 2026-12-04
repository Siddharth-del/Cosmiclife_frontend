import type { Product } from '@/types/api';
import { MARKET } from '@/utils/env';
import { formatMoney, currencyForMarket } from '@/utils/money';
import { unitPrice } from '@/utils/pricing';
import { cn } from '@/utils/cn';

interface Props {
  product: Product;
  size?: 'sm' | 'md' | 'lg';
  /** Show "You save ..." line (product page). */
  showSavings?: boolean;
  /** The "20% off" text next to the MRP. Cards already show it as a hang-tag, so they turn it off. */
  showPercent?: boolean;
  className?: string;
}

export function PriceDisplay({ product, size = 'md', showSavings = false, showPercent = true, className }: Props) {
  const cur = currencyForMarket(MARKET);
  const { price, mrp, discount, savings } = unitPrice(product, MARKET);
  return (
    <div className={className}>
      <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className={cn('tabular font-medium text-ink', size === 'lg' ? 'text-2xl' : size === 'md' ? 'text-base' : 'text-sm')}>
          {formatMoney(price, cur)}
        </span>
        {discount > 0 && (
          <>
            <span className={cn('tabular text-ink-mute line-through', size === 'lg' ? 'text-base' : 'text-sm')}>
              <span className="sr-only">Original price </span>
              {formatMoney(mrp, cur)}
            </span>
            {showPercent && <span className={cn('tabular font-medium text-copper', size === 'lg' ? 'text-base' : 'text-sm')}>{discount}% off</span>}
          </>
        )}
      </p>
      {showSavings && savings > 0 && <p className="tabular mt-1 text-sm text-positive">You save {formatMoney(savings, cur)}</p>}
    </div>
  );
}
