import { create } from 'zustand';
import type { Cart } from '@/types/api';
import * as cartApi from '@/services/api/cart.api';
import { toApiError } from '@/services/api/client';
import { onSessionEnd } from '@/store/session';
import { toast } from '@/store/ui';

interface CartState {
  cart: Cart | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  /** product ids with a request in flight */
  busy: number[];
  load: () => Promise<void>;
  add: (productId: number, quantity?: number) => Promise<boolean>;
  step: (productId: number, op: 'add' | 'delete') => Promise<boolean>;
  remove: (productId: number) => Promise<boolean>;
  reset: () => void;
}

const empty = (): Pick<CartState, 'cart' | 'status' | 'error' | 'busy'> => ({ cart: null, status: 'idle', error: null, busy: [] });

export const useCart = create<CartState>((set, get) => {
  const run = async (productId: number, job: () => Promise<Cart | void>): Promise<boolean> => {
    set((s) => ({ busy: [...s.busy, productId] }));
    try {
      const result = await job();
      if (result) set({ cart: result, status: 'ready', error: null });
      return true;
    } catch (e) {
      toast.error(toApiError(e).message);
      return false;
    } finally {
      set((s) => ({ busy: s.busy.filter((id) => id !== productId) }));
    }
  };

  return {
    ...empty(),

    load: async () => {
      set({ status: 'loading', error: null });
      try {
        set({ cart: await cartApi.getCart(), status: 'ready' });
      } catch (e) {
        set({ status: 'error', error: toApiError(e).message });
      }
    },

    add: (productId, quantity = 1) => run(productId, () => cartApi.addToCart(productId, quantity)),
    step: (productId, op) => run(productId, () => cartApi.stepCartQuantity(productId, op)),

    // DELETE returns a plain string, so we refetch the cart to get the new state.
    remove: (productId) =>
      run(productId, async () => {
        const cartId = get().cart?.cartId;
        if (cartId == null) return;
        await cartApi.removeFromCart(cartId, productId);
        return cartApi.getCart();
      }),

    reset: () => set(empty()),
  };
});

onSessionEnd(() => useCart.getState().reset());

export const selectCartCount = (s: CartState) => (s.cart?.products ?? []).reduce((n, p) => n + Number(p.quantity ?? 0), 0);
