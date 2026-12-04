import { useMemo } from 'react';
import { useBanners } from '@/features/banners/useBanners';
import { useCatalog } from '@/features/products/useCatalog';
import { useRecentlyViewed } from '@/features/products/useRecentlyViewed';
import { categorySlug, useTaxonomy } from '@/features/categories/useTaxonomy';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { CategoryTiles } from '@/components/home/CategoryTiles';
import { PromoSplit } from '@/components/home/PromoSplit';
import { ProductRail } from '@/components/product/ProductRail';
import { ProductGridSkeleton } from '@/components/product/ProductGrid';
import { ErrorState } from '@/components/common/Feedback';
import { MARKET } from '@/utils/env';
import { unitPrice } from '@/utils/pricing';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { BannerPlacement } from '@/types/api';

// Banner slots that are rendered as promo splits, in page order. Slots with no live banner render nothing.
const PROMO_ORDER: BannerPlacement[] = ['CATEGORY', 'SPLIT_ATTAR', 'SPLIT_PERFUME', 'GIFTING', 'BUILD_YOUR_BOX', 'FRAGRANCE_DISCOVERY', 'JOURNAL'];

export default function HomePage() {
  useDocumentTitle();
  const { forPlacement } = useBanners();
  const { products, status, error, reload } = useCatalog();
  const { categories } = useTaxonomy();
  const recentIds = useRecentlyViewed((s) => s.ids);

  // "New" is the most recently added (the catalogue arrives newest first). "Offers" is the
  // biggest real discounts. The backend exposes no sales data, so there is no "best seller" list.
  const newest = useMemo(() => products.slice(0, 12), [products]);
  const offers = useMemo(
    () => products.filter((p) => unitPrice(p, MARKET).discount > 0).sort((a, b) => unitPrice(b, MARKET).discount - unitPrice(a, MARKET).discount).slice(0, 12),
    [products],
  );
  const perCategory = useMemo(
    () =>
      categories
        .map((c) => ({ c, items: products.filter((p) => p.categoryId === c.categoryId).slice(0, 12) }))
        .filter((x) => x.items.length >= 2),
    [categories, products],
  );
  const recent = useMemo(() => recentIds.map((id) => products.find((p) => p.productId === id)).filter((p): p is NonNullable<typeof p> => !!p).slice(0, 8), [recentIds, products]);

  const promos = PROMO_ORDER.flatMap((placement) => forPlacement(placement));

  return (
    <>
      <HeroCarousel banners={forPlacement('HERO')} />
      <CategoryTiles />

      {status === 'loading' || status === 'idle' ? (
        <div className="container-page py-10">
          <ProductGridSkeleton count={4} />
        </div>
      ) : status === 'error' ? (
        <ErrorState title="We couldn't load the products" message={error} onRetry={reload} />
      ) : (
        <>
          <ProductRail title="New arrivals" products={newest} viewAllTo="/shop" />
          {promos[0] && <PromoSplit banner={promos[0]} />}
          {offers.length > 0 && <ProductRail title="Offers" products={offers} viewAllTo="/shop?sort=discount" />}
          {promos.slice(1).map((b, i) => (
            <PromoSplit key={b.bannerId} banner={b} flip={i % 2 === 0} />
          ))}
          {perCategory.map(({ c, items }) => (
            <ProductRail key={c.categoryId} title={c.categoryName} products={items} viewAllTo={`/c/${categorySlug(c)}`} />
          ))}
          <ProductRail title="Recently viewed" products={recent} />
        </>
      )}
    </>
  );
}
