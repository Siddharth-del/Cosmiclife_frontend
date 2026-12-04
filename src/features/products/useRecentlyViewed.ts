import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface RecentState {
  ids: number[];
  view: (id: number) => void;
}

/** Device-local list of the last products viewed (ids only), resolved against the live catalogue. */
export const useRecentlyViewed = create<RecentState>()(
  persist(
    (set) => ({
      ids: [],
      view: (id) => set((s) => ({ ids: [id, ...s.ids.filter((x) => x !== id)].slice(0, 12) })),
    }),
    { name: 'cosmiclife.recent.v1' },
  ),
);
