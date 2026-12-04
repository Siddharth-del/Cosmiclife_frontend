import { useEffect, useMemo } from 'react';
import { create } from 'zustand';
import type { Category, ProductType } from '@/types/api';
import { fetchCategories, fetchProductTypes } from '@/services/api/catalog.api';
import { toApiError } from '@/services/api/client';
import { slugify } from '@/utils/format';

interface TaxonomyState {
  categories: Category[];
  types: ProductType[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  load: () => Promise<void>;
}

let inFlight: Promise<void> | null = null;

export const useTaxonomyStore = create<TaxonomyState>((set, get) => ({
  categories: [],
  types: [],
  status: 'idle',
  error: null,
  load: () => {
    if (get().status === 'ready' || inFlight) return inFlight ?? Promise.resolve();
    set({ status: 'loading', error: null });
    inFlight = Promise.all([fetchCategories(), fetchProductTypes()])
      .then(([categories, types]) => set({ categories, types, status: 'ready' }))
      .catch((e) => set({ status: 'error', error: toApiError(e).message }))
      .finally(() => {
        inFlight = null;
      });
    return inFlight;
  },
}));

export const typeName = (t: ProductType) => t.productTypeName ?? t.typeName ?? t.name ?? t.slug;
export const categorySlug = (c: Category) => c.slug?.trim() || slugify(c.categoryName);

/** Active categories in the order the backend's `sortOrder` gives, with their active product types. */
export function useTaxonomy() {
  const { categories, types, status, error, load } = useTaxonomyStore();
  useEffect(() => {
    void load();
  }, [load]);

  const activeCategories = useMemo(
    () =>
      categories
        .filter((c) => c.active !== false)
        .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0) || a.categoryId - b.categoryId),
    [categories],
  );

  const typesByCategory = useMemo(() => {
    const map = new Map<number, ProductType[]>();
    for (const t of types.filter((x) => x.active !== false).sort((a, b) => Number(a.displayOrder ?? 0) - Number(b.displayOrder ?? 0))) {
      const list = map.get(t.categoryId) ?? [];
      list.push(t);
      map.set(t.categoryId, list);
    }
    return map;
  }, [types]);

  const bySlug = useMemo(() => new Map(activeCategories.map((c) => [categorySlug(c), c])), [activeCategories]);

  return { categories: activeCategories, typesByCategory, bySlug, status, error };
}
