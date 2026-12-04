import { useEffect, useMemo } from 'react';
import { create } from 'zustand';
import type { Product } from '@/types/api';
import { fetchCatalog } from '@/services/api/catalog.api';
import { toApiError } from '@/services/api/client';
import { MARKET } from '@/utils/env';
import { isSellableIn } from '@/utils/pricing';

const STALE_AFTER_MS = 5 * 60 * 1000;

interface CatalogState {
  products: Product[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  loadedAt: number;
  load: (force?: boolean) => Promise<void>;
}

let inFlight: Promise<void> | null = null;

export const useCatalogStore = create<CatalogState>((set, get) => ({
  products: [],
  status: 'idle',
  error: null,
  loadedAt: 0,
  load: (force = false) => {
    const { status, loadedAt } = get();
    const fresh = status === 'ready' && Date.now() - loadedAt < STALE_AFTER_MS;
    if (inFlight) return inFlight;
    if (fresh && !force) return Promise.resolve();
    // Keep showing the previous catalogue while a background refresh runs.
    if (status !== 'ready') set({ status: 'loading', error: null });
    inFlight = fetchCatalog()
      .then((products) => set({ products, status: 'ready', error: null, loadedAt: Date.now() }))
      .catch((e) => {
        if (get().status !== 'ready') set({ status: 'error', error: toApiError(e).message });
      })
      .finally(() => {
        inFlight = null;
      });
    return inFlight;
  },
}));

/** Products a shopper in this market can actually buy (active, and priced for the market). */
export function useCatalog() {
  const { products, status, error, load } = useCatalogStore();
  useEffect(() => {
    void load();
  }, [load]);
  const sellable = useMemo(() => products.filter((p) => isSellableIn(p, MARKET)), [products]);
  const byId = useMemo(() => new Map(products.map((p) => [p.productId, p])), [products]);
  return { products: sellable, byId, status, error, reload: () => load(true) };
}
