import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { AddressInput, PaymentMethod } from '@/types/api';
import { createAddress, listAddresses } from '@/services/api/address.api';
import { createCheckout, verifyPayment } from '@/services/api/checkout.api';
import { toApiError } from '@/services/api/client';
import { useCart } from '@/features/cart/useCart';
import { usePricePreview } from '@/features/cart/usePricePreview';
import { useCheckoutDraft } from '@/features/checkout/useCheckoutDraft';
import { openRazorpay } from '@/features/checkout/razorpay';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AddressCard } from '@/components/checkout/AddressCard';
import { AddressForm } from '@/components/checkout/AddressForm';
import { CartItemRow, cartProblem } from '@/components/cart/CartItemRow';
import { CouponBox } from '@/components/cart/CouponBox';
import { PriceSummary } from '@/components/cart/PriceSummary';
import { Button } from '@/components/common/Button';
import { ErrorState, Notice, PageSpinner, Skeleton } from '@/components/common/Feedback';
import { MARKET } from '@/utils/env';
import { formatMoney, currencyForMarket } from '@/utils/money';

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line p-5 sm:p-6" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="mb-4 flex items-center gap-3 text-lg font-medium">
        <span className="tabular flex h-7 w-7 items-center justify-center rounded-full bg-ink text-sm text-white">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function CheckoutPage() {
  useDocumentTitle('Checkout');
  const navigate = useNavigate();
  const { cart, status, load } = useCart();
  const items = cart?.products ?? [];
  const { addressId, paymentMethod, couponCode, setAddress, setPayment } = useCheckoutDraft();
  const addresses = useAsync(listAddresses, []);
  const [adding, setAdding] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const done = useRef(false);

  useEffect(() => {
    void load();
  }, [load]);

  const list = addresses.data ?? [];
  // Pick the first address when nothing valid is selected yet.
  useEffect(() => {
    if (list.length && !list.some((a) => a.addressId === addressId)) setAddress(list[0].addressId);
  }, [list, addressId, setAddress]);

  const cartKey = useMemo(() => items.map((p) => `${p.productId}:${p.quantity}`).join(','), [items]);
  const { price, loading: priceLoading, error: priceError } = usePricePreview(items.length > 0, cartKey, couponCode);

  // COD is only offered for Indian orders; international orders pay online.
  const methods: Array<{ id: PaymentMethod; title: string; text: string }> = [
    { id: 'RAZORPAY', title: 'Pay online', text: 'You will pay in a secure Razorpay window.' },
    ...(MARKET === 'IN' ? [{ id: 'COD' as const, title: 'Cash on delivery', text: 'Pay when your order arrives.' }] : []),
  ];

  if (status === 'idle' || (status === 'loading' && !cart)) return <PageSpinner />;
  if (!items.length && !done.current) return <Navigate to="/cart" replace />;

  const blocked = items.some(cartProblem);
  const canPlace = !!addressId && list.some((a) => a.addressId === addressId) && !blocked && !!price && !placing;

  const finish = async (orderId: number, state?: Record<string, unknown>) => {
    done.current = true;
    await load();
    useCheckoutDraft.getState().reset();
    navigate(`/orders/${orderId}/result`, { replace: true, state });
  };

  const place = async () => {
    if (!addressId) return;
    setPlacing(true);
    setPayError(null);
    try {
      const res = await createCheckout({ addressId, paymentMethod, market: MARKET, ...(couponCode ? { couponCode } : {}) });
      if (paymentMethod === 'COD') return await finish(res.orderId);

      if (!res.razorpayKeyId || !res.razorpayOrderId || !res.amount || !res.currency) throw new Error('Payment could not be started. Please try again.');
      const outcome = await openRazorpay({
        key: res.razorpayKeyId,
        order_id: res.razorpayOrderId,
        amount: res.amount,
        currency: res.currency,
        name: 'CosmicLife',
        description: `Order ${res.orderId}`,
        prefill: { email: res.customerEmail },
        theme: { color: '#8f4a1d' },
      });

      if (outcome.kind === 'success') {
        try {
          await verifyPayment(outcome.payload);
          await finish(res.orderId);
        } catch {
          // Money may have moved but we couldn't confirm it; the result page explains and lets them re-check.
          await finish(res.orderId, { verifyFailed: true });
        }
      } else if (outcome.kind === 'failed') {
        setPayError(`${outcome.message} Your cart is unchanged, so you can try again.`);
      } else {
        setPayError('The payment window was closed before paying. Your cart is unchanged, so you can try again.');
      }
    } catch (e) {
      setPayError(toApiError(e).message);
    } finally {
      setPlacing(false);
    }
  };

  const saveAddress = async (values: AddressInput) => {
    const created = await createAddress(values);
    addresses.reload();
    setAddress(created.addressId);
    setAdding(false);
  };

  const cur = currencyForMarket(MARKET);

  return (
    <div className="container-page py-8">
      <h1 className="h-display text-3xl sm:text-4xl">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Step n={1} title="Delivery address">
            {addresses.loading && !addresses.data ? (
              <Skeleton className="h-32 w-full" />
            ) : addresses.error ? (
              <ErrorState title="We couldn't load your addresses" message={addresses.error} onRetry={addresses.reload} className="py-6" />
            ) : (
              <>
                {list.length > 0 && !adding && (
                  <div className="space-y-3" role="radiogroup" aria-label="Delivery address">
                    {list.map((a) => <AddressCard key={a.addressId} address={a} selected={a.addressId === addressId} onSelect={() => setAddress(a.addressId)} />)}
                  </div>
                )}
                {adding || list.length === 0 ? (
                  <div className={list.length ? 'mt-2' : ''}>
                    {list.length === 0 && <p className="mb-4 text-base text-ink-soft">Add an address to continue.</p>}
                    <AddressForm submitLabel="Save and deliver here" onSubmit={saveAddress} onCancel={list.length ? () => setAdding(false) : undefined} />
                  </div>
                ) : (
                  <Button variant="secondary" className="mt-4" onClick={() => setAdding(true)}>
                    <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> Add a new address
                  </Button>
                )}
                {list.length > 0 && <p className="mt-4 text-sm text-ink-mute">Edit or remove addresses in <Link to="/account/addresses" className="link">your account</Link>.</p>}
              </>
            )}
          </Step>

          <Step n={2} title="Payment">
            <div className="space-y-3" role="radiogroup" aria-label="Payment method">
              {methods.map((m) => (
                <label key={m.id} className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors duration-150 ${paymentMethod === m.id ? 'border-ink bg-raised' : 'border-line hover:border-edge'}`}>
                  <input type="radio" name="payment" className="mt-1 h-4 w-4 accent-copper" checked={paymentMethod === m.id} onChange={() => setPayment(m.id)} />
                  <span>
                    <span className="block text-base font-medium text-ink">{m.title}</span>
                    <span className="block text-sm text-ink-soft">{m.text}</span>
                  </span>
                </label>
              ))}
            </div>
          </Step>

          <Step n={3} title="Review items">
            <ul className="divide-y divide-line">{items.map((p) => <CartItemRow key={p.productId} item={p} />)}</ul>
          </Step>
        </div>

        <aside className="h-fit space-y-6 rounded-lg border border-line p-5 lg:sticky lg:top-24" aria-label="Order summary">
          <CouponBox />
          <div>
            <h2 className="mb-4 text-lg font-medium">Price details</h2>
            <PriceSummary price={price} loading={priceLoading} error={priceError} />
          </div>
          {payError && <Notice tone="error">{payError}</Notice>}
          {blocked && <Notice tone="error">Some items need attention. Review them in your cart.</Notice>}
          <Button variant="accent" size="lg" className="w-full" onClick={place} loading={placing} disabled={!canPlace}>
            {paymentMethod === 'COD' ? 'Place order' : price ? `Pay ${formatMoney(price.total, cur)}` : 'Pay'}
          </Button>
          {!addressId && !addresses.loading && <p className="text-center text-sm text-ink-mute">Choose a delivery address to continue.</p>}
        </aside>
      </div>
    </div>
  );
}
