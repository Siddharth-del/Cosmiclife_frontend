import { Link } from 'react-router-dom';
import { PackageOpen } from 'lucide-react';
import { listOrders } from '@/services/api/orders.api';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useCatalogStore } from '@/features/products/useCatalog';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState, ErrorState, PageSpinner } from '@/components/common/Feedback';
import { HangTag } from '@/components/common/HangTag';
import { ORDER_STATUS_LABEL, ORDER_STATUS_TONE } from '@/features/orders/status';
import { formatDate, plural } from '@/utils/format';
import { formatMoney } from '@/utils/money';
import { primaryImage } from '@/utils/pricing';
import { useEffect } from 'react';

export default function OrdersPage() {
  useDocumentTitle('Orders');
  const { data, error, loading, reload } = useAsync(listOrders, []);
  const products = useCatalogStore((s) => s.products);
  const load = useCatalogStore((s) => s.load);
  useEffect(() => { void load(); }, [load]);

  if (loading && !data) return <PageSpinner />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data?.length) return <EmptyState icon={PackageOpen} title="No orders yet" text="When you place an order it will show up here." action={<ButtonLink to="/shop">Browse products</ButtonLink>} />;

  const byId = new Map(products.map((p) => [p.productId, p]));
  const orders = [...data].sort((a, b) => b.orderId - a.orderId);

  return (
    <section aria-labelledby="orders">
      <h2 id="orders" className="mb-5 text-xl font-medium">Orders</h2>
      <ul className="space-y-4">
        {orders.map((o) => (
          <li key={o.orderId}>
            <Link to={`/account/orders/${o.orderId}`} className="block rounded-lg border border-line p-5 transition-colors duration-150 hover:border-edge">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-base font-medium">{o.orderNumber}</p>
                <HangTag tone={ORDER_STATUS_TONE[o.status] === 'positive' ? 'accent' : ORDER_STATUS_TONE[o.status] === 'negative' ? 'muted' : 'default'}>{ORDER_STATUS_LABEL[o.status]}</HangTag>
              </div>
              <p className="mt-1 text-sm text-ink-mute">{formatDate(o.createdAt)} · {plural(o.orderItems.length, 'item')}</p>
              <div className="mt-4 flex items-center justify-between gap-4">
                <div className="flex -space-x-2">
                  {o.orderItems.slice(0, 4).map((i) => {
                    const img = byId.get(i.productId) ? primaryImage(byId.get(i.productId)!) : null;
                    return <span key={i.orderItemId} className="h-12 w-10 overflow-hidden rounded border-2 border-paper bg-raised">{img && <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />}</span>;
                  })}
                </div>
                <p className="tabular text-base font-medium">{formatMoney(o.total, o.currency)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
