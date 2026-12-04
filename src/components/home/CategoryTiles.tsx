import { Link } from 'react-router-dom';
import { ImageOff } from 'lucide-react';
import { categorySlug, useTaxonomy } from '@/features/categories/useTaxonomy';
import { Skeleton } from '@/components/common/Feedback';
import { plural } from '@/utils/format';

export function CategoryTiles() {
  const { categories, status } = useTaxonomy();
  if (status === 'ready' && !categories.length) return null;
  return (
    <section className="py-8 sm:py-12" aria-label="Shop by category">
      <div className="container-page">
        <h2 className="h-display mb-5 text-2xl sm:text-3xl">Shop by category</h2>
        {status !== 'ready' ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="aspect-[4/5]" />)}
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <li key={c.categoryId}>
                <Link to={`/c/${categorySlug(c)}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-raised">
                    {c.iconImage ? (
                      <img src={c.iconImage} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 ease-cosmic group-hover:scale-[1.03]" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-ink-mute">
                        <ImageOff size={28} strokeWidth={1.25} aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <h3 className="mt-3 text-lg text-ink">{c.categoryName}</h3>
                  {c.productCount != null && c.productCount > 0 && <p className="tabular text-sm text-ink-mute">{plural(c.productCount, 'product')}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
