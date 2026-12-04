import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '@/types/api';
import { ProductCard } from './ProductCard';

interface Props {
  title: string;
  products: Product[];
  viewAllTo?: string;
  aside?: ReactNode;
}

/** A horizontally scrolling row of product cards with a section heading. */
export function ProductRail({ title, products, viewAllTo }: Props) {
  const scroller = useRef<HTMLUListElement>(null);
  if (!products.length) return null;
  const scroll = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.85, behavior: 'smooth' });

  return (
    <section className="py-8 sm:py-12" aria-label={title}>
      <div className="container-page">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="h-display text-2xl sm:text-3xl">{title}</h2>
          <div className="flex items-center gap-1">
            {viewAllTo && (
              <Link to={viewAllTo} className="mr-2 text-sm font-medium text-ink underline decoration-ink/30 underline-offset-4 transition-colors duration-150 hover:decoration-ink">
                View all
              </Link>
            )}
            <button type="button" onClick={() => scroll(-1)} aria-label={`Scroll ${title} back`} className="hidden h-9 w-9 items-center justify-center rounded-full border border-line text-ink-soft transition-colors duration-150 hover:border-ink hover:text-ink md:flex">
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => scroll(1)} aria-label={`Scroll ${title} forward`} className="hidden h-9 w-9 items-center justify-center rounded-full border border-line text-ink-soft transition-colors duration-150 hover:border-ink hover:text-ink md:flex">
              <ChevronRight size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>
        <ul ref={scroller} className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden">
          {products.map((p, i) => (
            <li key={p.productId} className="w-[46%] shrink-0 snap-start sm:w-[30%] lg:w-[23%] xl:w-[19%]">
              <ProductCard product={p} priority={i < 3} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
