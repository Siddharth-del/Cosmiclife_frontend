import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { getOrder } from '@/services/api/orders.api';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ButtonLink, Button } from '@/components/common/Button';
import { ErrorState, Notice, PageSpinner } from '@/components/common/Feedback';
import { ORDER_STATUS_LABEL, PAYMENT_LABEL, isPaidState } from '@/features/orders/status';
import { formatMoney } from '@/utils/money';

/** Order confirmation and payment outcome in one place, driven by the order's real status. */
export default function OrderResultPage() {
  const { orderId = '' } = useParams();
  const location = useLocation();
  const verifyFailed = !!(location.state as { verifyFailed?: boolean } | null)?.verifyFailed;
  const { data: order, error, loading, reload } = useAsync(() => getOrder(Number(orderId)), [orderId]);
  useDocumentTitle('Order');

  if (loading && !order) return <PageSpinner />;
  if (error || !order) return <ErrorState title="We couldn't load this order" message={error} onRetry={reload} />;

  const paid = isPaidState(order.status);
  const pending = order.status === 'PENDING_PAYMENT';
  const Icon = paid ? CheckCircle2 : pending ? Clock : XCircle;
  const title = paid ? 'Thank you, your order is confirmed' : pending ? (verifyFailed ? 'We are confirming your payment' : 'Payment not completed') : 'This order was not completed';
  const text = paid
    ? `We have emailed the details to ${order.email}.`
    : pending
      ? verifyFailed
        ? 'We could not confirm the payment yet. If money left your account, the order will update on its own once the payment provider confirms it.'
        : 'No payment was received for this order. Your cart is unchanged, so you can try again.'
      : 'The order has been cancelled. Any payment taken will be refunded.';

  return (
    <div className="container-page max-w-2xl py-12">
      <div className="text-center">
        <Icon size={40} strokeWidth={1.25} className={paid ? 'mx-auto text-positive' : pending ? 'mx-auto text-copper' : 'mx-auto text-negative'} aria-hidden="true" />
        <h1 className="h-display mt-4 text-3xl sm:text-4xl">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-base text-ink-soft">{text}</p>
      </div>

      <section className="mt-10 rounded-lg border border-line p-5 sm:p-6" aria-label="Order summary">
        <div className="flex flex-wrap justify-between gap-2 text-base">
          <p><span className="text-ink-mute">Order </span><span className="font-medium">{order.orderNumber}</span></p>
          <p className="text-ink-soft">{ORDER_STATUS_LABEL[order.status]} · {PAYMENT_LABEL[order.paymentMethod]}</p>
        </div>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {order.orderItems.map((i) => (
            <li key={i.orderItemId} className="flex justify-between gap-4 py-3 text-base">
              <span className="text-ink">{i.productName} <span className="text-ink-mute">× {i.quantity}</span></span>
              <span className="tabular">{formatMoney(i.lineTotal, order.currency)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-baseline justify-between">
          <span className="text-lg font-medium">Total</span>
          <span className="tabular text-xl font-medium">{formatMoney(order.total, order.currency)}</span>
        </div>
      </section>

      {pending && verifyFailed && <Notice className="mt-4">Check your orders in a minute if this page does not change.</Notice>}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {pending && (
          <>
            <Button variant="secondary" onClick={reload}>Check status again</Button>
            {!verifyFailed && <ButtonLink to="/checkout" variant="accent">Try payment again</ButtonLink>}
          </>
        )}
        <ButtonLink to={`/account/orders/${order.orderId}`} variant={paid ? 'primary' : 'secondary'}>View order</ButtonLink>
        <ButtonLink to="/shop" variant="secondary">Continue shopping</ButtonLink>
      </div>
      <p className="mt-6 text-center text-sm text-ink-mute"><Link to="/account/orders" className="link">All orders</Link></p>
    </div>
  );
}
