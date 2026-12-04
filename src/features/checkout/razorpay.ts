import type { RazorpayOptions, RazorpaySuccess } from '@/types/razorpay';

const SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let loading: Promise<void> | null = null;

/** Loads Razorpay's hosted checkout script once. Only the PUBLIC key id (from the API) is ever used here. */
export function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const el = document.createElement('script');
    el.src = SCRIPT_SRC;
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => {
      loading = null;
      el.remove();
      reject(new Error('Could not load the payment window. Check your connection or ad blocker and try again.'));
    };
    document.head.appendChild(el);
  });
  return loading;
}

export type PaymentOutcome =
  | { kind: 'success'; payload: RazorpaySuccess }
  | { kind: 'dismissed' }
  | { kind: 'failed'; message: string };

export async function openRazorpay(options: Omit<RazorpayOptions, 'handler' | 'modal'>): Promise<PaymentOutcome> {
  await loadRazorpay();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error('The payment window is unavailable right now.');

  return new Promise<PaymentOutcome>((resolve) => {
    const rzp = new Razorpay({
      ...options,
      handler: (payload) => resolve({ kind: 'success', payload }),
      modal: { ondismiss: () => resolve({ kind: 'dismissed' }) },
    });
    rzp.on('payment.failed', (res) => resolve({ kind: 'failed', message: res.error?.description || 'The payment was declined.' }));
    rzp.open();
  });
}
