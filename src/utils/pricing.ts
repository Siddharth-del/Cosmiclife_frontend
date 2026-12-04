import type { Market, Product } from '@/types/api';

export interface UnitPrice {
  /** minor units */
  price: number;
  mrp: number;
  /** whole percent off MRP, 0 when there is no real discount */
  discount: number;
  savings: number;
}

/** The backend refuses to sell a product internationally unless it has a positive USD price. */
export function isSellableIn(p: Product, market: Market): boolean {
  if (p.active === false) return false;
  return market === 'INTL' ? (p.priceUsd ?? 0) > 0 : p.price != null;
}

export function unitPrice(p: Product, market: Market): UnitPrice {
  const intl = market === 'INTL';
  const price = Number((intl ? p.priceUsd : p.price) ?? 0);
  const rawMrp = Number((intl ? p.mrpUsd : p.mrp) ?? 0);
  const mrp = rawMrp > price ? rawMrp : price;
  const given = Number((intl ? p.discountUsd : p.discount) ?? 0);
  const computed = mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const discount = mrp > price ? Math.max(given, computed) : 0;
  return { price, mrp, discount, savings: Math.max(mrp - price, 0) };
}

export function stockOf(p: Product): number {
  return Math.max(Number(p.stock ?? 0), 0);
}

/** The cart endpoint caps a single product at 10 units. */
export const MAX_PER_PRODUCT = 10;

export function maxQuantity(p: Product): number {
  return Math.min(MAX_PER_PRODUCT, stockOf(p));
}

export function primaryImage(p: Product): string | null {
  const first = [...(p.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder)[0]?.imageUrl;
  return p.image || first || null;
}

export function galleryImages(p: Product): string[] {
  const urls = [...(p.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder).map((i) => i.imageUrl);
  if (p.image && !urls.includes(p.image)) urls.unshift(p.image);
  return urls.filter(Boolean);
}
