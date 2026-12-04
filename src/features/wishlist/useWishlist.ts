import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * The backend has no wishlist API, so saved items are kept on this device only (product ids,
 * nothing else). Every saved id is resolved against the live catalogue when displayed.
 */
interface WishlistState {
  ids: number[];
  toggle: (id: number) => void;
  remove: (id: number) => void;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [id, ...s.ids] })),
      remove: (id) => set((s) => ({ ids: s.ids.filter((x) => x !== id) })),
    }),
    { name: 'cosmiclife.wishlist.v1' },
  ),
);
