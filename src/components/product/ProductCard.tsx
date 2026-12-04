import { Link } from 'react-router-dom';
import { ImageOff } from 'lucide-react';
import type { Product } from '@/types/api';
import { MARKET } from '@/utils/env';
import { primaryImage, stockOf, unitPrice } from '@/utils/pricing';
import { HangTag } from '@/components/common/HangTag';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { WishlistButton } from './WishlistButton';

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const img = primaryImage(product);
  const second = [...(product.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder).map((i) => i.imageUrl).find((u) => u && u !== img);
  const stock = stockOf(product);
  const { discount } = unitPrice(product, MARKET);
  const label = product.productTypeName || product.categoryName;

  return (
    <article className="group relative">
      <Link to={`/product/${product.slug}`} className="block rounded-lg focus-visible:outline-offset-4" aria-label={product.name}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-raised">
          {img ? (
            <>
              <img
                src={img}
                alt=""
                loading={priority ? 'eager' : 'lazy'}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ease-cosmic"
              />
              {second && (
                <img
                  src={second}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 ease-cosmic group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-ink-mute">
              <ImageOff size={28} strokeWidth={1.25} aria-hidden="true" />
              <span className="sr-only">No image</span>
            </div>
          )}
          <div className="absolute left-2 top-2">
            {stock <= 0 ? <HangTag tone="muted">Sold out</HangTag> : discount > 0 ? <HangTag tone="accent">{discount}% off</HangTag> : null}
          </div>
          {stock > 0 && stock <= 5 && (
            <div className="absolute bottom-2 left-2">
              <HangTag tone="muted">Only {stock} left</HangTag>
            </div>
          )}
        </div>
        <div className="mt-3 space-y-1">
          {label && <p className="truncate text-sm text-ink-mute">{label}</p>}
          <h3 className="line-clamp-2 text-base text-ink">{product.name}</h3>
          <PriceDisplay product={product} size="md" showPercent={false} />
        </div>
      </Link>
      <div className="absolute right-2 top-2">
        <WishlistButton productId={product.productId} productName={product.name} />
      </div>
    </article>
  );
}
