import { useMemo, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import type { Category, Gender } from '@/types/api';
import { categorySlug, typeName, useTaxonomy } from '@/features/categories/useTaxonomy';
import { useCatalog } from '@/features/products/useCatalog';
import { humanize } from '@/utils/format';
import { cn } from '@/utils/cn';

interface Facet {
  genders: Gender[];
  families: string[];
}

const linkClass = 'block rounded py-1.5 text-base text-ink-soft transition-colors duration-150 hover:text-ink';

/** Top navigation. Every item and every column comes from backend data (categories, types, products). */
export function MegaMenu() {
  const { categories, typesByCategory } = useTaxonomy();
  const { products } = useCatalog();
  const [openId, setOpenId] = useState<number | null>(null);
  const timer = useRef<number>();

  // Which genders / fragrance families really exist inside each category.
  const facets = useMemo(() => {
    const map = new Map<number, Facet>();
    for (const p of products) {
      if (p.categoryId == null) continue;
      const f = map.get(p.categoryId) ?? { genders: [], families: [] };
      if (p.gender && !f.genders.includes(p.gender)) f.genders.push(p.gender);
      const fam = p.fragranceFamily?.toUpperCase();
      if (fam && !f.families.includes(fam)) f.families.push(fam);
      map.set(p.categoryId, f);
    }
    return map;
  }, [products]);

  const open = (id: number) => {
    window.clearTimeout(timer.current);
    setOpenId(id);
  };
  const closeSoon = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpenId(null), 120);
  };

  const itemClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative flex h-16 items-center px-3 text-base transition-colors duration-150',
      "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-copper after:opacity-0 after:transition-opacity after:duration-150 after:content-['']",
      isActive ? 'text-ink after:opacity-100' : 'text-ink-soft hover:text-ink hover:after:opacity-100',
    );

  return (
    <nav aria-label="Shop" className="hidden lg:block" onMouseLeave={closeSoon}>
      <ul className="flex items-center">
        {categories.map((c) => {
          const slug = categorySlug(c);
          const types = typesByCategory.get(c.categoryId) ?? [];
          const f = facets.get(c.categoryId);
          const hasPanel = types.length > 0 || (f?.genders.length ?? 0) > 0 || (f?.families.length ?? 0) > 0 || !!c.iconImage;
          const isOpen = openId === c.categoryId && hasPanel;
          return (
            <li
              key={c.categoryId}
              onMouseEnter={() => open(c.categoryId)}
              onFocus={() => open(c.categoryId)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) closeSoon();
              }}
              onKeyDown={(e) => e.key === 'Escape' && setOpenId(null)}
            >
              <NavLink to={`/c/${slug}`} className={itemClass} aria-expanded={hasPanel ? isOpen : undefined} onClick={() => setOpenId(null)}>
                {c.categoryName}
              </NavLink>
              {isOpen && <Panel category={c} slug={slug} types={types.map((t) => ({ slug: t.slug, name: typeName(t) }))} facet={f} onNavigate={() => setOpenId(null)} />}
            </li>
          );
        })}
        {categories.length > 0 && (
          <li>
            <NavLink to="/shop?sort=discount" className={itemClass} onClick={() => setOpenId(null)}>
              Offers
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  );
}

function Panel({
  category,
  slug,
  types,
  facet,
  onNavigate,
}: {
  category: Category;
  slug: string;
  types: Array<{ slug: string; name: string }>;
  facet?: Facet;
  onNavigate: () => void;
}) {
  const base = `/c/${slug}`;
  return (
    <div className="absolute inset-x-0 top-full z-40 animate-rise border-b border-t border-line bg-paper shadow-float">
      <div className="container-page grid grid-cols-12 gap-8 py-8">
        <div className="col-span-8 grid grid-cols-3 gap-8">
          {types.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-medium text-ink">Shop by type</h3>
              <ul>
                {types.map((t) => (
                  <li key={t.slug}>
                    <Link to={`${base}?type=${encodeURIComponent(t.slug)}`} onClick={onNavigate} className={linkClass}>
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {facet && facet.genders.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-medium text-ink">Shop for</h3>
              <ul>
                {facet.genders.map((g) => (
                  <li key={g}>
                    <Link to={`${base}?gender=${g}`} onClick={onNavigate} className={linkClass}>
                      {humanize(g)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {facet && facet.families.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-medium text-ink">Fragrance family</h3>
              <ul>
                {facet.families.map((fam) => (
                  <li key={fam}>
                    <Link to={`${base}?family=${fam}`} onClick={onNavigate} className={linkClass}>
                      {humanize(fam)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="col-span-3">
            <Link to={base} onClick={onNavigate} className="text-base font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
              View all {category.categoryName}
            </Link>
          </div>
        </div>
        {category.iconImage && (
          <Link to={base} onClick={onNavigate} className="col-span-4 flex items-center gap-4 rounded-lg bg-raised p-3" tabIndex={-1} aria-hidden="true">
            <img src={category.iconImage} alt="" className="h-28 w-28 shrink-0 rounded-md object-cover" loading="lazy" />
            {category.description && <p className="line-clamp-4 text-sm text-ink-soft">{category.description}</p>}
          </Link>
        )}
      </div>
    </div>
  );
}
