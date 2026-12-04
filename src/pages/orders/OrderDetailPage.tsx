import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Download } from 'lucide-react';
import { useForm } from 'react-hook-form';
import type { RequestType } from '@/types/api';
import { getAddress } from '@/services/api/address.api';
import { createReturnRequest, downloadInvoice, getOrder, listReturnRequests } from '@/services/api/orders.api';
import { toApiError } from '@/services/api/client';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useCatalogStore } from '@/features/products/useCatalog';
import { AddressLines } from '@/components/checkout/AddressCard';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Button } from '@/components/common/Button';
import { Drawer } from '@/components/common/Drawer';
import { Field } from '@/components/common/Field';
import { ErrorState, Notice, PageSpinner } from '@/components/common/Feedback';
import { HangTag } from '@/components/common/HangTag';
import { ORDER_STATUS_LABEL, ORDER_STEPS, PAYMENT_LABEL, RETURN_STATUS_LABEL } from '@/features/orders/status';
import { toast } from '@/store/ui';
import { formatDate, humanize } from '@/utils/format';
import { formatMoney } from '@/utils/money';
import { primaryImage } from '@/utils/pricing';
import { useEffect } from 'react';

export default function OrderDetailPage() {
  const { orderId = '' } = useParams();
  const id = Number(orderId);
  const { data: order, error, loading, reload } = useAsync(() => getOrder(id), [id]);
  const addr = useAsync(() => getAddress(order!.addressId!), [order?.addressId], !!order?.addressId);
  const returns = useAsync(listReturnRequests, []);
  const products = useCatalogStore((s) => s.products);
  const loadCatalog = useCatalogStore((s) => s.load);
  useEffect(() => { void loadCatalog(); }, [loadCatalog]);
  const [downloading, setDownloading] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  useDocumentTitle(order ? `Order ${order.orderNumber}` : 'Order');

  if (loading && !order) return <PageSpinner />;
  if (error || !order) return <ErrorState title="We couldn't load this order" message={error} onRetry={reload} />;

  const cur = order.currency;
  const existing = returns.data?.find((r) => r.orderId === order.orderId || r.orderNumber === order.orderNumber);
  const canRequest = order.status === 'DELIVERED' && !existing && !returns.loading;
  const stepIndex = ORDER_STEPS.indexOf(order.status);
  const showTimeline = stepIndex >= 0;
  const byId = new Map(products.map((p) => [p.productId, p]));

  const invoice = async () => {
    setDownloading(true);
    try {
      const blob = await downloadInvoice(order.orderId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${order.orderNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(toApiError(e).message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Orders', to: '/account/orders' }, { label: order.orderNumber }]} />
      <div className="mb-6 mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-medium">Order {order.orderNumber}</h2>
          <p className="mt-1 text-sm text-ink-mute">Placed {formatDate(order.createdAt, true)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {order.paidAt && <Button variant="secondary" size="sm" onClick={invoice} loading={downloading}><Download size={16} strokeWidth={1.5} aria-hidden="true" /> Invoice</Button>}
          {canRequest && <Button variant="secondary" size="sm" onClick={() => setReturnOpen(true)}>Return or replace</Button>}
        </div>
      </div>

      {order.status === 'PENDING_PAYMENT' && <Notice className="mb-6">This order is waiting for payment. <Link to={`/orders/${order.orderId}/result`} className="link text-ink">See status</Link></Notice>}
      {(order.status === 'CANCELLED' || order.status === 'REFUNDED') && <Notice tone="error" className="mb-6">{ORDER_STATUS_LABEL[order.status]}</Notice>}

      {showTimeline && (
        <ol className="mb-8 grid grid-cols-4 gap-2" aria-label="Order progress">
          {ORDER_STEPS.map((s, i) => (
            <li key={s} aria-current={i === stepIndex ? 'step' : undefined}>
              <div className={`h-1 rounded-full ${i <= stepIndex ? 'bg-ink' : 'bg-sunken'}`} />
              <p className={`mt-2 flex items-center gap-1 text-sm ${i <= stepIndex ? 'text-ink' : 'text-ink-mute'}`}>
                {i < stepIndex && <Check size={14} strokeWidth={1.75} aria-hidden="true" />}{ORDER_STATUS_LABEL[s]}
              </p>
            </li>
          ))}
        </ol>
      )}

      {existing && (
        <div className="mb-6 rounded-lg border border-line p-4">
          <p className="flex flex-wrap items-center gap-2 text-base">{humanize(existing.requestType)} request <HangTag tone="accent">{RETURN_STATUS_LABEL[existing.status] ?? humanize(existing.status)}</HangTag></p>
          <p className="mt-1 text-sm text-ink-mute">See details under <Link to="/account/returns" className="link">Returns</Link>.</p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <section aria-label="Items">
          <ul className="divide-y divide-line border-y border-line">
            {order.orderItems.map((i) => {
              const p = byId.get(i.productId);
              const img = p ? primaryImage(p) : null;
              return (
                <li key={i.orderItemId} className="flex gap-4 py-4">
                  <span className="h-20 w-16 shrink-0 overflow-hidden rounded-md bg-raised">{img && <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base text-ink">{p ? <Link to={`/product/${p.slug}`} className="hover:underline underline-offset-4">{i.productName}</Link> : i.productName}</p>
                    <p className="tabular mt-1 text-sm text-ink-mute">{formatMoney(i.unitPrice, cur)} × {i.quantity}</p>
                  </div>
                  <p className="tabular text-base">{formatMoney(i.lineTotal, cur)}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="space-y-6">
          <section aria-labelledby="pay">
            <h3 id="pay" className="mb-3 text-base font-medium">Payment</h3>
            <dl className="space-y-2 text-base">
              <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd className="tabular">{formatMoney(order.subtotal, cur)}</dd></div>
              {Number(order.discount) > 0 && <div className="flex justify-between"><dt className="text-ink-soft">Discount{order.couponCode ? ` (${order.couponCode})` : ''}</dt><dd className="tabular text-positive">− {formatMoney(order.discount, cur)}</dd></div>}
              <div className="flex justify-between"><dt className="text-ink-soft">Shipping</dt><dd className="tabular">{Number(order.shipping) > 0 ? formatMoney(order.shipping, cur) : 'Free'}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-medium"><dt>Total</dt><dd className="tabular">{formatMoney(order.total, cur)}</dd></div>
            </dl>
            <p className="mt-3 text-sm text-ink-mute">{PAYMENT_LABEL[order.paymentMethod]}{order.paymentStatus ? ` · ${humanize(order.paymentStatus)}` : ''}</p>
          </section>
          {order.addressId && (
            <section aria-labelledby="ship">
              <h3 id="ship" className="mb-3 text-base font-medium">Delivery address</h3>
              {addr.data ? <AddressLines a={addr.data} /> : addr.loading ? <p className="text-sm text-ink-mute">Loading</p> : <p className="text-sm text-ink-mute">Address unavailable</p>}
            </section>
          )}
        </aside>
      </div>

      <ReturnDrawer open={returnOpen} onClose={() => setReturnOpen(false)} orderId={order.orderId} onDone={() => { setReturnOpen(false); returns.reload(); toast.success('Request sent'); }} />
    </div>
  );
}

function ReturnDrawer({ open, onClose, orderId, onDone }: { open: boolean; onClose: () => void; orderId: number; onDone: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ requestType: RequestType; description: string }>({ defaultValues: { requestType: 'RETURN', description: '' } });
  const [error, setError] = useState<string | null>(null);
  const submit = handleSubmit(async (v) => {
    setError(null);
    try {
      await createReturnRequest({ orderId, requestType: v.requestType, description: v.description.trim() });
      onDone();
    } catch (e) {
      setError(toApiError(e).message);
    }
  });
  return (
    <Drawer open={open} onClose={onClose} title="Return or replace" side="right">
      <form onSubmit={submit} noValidate className="space-y-5 p-4">
        {error && <Notice tone="error">{error}</Notice>}
        <Field label="What would you like?">
          <select className="input" {...register('requestType')}>
            <option value="RETURN">Return for a refund</option>
            <option value="REPLACE">Replace the item</option>
          </select>
        </Field>
        <Field label="What went wrong?" error={errors.description?.message} hint="Up to 1000 characters">
          <textarea className="input" {...register('description', { required: 'Tell us what happened', maxLength: { value: 1000, message: 'At most 1000 characters' } })} />
        </Field>
        <Button type="submit" className="w-full" loading={isSubmitting}>Send request</Button>
      </form>
    </Drawer>
  );
}
