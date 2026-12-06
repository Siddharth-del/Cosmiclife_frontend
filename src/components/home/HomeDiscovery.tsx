import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductCarousel } from "@/components/products/ProductCarousel";
import { ShopByCategory } from "@/components/category/ShopByCategory";
import Link from "@/components/ui/Link";
import { soldOutLast } from "@/lib/catalog";
import type { Category, Product } from "@/types";

/** Homepage discovery surfaces are built exclusively from the live catalogue. */
export function HomeDiscovery({ categories, products }: { categories: Category[]; products: Product[] }) {
  const arrivals = soldOutLast([...products].sort((a, b) => b.productId - a.productId)).slice(0, 10);

  return (
    <>
      {categories.length > 0 && <ShopByCategory categories={categories} />}

      {arrivals.length > 0 && (
        <section aria-labelledby="new-arrivals-title" className="overflow-hidden bg-ivory py-8 md:py-12">
          <div className="container-site">
            <Reveal>
              <SectionHeading
                eyebrow="Fresh from Cosmic Life"
                title={<span id="new-arrivals-title">Just arrived</span>}
                intro="Discover the latest additions to the collection."
                action={
                  <Link href="/collections/new-arrivals" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:text-gold-deep">
                    Explore all <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </Link>
                }
              />
            </Reveal>
            <div className="mt-6 md:mt-8">
              <ProductCarousel label="New arrivals">
                {arrivals.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index < 2} />
                ))}
              </ProductCarousel>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
