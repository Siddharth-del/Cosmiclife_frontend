import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import type { Product } from '@/types/api';
import { useCart } from '@/features/cart/useCart';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { formatMoney, currencyForMarket } from '@/utils/money';
import { MARKET } from '@/utils/env';
import { isSellableIn, maxQuantity, primaryImage, stockOf, unitPrice } from '@/utils/pricing';

export function CartItemRow({ item }: { item: Product }) {
  const step = useCart((s) => s.step);
  const remove = useCart((s) => s.remove);
  const busy = useCart((s) => s.busy.includes(item.productId));
  const qty = Number(item.quantity ?? 1);
  const img = primaryImage(item);
  const stock = stockOf(item);
  const sellable = isSellableIn(item, MARKET);
  const problem = !sellable ? 'Not available for international orders' : stock <= 0 ? 'Sold out' : qty > stock ? `Only ${stock} left. Reduce the quantity` : null;
  const line = unitPrice(item, MARKET).price * qty;

  return (
    <li className="flex gap-4 py-5 sm:gap-6">
      <Link to={`/product/${item.slug}`} className="h-28 w-[88px] shrink-0 overflow-hidden rounded-md bg-raised sm:h-36 sm:w-28">
        {img && <img src={img} alt="" loading="lazy" className="h-full w-full object-cover" />}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {(item.productTypeName || item.categoryName) && <p className="truncate text-sm text-ink-mute">{item.productTypeName ?? item.categoryName}</p>}
            <h3 className="line-clamp-2 text-base text-ink"><Link to={`/product/${item.slug}`} className="hover:underline underline-offset-4">{item.name}</Link></h3>
          </div>
          <p className="tabular hidden shrink-0 text-base font-medium text-ink sm:block">{formatMoney(line, currencyForMarket(MARKET))}</p>
        </div>
        <PriceDisplay product={item} size="sm" className="mt-1" />
        {problem && <p role="alert" className="mt-2 text-sm text-negative">{problem}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          <QuantityStepper
            size="sm"
            value={qty}
            max={Math.max(maxQuantity(item), qty)}
            disabled={busy}
            label={`Quantity of ${item.name}`}
            onChange={(n) => void step(item.productId, n > qty ? 'add' : 'delete')}
          />
          <p className="tabular text-base font-medium text-ink sm:hidden">{formatMoney(line, currencyForMarket(MARKET))}</p>
          <button type="button" onClick={() => void remove(item.productId)} disabled={busy} className="inline-flex items-center gap-1.5 rounded text-sm text-ink-soft transition-colors duration-150 hover:text-negative disabled:opacity-40">
            <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" /> Remove
          </button>
        </div>
      </div>
    </li>
  );
}

export const cartProblem = (item: Product): boolean => {
  const stock = stockOf(item);
  return !isSellableIn(item, MARKET) || stock <= 0 || Number(item.quantity ?? 1) > stock;
};
