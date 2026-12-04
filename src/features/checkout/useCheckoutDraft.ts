import { create } from 'zustand';
import type { PaymentMethod } from '@/types/api';
import { onSessionEnd } from '@/store/session';

/** What the shopper has chosen so far, carried from the cart page into checkout. */
interface DraftState {
  couponCode: string;
  addressId: number | null;
  paymentMethod: PaymentMethod;
  setCoupon: (code: string) => void;
  setAddress: (id: number | null) => void;
  setPayment: (m: PaymentMethod) => void;
  reset: () => void;
}

const initial = { couponCode: '', addressId: null, paymentMethod: 'RAZORPAY' as PaymentMethod };

export const useCheckoutDraft = create<DraftState>((set) => ({
  ...initial,
  setCoupon: (couponCode) => set({ couponCode }),
  setAddress: (addressId) => set({ addressId }),
  setPayment: (paymentMethod) => set({ paymentMethod }),
  reset: () => set({ ...initial }),
}));

onSessionEnd(() => useCheckoutDraft.getState().reset());
