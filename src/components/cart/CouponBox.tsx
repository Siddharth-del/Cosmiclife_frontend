import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { previewCheckout } from '@/services/api/checkout.api';
import { toApiError } from '@/services/api/client';
import { useCheckoutDraft } from '@/features/checkout/useCheckoutDraft';
import { Button } from '@/components/common/Button';
import { MARKET } from '@/utils/env';

/** Validates a code against /checkout/preview (the backend has no separate coupon endpoint). */
export function CouponBox() {
  const applied = useCheckoutDraft((s) => s.couponCode);
  const setCoupon = useCheckoutDraft((s) => s.setCoupon);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // International orders don't take coupons on this backend.
  if (MARKET === 'INTL') return null;

  const apply = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = code.trim();
    if (!value) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await previewCheckout(MARKET, value);
      if (res.couponCode) {
        setCoupon(res.couponCode);
        setCode('');
      } else {
        setMessage(res.couponMessage || 'That code could not be applied');
      }
    } catch (err) {
      setMessage(toApiError(err).message);
    } finally {
      setBusy(false);
    }
  };

  if (applied)
    return (
      <div className="flex items-center justify-between gap-3 rounded-md border border-positive/30 bg-positive/5 px-3 py-2.5">
        <p className="flex items-center gap-2 text-base text-ink">
          <Tag size={16} strokeWidth={1.5} className="text-positive" aria-hidden="true" />
          <span><span className="font-medium">{applied}</span> applied</span>
        </p>
        <button type="button" onClick={() => setCoupon('')} aria-label={`Remove coupon ${applied}`} className="rounded p-1 text-ink-soft hover:text-ink">
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>
    );

  return (
    <form onSubmit={apply} noValidate>
      <label htmlFor="coupon" className="mb-1.5 block text-sm font-medium text-ink">Coupon code</label>
      <div className="flex gap-2">
        <input id="coupon" className="input uppercase placeholder:normal-case" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter code" autoComplete="off" aria-invalid={!!message || undefined} aria-describedby={message ? 'coupon-msg' : undefined} />
        <Button type="submit" variant="secondary" loading={busy} disabled={!code.trim()}>Apply</Button>
      </div>
      {message && <p id="coupon-msg" role="alert" className="mt-1.5 text-sm text-negative">{message}</p>}
    </form>
  );
}
