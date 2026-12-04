import type { AxiosRequestConfig } from 'axios';
import type { BannerMap, Category, Paged, Product, ProductType } from '@/types/api';
import { http } from './client';

const MAX_PAGES = 60; // safety net: 60 * 100 = 6,000 products

/**
 * The keyword / category / gender product endpoints answer 200-class data with HTTP 302 (FOUND).
 * Axios treats 3xx as an error by default, so those calls opt in explicitly.
 */
const ACCEPT_302: AxiosRequestConfig = { validateStatus: (s) => (s >= 200 && s < 300) || s === 302 };

async function fetchAllPages<T>(
  path: string,
  params: Record<string, string | number>,
  pageSize: number,
  config: AxiosRequestConfig = {},
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const { data } = await http.get<Paged<T>>(path, { ...config, params: { ...params, pageNumber: page, pageSize } });
    items.push(...(data.content ?? []));
    if (data.lastPage || !data.content?.length) break;
  }
  return items;
}

/**
 * There is no GET-product-by-id endpoint, so the storefront reads the whole public catalogue once
 * and serves product pages, listings, filters and related items from that cache.
 * Newest first (higher productId = added later).
 */
export function fetchCatalog(): Promise<Product[]> {
  return fetchAllPages<Product>('/api/public/products', { sortBy: 'productId', sortOrder: 'desc' }, 100);
}

/** Keyword characters the router can't carry in a path segment are turned into spaces. */
function sanitizeKeyword(raw: string): string {
  return raw.replace(/[\\/%;?#]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export async function searchProducts(keyword: string, opts: { limit?: number } = {}): Promise<Product[]> {
  const kw = sanitizeKeyword(keyword);
  if (!kw) return [];
  const path = `/api/public/products/keyword/${encodeURIComponent(kw)}`;
  const params = { sortBy: 'productId', sortOrder: 'desc' };
  if (opts.limit) {
    const { data } = await http.get<Paged<Product>>(path, { ...ACCEPT_302, params: { ...params, pageNumber: 0, pageSize: opts.limit } });
    return data.content ?? [];
  }
  return fetchAllPages<Product>(path, params, 100, ACCEPT_302);
}

export function fetchCategories(): Promise<Category[]> {
  // 200 is the backend's hard page-size cap for categories.
  return fetchAllPages<Category>('/api/public/categories', { sortBy: 'sortOrder', sortOrder: 'asc' }, 200);
}

export function fetchProductTypes(): Promise<ProductType[]> {
  return fetchAllPages<ProductType>('/api/public/product-Type', { sortBy: 'displayOrder', sortOrder: 'asc' }, 200);
}

/** { HERO: [...], PROMO_STRIP: [...], ... } with only currently-live banners. */
export async function fetchBanners(): Promise<BannerMap> {
  const { data } = await http.get<BannerMap>('/api/public/banners');
  return data ?? {};
}
