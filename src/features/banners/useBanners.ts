import { useEffect } from 'react';
import { create } from 'zustand';
import type { Banner, BannerMap, BannerPlacement } from '@/types/api';
import { fetchBanners } from '@/services/api/catalog.api';

interface BannerState {
  banners: BannerMap;
  status: 'idle' | 'loading' | 'ready' | 'error';
  load: () => Promise<void>;
}

let inFlight: Promise<void> | null = null;

const useBannerStore = create<BannerState>((set, get) => ({
  banners: {},
  status: 'idle',
  load: () => {
    if (get().status === 'ready' || inFlight) return inFlight ?? Promise.resolve();
    set({ status: 'loading' });
    inFlight = fetchBanners()
      .then((banners) => set({ banners, status: 'ready' }))
      // Banners are decoration: a failure must never block the storefront.
      .catch(() => set({ banners: {}, status: 'error' }))
      .finally(() => {
        inFlight = null;
      });
    return inFlight;
  },
}));

export function useBanners() {
  const { banners, status, load } = useBannerStore();
  useEffect(() => {
    void load();
  }, [load]);
  const forPlacement = (p: BannerPlacement): Banner[] =>
    [...(banners[p] ?? [])]
      .filter((b) => b.images?.length || p === 'PROMO_STRIP')
      .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0));
  return { forPlacement, loading: status === 'idle' || status === 'loading' };
}
