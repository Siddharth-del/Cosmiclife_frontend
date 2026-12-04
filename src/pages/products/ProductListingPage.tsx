import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SearchX, SlidersHorizontal, X } from 'lucide-react';
import type { Product } from '@/types/api';
import { searchProducts } from '@/services/api/catalog.api';
import { toApiError } from '@/services/api/client';
import { useCatalog } from '@/features/products/useCatalog';
import { categorySlug, useTaxonomy } from '@/features/categories/useTaxonomy';
import {
  SORT_OPTIONS, activeFilterCount, applyFilters, buildFacets, parseListing, serializeListing, sortProducts, type ListingState,
} from '@/features/products/listing';
import { ProductFilters } from '@/components/product/ProductFilters';
import { ProductGrid, ProductGridSkeleton } from '@/components/product/ProductGrid';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Button, ButtonLink } from '@/components/common/Button';
import { Drawer } from '@/components/common/Drawer';
import { EmptyState, ErrorState } from '@/components/common/Feedback';
import { useInView } from '@/hooks/useInView';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { MARKET } from '@/utils/env';
import { isSellableIn } from '@/utils/pricing';
import { humanize, plural, slugify } from '@/utils/format';
import { formatMoney, currencyForMarket } from '@/utils/money';

const PAGE = 24;

