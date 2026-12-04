import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, X } from 'lucide-react';
import { useCatalog } from '@/features/products/useCatalog';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { ProductGrid, ProductGridSkeleton } from '@/components/product/ProductGrid';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState, ErrorState } from '@/components/common/Feedback';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function WishlistPage() {
  useDocumentTitle('Wishlist');
  const ids = useWishlist((s) => s.ids);
  const remove = useWishlist((s) => s.remove);
  const { byId, status, error, reload } = useCatalog();
  const items = useMemo(() => ids.map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => !!p && p.active !== false), [ids, byId]);
  const gone = status === 'ready' ? ids.filter((id) => !byId.get(id) || byId.get(id)?.active === false) : [];

  return (
    <div className="container-page py-8">
      <h1 className="h-display text-3xl sm:text-4xl">Wishlist</h1>
      <p className="mt-2 text-sm text-ink-mute">Saved on this device.</p>
      <div className="mt-8">
        {status === 'loading' || status === 'idle' ? (
          <ProductGridSkeleton count={4} />
        ) : status === 'error' ? (
          <ErrorState message={error} onRetry={reload} />
        ) : items.length === 0 ? (
          <EmptyState icon={Heart} title="Nothing saved yet" text="Tap the heart on any product to keep it here." action={<ButtonLink to="/shop">Browse products</ButtonLink>} />
        ) : (
          <ProductGrid products={items} />
        )}
        {gone.length > 0 && (
          <p className="mt-8 flex flex-wrap items-center gap-2 text-sm text-ink-mute">
            {gone.length} saved {gone.length === 1 ? 'item is' : 'items are'} no longer available.
            <button type="button" onClick={() => gone.forEach(remove)} className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-ink">
              <X size={14} strokeWidth={1.5} aria-hidden="true" /> Remove
            </button>
            <Link to="/shop" className="underline underline-offset-4 hover:text-ink">Keep browsing</Link>
          </p>
        )}
      </div>
    </div>
  );
}
