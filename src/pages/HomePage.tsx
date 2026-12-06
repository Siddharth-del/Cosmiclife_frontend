import { HeroSection } from "@/components/hero/HeroSection";
import { HeroCarousel } from "@/components/hero/HeroCarousel";
import { CategoryShelves } from "@/components/category/CategoryShelves";
import { HomeDiscovery } from "@/components/home/HomeDiscovery";
import { Testimonials } from "@/components/testimonials/Testimonials";
import { WhyChooseUs } from "@/components/brand/WhyChooseUs";
import { CatalogEmpty, CatalogUnavailable } from "@/components/layout/CatalogUnavailable";
import { getBanners, getCategories, getProducts, getTestimonials } from "@/lib/catalog";
import { site } from "@/lib/site";
import { bannerSlides } from "@/lib/api/banners";
import { useLoaderData } from "react-router";
import { usePageMeta } from "@/hooks/usePageMeta";

export async function loader() {
  const [testimonials, banners] = await Promise.all([getTestimonials(), getBanners()]);
  try {
    const [products, categories] = await Promise.all([getProducts(), getCategories()]);
    return { products, categories, banners, testimonials, catalogError: null as string | null };
  } catch (e) {
    return { products: [], categories: [], banners, testimonials, catalogError: e instanceof Error ? e.message : "We couldn't load our products." };
  }
}

export default function HomePage() {
  const { products, categories, banners, testimonials, catalogError } = useLoaderData<typeof loader>();
  usePageMeta();
  const heroSlides = bannerSlides(banners.HERO);

  return (
    <>
      {heroSlides.length ? (
        <>
          <h1 className="sr-only">{site.name}: {site.tagline}</h1>
          <HeroCarousel slides={heroSlides} />
        </>
      ) : (
        <HeroSection />
      )}
      {catalogError ? (
        <section className="bg-sand">
          <div className="container-site py-section">
            <CatalogUnavailable message={catalogError} />
          </div>
        </section>
      ) : products.length === 0 ? (
        <section className="bg-sand">
          <div className="container-site py-section">
            <CatalogEmpty />
          </div>
        </section>
      ) : (
        <>
          <HomeDiscovery categories={categories} products={products} />
          <CategoryShelves categories={categories} products={products} />
        </>
      )}
      <Testimonials items={testimonials} products={products} />
      <WhyChooseUs />
    </>
  );
}
