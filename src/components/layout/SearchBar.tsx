import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import type { Product } from '@/types/api';
import { searchProducts } from '@/services/api/catalog.api';
import { useDebounce } from '@/hooks/useDebounce';
import { categorySlug, useTaxonomy } from '@/features/categories/useTaxonomy';
import { MARKET } from '@/utils/env';
import { isSellableIn, primaryImage } from '@/utils/pricing';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { cn } from '@/utils/cn';

interface Option {
  key: string;
  kind: 'category' | 'product' | 'all';
  href: string;
  label: string;
  product?: Product;
  image?: string | null;
}

export function SearchBar({ className, autoFocus, onDone }: { className?: string; autoFocus?: boolean; onDone?: () => void }) {
  const navigate = useNavigate();
  const listId = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const term = useDebounce(q.trim(), 250);
  const { categories } = useTaxonomy();

  useEffect(() => {
    if (term.length < 2) {
      setProducts([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    searchProducts(term, { limit: 8 })
      .then((list) => !cancelled && setProducts(list.filter((p) => isSellableIn(p, MARKET)).slice(0, 6)))
      .catch(() => !cancelled && setProducts([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [term]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const options = useMemo<Option[]>(() => {
    const typed = q.trim().toLowerCase();
    const cats = (typed.length >= 2 ? categories.filter((c) => c.categoryName.toLowerCase().includes(typed)) : categories).slice(0, 4);
    const out: Option[] = cats.map((c) => ({ key: `c${c.categoryId}`, kind: 'category', href: `/c/${categorySlug(c)}`, label: c.categoryName }));
    if (typed.length >= 2) {
      products.forEach((p) => out.push({ key: `p${p.productId}`, kind: 'product', href: `/product/${p.slug}`, label: p.name, product: p, image: primaryImage(p) }));
      out.push({ key: 'all', kind: 'all', href: `/search?q=${encodeURIComponent(q.trim())}`, label: `See all results for “${q.trim()}”` });
    }
    return out;
  }, [q, categories, products]);

  const go = (href: string) => {
    setOpen(false);
    setActive(-1);
    onDone?.();
    navigate(href);
  };

  const submit = () => {
    if (active >= 0 && options[active]) return go(options[active].href);
    if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % Math.max(options.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? options.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  };

  const showPanel = open && options.length > 0;
  const typing = q.trim().length >= 2;

  return (
    <div ref={wrap} className={cn('relative', className)} role="search">
      <Search size={18} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" aria-hidden="true" />
      <input
        type="search"
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={showPanel}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        aria-label="Search products"
        placeholder="Search"
        autoComplete="off"
        className="h-10 w-full rounded-md border border-transparent bg-raised pl-10 pr-9 text-base text-ink placeholder:text-ink-mute transition-colors duration-150 ease-cosmic hover:border-line focus:border-ink focus:bg-paper focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {q && (
        <button
          type="button"
          onClick={() => {
            setQ('');
            setProducts([]);
          }}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-mute hover:text-ink"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      )}

      {showPanel && (
        <ul id={listId} role="listbox" aria-label="Suggestions" className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] animate-rise overflow-y-auto rounded-lg border border-line bg-paper p-2 shadow-float">
          {!typing && <li role="presentation" className="px-3 pb-1 pt-2 text-sm text-ink-mute">Browse</li>}
          {typing && loading && products.length === 0 && <li role="presentation" className="px-3 py-2 text-sm text-ink-mute">Searching</li>}
          {options.map((o, i) => (
            <li key={o.key} role="presentation">
              <button
                type="button"
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(o.href)}
                className={cn('flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors duration-100', i === active ? 'bg-raised' : 'hover:bg-raised')}
              >
                {o.kind === 'product' && o.product ? (
                  <>
                    <span className="h-12 w-10 shrink-0 overflow-hidden rounded bg-raised">{o.image && <img src={o.image} alt="" className="h-full w-full object-cover" loading="lazy" />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base text-ink">{o.label}</span>
                      <PriceDisplay product={o.product} size="sm" />
                    </span>
                  </>
                ) : o.kind === 'category' ? (
                  <>
                    <Search size={16} strokeWidth={1.5} className="shrink-0 text-ink-mute" aria-hidden="true" />
                    <span className="flex-1 text-base text-ink">{o.label}</span>
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-base font-medium text-ink">{o.label}</span>
                    <ArrowRight size={16} strokeWidth={1.5} className="shrink-0 text-ink-mute" aria-hidden="true" />
                  </>
                )}
              </button>
            </li>
          ))}
          {typing && !loading && products.length === 0 && <li role="presentation" className="px-3 py-2 text-sm text-ink-mute">No products match “{q.trim()}”</li>}
        </ul>
      )}
    </div>
  );
}
