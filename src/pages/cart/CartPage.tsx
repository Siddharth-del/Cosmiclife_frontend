import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useAuth } from '@/features/auth/useAuth';
import { useCart } from '@/features/cart/useCart';
import { usePricePreview } from '@/features/cart/usePricePreview';
import { useCheckoutDraft } from '@/features/checkout/useCheckoutDraft';
import { CartItemRow, cartProblem } from '@/components/cart/CartItemRow';
import { CouponBox } from '@/components/cart/CouponBox';
import { PriceSummary } from '@/components/cart/PriceSummary';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState, ErrorState, PageSpinner } from '@/components/common/Feedback';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { plural } from '@/utils/format';

export default function CartPage() {
  useDocumentTitle('Cart');
  const user = useAuth((s) => s.user);
  const { cart, status, error, load } = useCart();
  const coupon = useCheckoutDraft((s) => s.couponCode);
  const setCoupon = useCheckoutDraft((s) => s.setCoupon);
  const items = cart?.products ?? [];

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  const cartKey = useMemo(() => items.map((p) => `${p.productId}:${p.quantity}`).join(','), [items]);
  const { price, loading, error: priceError } = usePricePreview(!!user && items.length > 0, cartKey, coupon);

  // A coupon the backend no longer accepts (e.g. the cart changed) is dropped.
  useEffect(() => {
    if (coupon && price && !price.couponCode) setCoupon('');
  }, [coupon, price, setCoupon]);

  if (!user)
    return (
      <EmptyState icon={ShoppingBag} title="Sign in to see your cart" text="Your cart is saved to your account." action={<ButtonLink to="/login?redirect=/cart">Sign in</ButtonLink>} className="py-24" />
    );
  if (status === 'idle' || (status === 'loading' && !cart)) return <PageSpinner />;
  if (status === 'error' && !cart) return <ErrorState title="We couldn't load your cart" message={error} onRetry={load} />;
  if (!items.length)
    return <EmptyState icon={ShoppingBag} title="Your cart is empty" text="Add something you like and it will wait for you here." action={<ButtonLink to="/shop">Browse products</ButtonLink>} className="py-24" />;

  const blocked = items.some(cartProblem);
  const count = items.reduce((n, p) => n + Number(p.quantity ?? 0), 0);

  return (
    <div className="container-page py-8">
      <h1 className="h-display text-3xl sm:text-4xl">Cart</h1>
      <p className="tabular mt-2 text-sm text-ink-mute">{plural(count, 'item')}</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((p) => <CartItemRow key={p.productId} item={p} />)}
        </ul>

        <aside className="h-fit space-y-6 rounded-lg border border-line p-5 lg:sticky lg:top-24" aria-label="Order summary">
          <CouponBox />
          <div>
            <h2 className="mb-4 text-lg font-medium">Price details</h2>
            <PriceSummary price={price} loading={loading} error={priceError} />
          </div>
          {blocked && <p role="alert" className="text-sm text-negative">Fix the items marked above to continue.</p>}
          <ButtonLink to="/checkout" variant="accent" size="lg" className={`w-full ${blocked ? 'pointer-events-none opacity-45' : ''}`} aria-disabled={blocked}>
            Checkout
          </ButtonLink>
          <p className="text-center text-sm text-ink-mute">
            <Link to="/shop" className="link">Continue shopping</Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
