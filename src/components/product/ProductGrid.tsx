import type { Product } from '@/types/api';
import { Skeleton } from '@/components/common/Feedback';
import { cn } from '@/utils/cn';
import { ProductCard } from './ProductCard';

const COLS = {
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
} as const;

export function ProductGrid({ products, columns = 4, className }: { products: Product[]; columns?: keyof typeof COLS; className?: string }) {
  return (
    <ul className={cn('grid gap-x-4 gap-y-8 sm:gap-x-5', COLS[columns], className)}>
      {products.map((p, i) => (
        <li key={p.productId}>
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 8, columns = 4 }: { count?: number; columns?: keyof typeof COLS }) {
  return (
    <ul className={cn('grid gap-x-4 gap-y-8 sm:gap-x-5', COLS[columns])} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} className="space-y-3">
          <Skeleton className="aspect-[4/5] w-full rounded-lg" />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-1/2" />
        </li>
      ))}
    </ul>
  );
}
