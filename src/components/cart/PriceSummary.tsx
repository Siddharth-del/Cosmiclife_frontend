import type { PriceBreakdown } from '@/types/api';
import { Skeleton } from '@/components/common/Feedback';
import { currencyForMarket, formatMoney } from '@/utils/money';
import { MARKET } from '@/utils/env';

const cur = currencyForMarket(MARKET);

function Row({ label, value, tone }: { label: string; value: string; tone?: 'positive' }) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-base">
      <dt className="text-ink-soft">{label}</dt>
      <dd className={`tabular ${tone === 'positive' ? 'text-positive' : 'text-ink'}`}>{value}</dd>
    </div>
  );
}

export function PriceSummary({ price, loading, error }: { price: PriceBreakdown | null; loading?: boolean; error?: string | null }) {
  if (error) return <p role="alert" className="text-sm text-negative">{error}</p>;
  if (!price)
    return loading ? (
      <div className="space-y-3" aria-busy="true">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-5 w-full" />)}
      </div>
    ) : null;

  return (
    <dl className={`space-y-3 transition-opacity duration-150 ${loading ? 'opacity-60' : ''}`} aria-busy={loading || undefined}>
      <Row label="Total MRP" value={formatMoney(price.mrpTotal, cur)} />
      {price.productSavings > 0 && <Row label="Discount on MRP" value={`− ${formatMoney(price.productSavings, cur)}`} tone="positive" />}
      {price.couponDiscount > 0 && <Row label={price.couponCode ? `Coupon ${price.couponCode}` : 'Coupon'} value={`− ${formatMoney(price.couponDiscount, cur)}`} tone="positive" />}
      <Row label="Shipping" value={price.shipping > 0 ? formatMoney(price.shipping, cur) : 'Free'} />
      <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
        <dt className="text-lg font-medium text-ink">Total</dt>
        <dd className="tabular text-xl font-medium text-ink">{formatMoney(price.total, cur)}</dd>
      </div>
    </dl>
  );
}
