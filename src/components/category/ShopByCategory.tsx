import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { CategoryCard } from "./CategoryCard";
import type { Category } from "@/types";

/** Every category card shares one aspect ratio and one responsive grid track. */
export function ShopByCategory({ categories }: { categories: Category[] }) {
  if (!categories.length) return null;

  return (
    <section aria-labelledby="categories-title" className="bg-white py-section">
      <div className="container-site">
        <Reveal>
          <SectionHeading
            eyebrow="Explore"
            title={<span id="categories-title">Shop by category</span>}
            intro="Discover products across the collections, with every category sourced from the live catalogue."
          />
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-6">
          {categories.map((category, index) => (
            <Reveal key={category.slug} delay={(index % 6) * 0.035}>
              <CategoryCard category={category} sizes="(min-width: 1280px) 16vw, (min-width: 768px) 30vw, 46vw" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