export default function ProductListingPage({ mode }: { mode: 'all' | 'category' | 'search' }) {
  const { categorySlug: slugParam } = useParams();
  const [sp, setSp] = useSearchParams();
  const q = (sp.get('q') ?? '').trim();
  const state = useMemo(() => parseListing(sp), [sp]);

  const catalog = useCatalog();
  const { bySlug, typesByCategory, status: taxStatus } = useTaxonomy();
  const category = mode === 'category' && slugParam ? bySlug.get(slugParam.toLowerCase()) : undefined;

  // Search goes through the backend's keyword endpoint; everything else uses the cached catalogue.
  const [found, setFound] = useState<Product[]>([]);
  const [searchStatus, setSearchStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [searchError, setSearchError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (mode !== 'search') return;
    if (!q) {
      setFound([]);
      setSearchStatus('ready');
      return;
    }
    let cancelled = false;
    setSearchStatus('loading');
    searchProducts(q)
      .then((list) => !cancelled && (setFound(list), setSearchStatus('ready')))
      .catch((e) => !cancelled && (setSearchError(toApiError(e).message), setSearchStatus('error')));
    return () => {
      cancelled = true;
    };
  }, [mode, q, retry]);

  const scope: Product[] = useMemo(() => {
    if (mode === 'search') return found.filter((p) => isSellableIn(p, MARKET));
    if (mode === 'category') {
      if (!slugParam) return [];
      const s = slugParam.toLowerCase();
      return catalog.products.filter((p) => (p.categorySlug ?? slugify(p.categoryName)).toLowerCase() === s || (category && p.categoryId === category.categoryId));
    }
    return catalog.products;
  }, [mode, found, catalog.products, slugParam, category]);

  const facets = useMemo(() => buildFacets(scope, MARKET), [scope]);
  const filtered = useMemo(() => sortProducts(applyFilters(scope, state, MARKET), state.sort, MARKET), [scope, state]);

  const [visible, setVisible] = useState(PAGE);
  useEffect(() => setVisible(PAGE), [sp, slugParam, mode]);
  const more = visible < filtered.length;
  const sentinel = useInView<HTMLDivElement>(() => setVisible((v) => v + PAGE), more);

  const [filterOpen, setFilterOpen] = useState(false);
  const update = (next: ListingState) => setSp(serializeListing(next, sp), { replace: true });
  const clearAll = () => update({ types: [], genders: [], families: [], materials: [], inStock: false, sort: state.sort });
  const nFilters = activeFilterCount(state);

  const loading = mode === 'search' ? searchStatus === 'loading' || searchStatus === 'idle' : catalog.status === 'idle' || catalog.status === 'loading';
  const error = mode === 'search' ? (searchStatus === 'error' ? searchError : null) : catalog.status === 'error' ? catalog.error : null;
  const categoryUnknown = mode === 'category' && !loading && !error && taxStatus === 'ready' && !category && scope.length === 0;

  const title = mode === 'search' ? (q ? `Results for “${q}”` : 'Search') : mode === 'category' ? category?.categoryName ?? humanize(slugParam) : 'All products';
  useDocumentTitle(title);

  // Chips that remove one filter at a time.
  const chips: Array<{ label: string; remove: () => void }> = [
    ...state.types.map((t) => ({ label: facets.types.find((f) => f.value === t)?.label ?? humanize(t), remove: () => update({ ...state, types: state.types.filter((x) => x !== t) }) })),
    ...state.genders.map((g) => ({ label: humanize(g), remove: () => update({ ...state, genders: state.genders.filter((x) => x !== g) }) })),
    ...state.families.map((f) => ({ label: humanize(f), remove: () => update({ ...state, families: state.families.filter((x) => x !== f) }) })),
    ...state.materials.map((m) => ({ label: humanize(m), remove: () => update({ ...state, materials: state.materials.filter((x) => x !== m) }) })),
  ];
  const cur = currencyForMarket(MARKET);
  if (state.min != null || state.max != null)
    chips.push({
      label: `${state.min != null ? formatMoney(state.min * 100, cur) : 'Any'} to ${state.max != null ? formatMoney(state.max * 100, cur) : 'any'}`,
      remove: () => update({ ...state, min: undefined, max: undefined }),
    });
  if (state.minDiscount) chips.push({ label: `${state.minDiscount}% off or more`, remove: () => update({ ...state, minDiscount: undefined }) });
  if (state.inStock) chips.push({ label: 'In stock', remove: () => update({ ...state, inStock: false }) });

  const typeLinks = category ? typesByCategory.get(category.categoryId) ?? [] : [];

  if (categoryUnknown)
    return (
      <EmptyState icon={SearchX} title="We couldn't find that category" text="It may have been renamed or removed." action={<ButtonLink to="/shop">Browse all products</ButtonLink>} className="py-24" />
    );

  return (
    <div className="container-page py-6 sm:py-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, ...(mode === 'category' ? [{ label: title }] : mode === 'search' ? [{ label: 'Search' }] : [{ label: 'All products' }])]} />

      <header className="mb-6 mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h-display text-3xl sm:text-4xl">{title}</h1>
          {mode === 'category' && category?.description && <p className="mt-2 max-w-2xl text-base text-ink-soft">{category.description}</p>}
          {!loading && !error && <p className="tabular mt-2 text-sm text-ink-mute">{plural(filtered.length, 'product')}</p>}
        </div>
        <div className="hidden items-center gap-2 lg:flex">
          <label htmlFor="sort" className="text-sm text-ink-soft">Sort by</label>
          <select id="sort" className="input w-52" value={state.sort} onChange={(e) => update({ ...state, sort: e.target.value as ListingState['sort'] })}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </header>

      {typeLinks.length > 0 && (
        <ul className="mb-6 flex flex-wrap gap-2" aria-label="Types">
          {typeLinks.map((t) => {
            const on = state.types.includes(t.slug);
            return (
              <li key={t.productTypeId}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => update({ ...state, types: on ? state.types.filter((x) => x !== t.slug) : [...state.types, t.slug] })}
                  className={`h-9 rounded-md border px-3 text-base transition-colors duration-150 ${on ? 'border-ink bg-ink text-white' : 'border-edge text-ink hover:border-ink hover:bg-raised'}`}
                >
                  {t.productTypeName ?? t.typeName ?? t.name ?? t.slug}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-medium">Filters</h2>
              {nFilters > 0 && <button type="button" onClick={clearAll} className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink">Clear all</button>}
            </div>
            <ProductFilters facets={facets} state={state} market={MARKET} onChange={update} />
          </div>
        </aside>

        <div className="min-w-0">
          {chips.length > 0 && (
            <ul className="mb-5 flex flex-wrap items-center gap-2" aria-label="Active filters">
              {chips.map((c) => (
                <li key={c.label}>
                  <button type="button" onClick={c.remove} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-raised pl-3 pr-2 text-sm text-ink transition-colors duration-150 hover:bg-sunken">
                    {c.label}
                    <X size={14} strokeWidth={1.5} aria-label="Remove filter" />
                  </button>
                </li>
              ))}
              <li><button type="button" onClick={clearAll} className="px-2 text-sm text-ink-soft underline underline-offset-4 hover:text-ink">Clear all</button></li>
            </ul>
          )}

          {loading ? (
            <ProductGridSkeleton count={8} columns={3} />
          ) : error ? (
            <ErrorState title="We couldn't load products" message={error} onRetry={mode === 'search' ? () => setRetry((n) => n + 1) : catalog.reload} />
          ) : mode === 'search' && !q ? (
            <EmptyState icon={SearchX} title="Search CosmicLife" text="Type a product name in the search bar." />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title={nFilters ? 'No products match these filters' : mode === 'search' ? `Nothing found for “${q}”` : 'No products here yet'}
              text={nFilters ? 'Try removing a filter.' : mode === 'search' ? 'Check the spelling or try a shorter word.' : 'Check back soon.'}
              action={nFilters ? <Button variant="secondary" onClick={clearAll}>Clear filters</Button> : <Link to="/shop" className="link text-base">Browse all products</Link>}
            />
          ) : (
            <>
              <ProductGrid products={filtered.slice(0, visible)} columns={3} className="xl:grid-cols-4" />
              {more && (
                <div ref={sentinel} className="mt-10 flex justify-center">
                  <Button variant="secondary" onClick={() => setVisible((v) => v + PAGE)}>Show more</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter / sort bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 border-t border-line bg-paper lg:hidden">
        <button type="button" onClick={() => setFilterOpen(true)} className="flex h-12 items-center justify-center gap-2 text-base font-medium text-ink">
          <SlidersHorizontal size={18} strokeWidth={1.5} aria-hidden="true" />
          Filter{nFilters > 0 && <span className="tabular text-copper">({nFilters})</span>}
        </button>
        <label className="relative flex h-12 items-center justify-center border-l border-line text-base font-medium text-ink">
          <span className="pointer-events-none">Sort</span>
          <select aria-label="Sort by" value={state.sort} onChange={(e) => update({ ...state, sort: e.target.value as ListingState['sort'] })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0">
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      </div>
      <div className="h-12 lg:hidden" aria-hidden="true" />

      <Drawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filters"
        side="bottom"
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={clearAll} disabled={!nFilters}>Clear all</Button>
            <Button className="flex-1" onClick={() => setFilterOpen(false)}>Show {plural(filtered.length, 'product')}</Button>
          </div>
        }
      >
        <div className="p-4">
          <ProductFilters facets={facets} state={state} market={MARKET} onChange={update} />
        </div>
      </Drawer>
    </div>
  );
}

export { categorySlug };
