import type { Gender, Market, Product } from '@/types/api';
import { formatMoney, currencyForMarket } from '@/utils/money';
import { unitPrice, stockOf } from '@/utils/pricing';
import { humanize } from '@/utils/format';

export type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'discount' | 'name';

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'discount', label: 'Biggest discount' },
  { value: 'name', label: 'Name: A to Z' },
];

export interface ListingState {
  types: string[];
  genders: Gender[];
  families: string[];
  materials: string[];
  /** price bounds in whole currency units (rupees / dollars) */
  min?: number;
  max?: number;
  inStock: boolean;
  minDiscount?: number;
  sort: SortKey;
}

export const FILTER_PARAM_KEYS = ['type', 'gender', 'family', 'material', 'min', 'max', 'stock', 'disc', 'sort'] as const;

const list = (v: string | null) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);
const num = (v: string | null) => {
  if (v == null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export function parseListing(sp: URLSearchParams): ListingState {
  const sort = sp.get('sort') as SortKey | null;
  return {
    types: list(sp.get('type')),
    genders: list(sp.get('gender')).map((g) => g.toUpperCase()).filter((g): g is Gender => ['MEN', 'WOMEN', 'UNISEX'].includes(g)),
    families: list(sp.get('family')),
    materials: list(sp.get('material')),
    min: num(sp.get('min')),
    max: num(sp.get('max')),
    inStock: sp.get('stock') === '1',
    minDiscount: num(sp.get('disc')),
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as SortKey) : 'newest',
  };
}

/** Writes the listing state into a copy of `base`, keeping unrelated params (like `q`). */
export function serializeListing(state: ListingState, base: URLSearchParams): URLSearchParams {
  const sp = new URLSearchParams(base);
  FILTER_PARAM_KEYS.forEach((k) => sp.delete(k));
  if (state.types.length) sp.set('type', state.types.join(','));
  if (state.genders.length) sp.set('gender', state.genders.join(','));
  if (state.families.length) sp.set('family', state.families.join(','));
  if (state.materials.length) sp.set('material', state.materials.join(','));
  if (state.min != null) sp.set('min', String(state.min));
  if (state.max != null) sp.set('max', String(state.max));
  if (state.inStock) sp.set('stock', '1');
  if (state.minDiscount) sp.set('disc', String(state.minDiscount));
  if (state.sort !== 'newest') sp.set('sort', state.sort);
  return sp;
}

export function activeFilterCount(s: ListingState): number {
  return (
    s.types.length +
    s.genders.length +
    s.families.length +
    s.materials.length +
    (s.min != null || s.max != null ? 1 : 0) +
    (s.inStock ? 1 : 0) +
    (s.minDiscount ? 1 : 0)
  );
}

export function applyFilters(products: Product[], f: ListingState, market: Market): Product[] {
  return products.filter((p) => {
    if (f.types.length && !f.types.includes(p.productTypeSlug ?? '')) return false;
    if (f.genders.length && !(p.gender && f.genders.includes(p.gender))) return false;
    if (f.families.length && !f.families.includes((p.fragranceFamily ?? '').toUpperCase())) return false;
    if (f.materials.length && !f.materials.includes((p.material ?? '').toUpperCase())) return false;
    if (f.inStock && stockOf(p) <= 0) return false;
    const { price, discount } = unitPrice(p, market);
    const major = price / 100;
    if (f.min != null && major < f.min) return false;
    if (f.max != null && major > f.max) return false;
    if (f.minDiscount && discount < f.minDiscount) return false;
    return true;
  });
}

export function sortProducts(products: Product[], sort: SortKey, market: Market): Product[] {
  const out = [...products];
  const price = (p: Product) => unitPrice(p, market).price;
  const disc = (p: Product) => unitPrice(p, market).discount;
  switch (sort) {
    case 'price-asc':
      return out.sort((a, b) => price(a) - price(b) || b.productId - a.productId);
    case 'price-desc':
      return out.sort((a, b) => price(b) - price(a) || b.productId - a.productId);
    case 'discount':
      return out.sort((a, b) => disc(b) - disc(a) || b.productId - a.productId);
    case 'name':
      return out.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return out.sort((a, b) => b.productId - a.productId);
  }
}

/* ---------- facets, built only from what the backend actually returned ---------- */

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}
export interface PriceBucket {
  min: number;
  max: number;
  label: string;
  count: number;
}
export interface Facets {
  types: FacetOption[];
  genders: FacetOption[];
  families: FacetOption[];
  materials: FacetOption[];
  buckets: PriceBucket[];
  maxDiscount: number;
}

function tally(products: Product[], pick: (p: Product) => [string, string] | null): FacetOption[] {
  const map = new Map<string, FacetOption>();
  for (const p of products) {
    const hit = pick(p);
    if (!hit) continue;
    const [value, label] = hit;
    const cur = map.get(value);
    if (cur) cur.count += 1;
    else map.set(value, { value, label, count: 1 });
  }
  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
}

function niceStep(raw: number): number {
  if (raw <= 1) return 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return nice * pow;
}

export function buildFacets(products: Product[], market: Market): Facets {
  const prices = products.map((p) => unitPrice(p, market).price / 100).filter((n) => n > 0);
  const buckets: PriceBucket[] = [];
  if (prices.length) {
    const lo = Math.min(...prices);
    const hi = Math.max(...prices);
    if (hi > lo) {
      const step = niceStep((hi - lo) / 4);
      const start = Math.floor(lo / step) * step;
      const cur = currencyForMarket(market);
      for (let a = start; a < hi; a += step) {
        const b = a + step;
        const count = prices.filter((n) => n >= a && (n < b || (b >= hi && n <= b))).length;
        if (count) buckets.push({ min: a, max: b, count, label: `${formatMoney(a * 100, cur)} to ${formatMoney(b * 100, cur)}` });
      }
    }
  }
  return {
    types: tally(products, (p) => (p.productTypeSlug ? [p.productTypeSlug, p.productTypeName ?? humanize(p.productTypeSlug)] : null)),
    genders: tally(products, (p) => (p.gender ? [p.gender, humanize(p.gender)] : null)),
    families: tally(products, (p) => (p.fragranceFamily ? [p.fragranceFamily.toUpperCase(), humanize(p.fragranceFamily)] : null)),
    materials: tally(products, (p) => (p.material ? [p.material.toUpperCase(), humanize(p.material)] : null)),
    buckets,
    maxDiscount: Math.max(0, ...products.map((p) => unitPrice(p, market).discount)),
  };
}

export const DISCOUNT_STEPS = [10, 20, 30, 40, 50];
