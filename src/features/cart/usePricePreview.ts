import { useEffect, useState } from 'react';
import type { PriceBreakdown } from '@/types/api';
import { previewCheckout } from '@/services/api/checkout.api';
import { toApiError } from '@/services/api/client';
import { MARKET } from '@/utils/env';

/** Authoritative price breakdown from the backend (coupon, shipping and total are never computed here). */
export function usePricePreview(enabled: boolean, cartKey: string, coupon: string) {
  const [price, setPrice] = useState<PriceBreakdown | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setPrice(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    previewCheckout(MARKET, coupon)
      .then((p) => !cancelled && setPrice(p))
      .catch((e) => !cancelled && setError(toApiError(e).message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [enabled, cartKey, coupon]);

  return { price, loading, error };
}
