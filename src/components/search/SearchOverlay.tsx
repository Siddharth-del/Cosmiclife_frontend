import Link from "@/components/ui/Link";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useUI } from "@/store/ui";
import { Sheet } from "@/components/ui/Sheet";
import { searchProducts, searchSuggestions } from "@/lib/scent";
import { formatPrice } from "@/lib/format";
import { useCatalog } from "@/components/layout/CatalogProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductPhoto } from "@/components/products/ProductPhoto";

export function SearchOverlay() {
  const open = useUI((s) => s.searchOpen);
  const close = useUI((s) => s.closeSearch);
  const [q, setQ] = useState("");
  const products = useCatalog();
  const results = useMemo(() => searchProducts(products, q), [products, q]);
  const suggestions = useMemo(() => searchSuggestions(products), [products, q]);

  return (
    <Sheet open={open} onClose={close} side="top" label="Search" className="bg-white">
      <div className="container-site flex items-center gap-3 border-b border-hair py-4 sm:gap-4 sm:py-5">
        <Search className="h-5 w-5 shrink-0 text-ink-muted" strokeWidth={1.7} />
        <input
          data-autofocus
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products and categories"
          aria-label="Search products and categories"
          className="h-11 min-w-0 flex-1 bg-transparent font-sans text-base outline-none placeholder:text-ink-faint/70 sm:text-lg"
        />
        {q && (
          <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="flex h-10 w-10 items-center justify-center text-ink-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        )}
        <button type="button" onClick={close} aria-label="Close search" className="flex h-10 w-10 items-center justify-center text-ink-muted hover:text-ink">
          <X className="h-5 w-5" strokeWidth={1.6} />
        </button>
      </div>
      <div className="max-h-[min(70vh,42rem)] flex-1 overflow-y-auto overscroll-contain pb-10 pt-6">
        <div className="container-site">
          {!q && suggestions.length > 0 && (
            <div>
              <p className="mb-3 font-sans text-xs font-semibold text-ink-muted">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => setQ(s)} className="min-h-10 border border-[#E2E3E7] bg-[#F5F5F6] px-3.5 py-2 font-sans text-sm text-ink transition-colors hover:border-espresso hover:bg-white">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {q && results.length === 0 && <EmptyState title="No matches found" body={`Nothing found for “${q}”. Try a product name or a category.`} />}
          {results.length > 0 && (
            <div className="mt-1">
              <p className="mb-4 font-sans text-xs font-semibold text-ink-muted" aria-live="polite">{results.length} matching {results.length === 1 ? "product" : "products"}</p>
              <ul className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                {results.slice(0, 9).map((p) => (
                  <li key={p.id}>
                    <Link href={`/products/${p.slug}`} onClick={close} className="group flex items-center gap-3">
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-sand sm:h-24 sm:w-20">
                        <ProductPhoto src={p.images[0]?.src} alt={p.name} sizes="80px" compact className="transition-transform duration-300 group-hover:scale-[1.03]" />
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-2 font-sans text-sm font-semibold leading-snug text-ink group-hover:text-gold-deep">{p.name}</p>
                        <p className="mt-1 truncate text-xs text-ink-muted">{p.categoryName || p.productTypeName || p.family}</p>
                        <p className="mt-1.5 text-sm font-semibold text-ink tabular">
                          {p.variants.length > 1 && <span className="mr-1 text-xs font-normal text-ink-faint">From</span>}
                          {formatPrice(Math.min(...p.variants.map((v) => v.price)))}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Sheet>
  );
}
