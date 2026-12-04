import type { CheckoutRequest, CheckoutResponse, Market, PaymentVerifyRequest, PriceBreakdown } from '@/types/api';
import { http } from './client';

/** Authoritative price breakdown (coupon, shipping, total) for the current cart. */
export async function previewCheckout(market: Market, coupon?: string): Promise<PriceBreakdown> {
  const params: Record<string, string> = { market };
  if (coupon?.trim()) params.coupon = coupon.trim();
  return (await http.get<PriceBreakdown>('/api/checkout/preview', { params })).data;
}

export const createCheckout = async (body: CheckoutRequest) => (await http.post<CheckoutResponse>('/api/checkout', body)).data;

export const verifyPayment = async (body: PaymentVerifyRequest) =>
  (await http.post<CheckoutResponse>('/api/payments/verify', body)).data;
