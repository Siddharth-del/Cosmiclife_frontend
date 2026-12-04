import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { PackageX, ShoppingBag } from 'lucide-react';
import { useCatalog } from '@/features/products/useCatalog';
import { useRecentlyViewed } from '@/features/products/useRecentlyViewed';
import { useAuth } from '@/features/auth/useAuth';
import { useCart } from '@/features/cart/useCart';
import { categorySlug, useTaxonomy } from '@/features/categories/useTaxonomy';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Button, ButtonLink } from '@/components/common/Button';
import { EmptyState, ErrorState, Skeleton } from '@/components/common/Feedback';
import { HangTag } from '@/components/common/HangTag';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { ImageGallery } from '@/components/product/ImageGallery';
import { ProductRail } from '@/components/product/ProductRail';
import { WishlistButton } from '@/components/product/WishlistButton';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { toast } from '@/store/ui';
import { galleryImages, maxQuantity, stockOf } from '@/utils/pricing';
import { humanize, slugify } from '@/utils/format';

export default function ProductDetailPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { products, byId, status, error, reload } = useCatalog();
  const { categories } = useTaxonomy();
  const user = useAuth((s) => s.user);
  const addToCart = useCart((s) => s.add);
  const busy = useCart((s) => s.busy);
  const cartProducts = useCart((s) => s.cart?.products);
  const view = useRecentlyViewed((s) => s.view);
  const recentIds = useRecentlyViewed((s) => s.ids);
  const [qty, setQty] = useState(1);
  const [buying, setBuying] = useState(false);

  // No GET-by-id endpoint exists, so the product is resolved from the catalogue by slug (or numeric id).
  const product = useMemo(() => {
    const s = slug.toLowerCase();
    return products.find((p) => p.slug?.toLowerCase() === s) ?? (/^\d+$/.test(s) ? byId.get(Number(s)) : undefined);
  }, [products, byId, slug]);

  useDocumentTitle(product?.name);
  useEffect(() => {
    if (product) view(product.productId);
    setQty(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.productId]);

  const related = useMemo(() => {
    if (!product) return [];
    const same = products.filter((p) => p.productId !== product.productId && p.categoryId === product.categoryId);
    return [...same.filter((p) => p.productTypeId === product.productTypeId), ...same.filter((p) => p.productTypeId !== product.productTypeId)].slice(0, 12);
  }, [products, product]);
  const recent = useMemo(
    () => recentIds.filter((id) => id !== product?.productId).map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => !!p && p.active !== false).slice(0, 8),
    [recentIds, byId, product],
  );

  if (status === 'idle' || status === 'loading')
    return (
      <div className="container-page grid gap-10 py-8 md:grid-cols-2" aria-busy="true">
        <Skeleton className="aspect-[4/5] w-full rounded-lg" />
        <div className="space-y-4"><Skeleton className="h-4 w-1/4" /><Skeleton className="h-9 w-3/4" /><Skeleton className="h-7 w-1/3" /><Skeleton className="h-12 w-full" /></div>
      </div>
    );
  if (status === 'error') return <ErrorState title="We couldn't load this product" message={error} onRetry={reload} />;
  if (!product)
    return <EmptyState icon={PackageX} title="This product isn't available" text="It may have been removed, or it isn't sold in your region." action={<ButtonLink to="/shop">Browse all products</ButtonLink>} className="py-24" />;

  const stock = stockOf(product);
  const max = maxQuantity(product);
  const inCart = Number(cartProducts?.find((p) => p.productId === product.productId)?.quantity ?? 0);
  const room = Math.max(max - Number(inCart), 0);
  const images = galleryImages(product);
  const catSlug = product.categorySlug ?? (product.categoryName ? slugify(product.categoryName) : '');
  const cat = categories.find((c) => c.categoryId === product.categoryId);
  const adding = busy.includes(product.productId);

  const requireLogin = () => {
    toast.info('Sign in to add items to your cart');
    navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
  };

  const onAdd = async (): Promise<boolean> => {
    if (!user) return requireLogin(), false;
    const ok = await addToCart(product.productId, Math.min(qty, Math.max(room, 1)));
    if (ok) toast.success('Added to your cart', { label: 'View cart', to: '/cart' });
    return ok;
  };

  const onBuyNow = async () => {
    if (!user) return requireLogin();
    setBuying(true);
    // Checkout works on the whole cart (there is no single-item checkout), so this adds the item then opens checkout.
    const ok = room > 0 ? await addToCart(product.productId, Math.min(qty, room)) : true;
    setBuying(false);
    if (ok) navigate('/checkout');
  };

  const specs: Array<[string, string]> = [
    ['Category', product.categoryName ?? ''],
    ['Type', product.productTypeName ?? ''],
    ['For', humanize(product.gender)],
    ['Fragrance family', humanize(product.fragranceFamily)],
    ['Material', humanize(product.material)],
  ].filter(([, v]) => v) as Array<[string, string]>;

  return (
    <>
      <div className="container-page py-6 sm:py-8">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            ...(product.categoryName ? [{ label: product.categoryName, to: `/c/${cat ? categorySlug(cat) : catSlug}` }] : []),
            ...(product.productTypeName && product.productTypeSlug ? [{ label: product.productTypeName, to: `/c/${cat ? categorySlug(cat) : catSlug}?type=${product.productTypeSlug}` }] : []),
            { label: product.name },
          ]}
        />

        <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-14">
          <ImageGallery images={images} alt={product.name} />

          <div className="md:sticky md:top-24 md:self-start">
            {(product.productTypeName || product.categoryName) && <p className="text-base text-ink-mute">{product.productTypeName ?? product.categoryName}</p>}
            <h1 className="h-display mt-1 text-3xl sm:text-4xl">{product.name}</h1>
            <PriceDisplay product={product} size="lg" showSavings className="mt-4" />

            <div className="mt-4 flex items-center gap-2">
              {stock <= 0 ? <HangTag tone="muted">Sold out</HangTag> : stock <= 5 ? <HangTag tone="muted">Only {stock} left</HangTag> : <span className="text-sm text-positive">In stock</span>}
            </div>

            {stock > 0 && (
              <div className="mt-6 flex items-center gap-4">
                <QuantityStepper value={qty} max={Math.max(room, 1)} onChange={setQty} />
                {inCart > 0 && <p className="text-sm text-ink-mute">{inCart} already in your cart</p>}
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button variant="accent" size="lg" onClick={onAdd} loading={adding && !buying} disabled={stock <= 0 || room <= 0}>
                <ShoppingBag size={18} strokeWidth={1.5} aria-hidden="true" />
                {stock <= 0 ? 'Sold out' : room <= 0 ? 'Maximum in cart' : 'Add to cart'}
              </Button>
              <Button variant="primary" size="lg" onClick={onBuyNow} loading={buying} disabled={stock <= 0}>
                Buy now
              </Button>
            </div>
            <WishlistButton productId={product.productId} productName={product.name} variant="button" className="mt-3 w-full" />
            {stock > 0 && max >= 10 && <p className="mt-3 text-sm text-ink-mute">Up to 10 per order. Shipping is calculated at checkout.</p>}

            {product.description && (
              <section className="mt-8 border-t border-line pt-6" aria-labelledby="desc">
                <h2 id="desc" className="mb-2 text-lg font-medium">About this product</h2>
                <p className="whitespace-pre-line text-base text-ink-soft">{product.description}</p>
              </section>
            )}
            {specs.length > 0 && (
              <section className="mt-6 border-t border-line pt-6" aria-labelledby="spec">
                <h2 id="spec" className="mb-3 text-lg font-medium">Details</h2>
                <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-base">
                  {specs.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-ink-mute">{k}</dt>
                      <dd className="text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        </div>
      </div>

      <ProductRail title="More like this" products={related} viewAllTo={cat ? `/c/${categorySlug(cat)}` : '/shop'} />
      <ProductRail title="Recently viewed" products={recent} />
    </>
  );
}
