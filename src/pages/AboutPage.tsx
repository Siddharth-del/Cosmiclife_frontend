import { Backdrop } from "@/components/ui/Backdrop";
import { MaskLines, Reveal } from "@/components/ui/Reveal";
import { site } from "@/lib/site";
import { usePageMeta } from "@/hooks/usePageMeta";
import { getCategories } from "@/lib/catalog";
import { CategoryCard } from "@/components/category/CategoryCard";
import { useLoaderData } from "react-router";

export async function loader() {
  try {
    return { categories: await getCategories() };
  } catch {
    return { categories: [] };
  }
}

const process = [
  { title: "Sourcing", body: "Oud, saffron, rose and sandalwood are chosen from growers and distillers we visit, and every lot is smelled before it is accepted." },
  { title: "Composition", body: "Each formula is written and rewritten over months, tested on skin in Indian heat and humidity, not only on paper strips." },
  { title: "Maturation", body: "Perfumes rest for several weeks after blending so their materials can marry. Attars are aged longer still." },
  { title: "Bottling", body: "Filled, capped and checked by hand in small batches, then packed in boxes made to be kept." },
];

export default function AboutPage() {
  const { categories } = useLoaderData<typeof loader>();
  usePageMeta("Our Story", site.description);

  return (
    <>
      <section className="relative overflow-hidden bg-espresso-deep text-ivory">
        <div className="relative aspect-[4/5] max-h-[82vh] w-full sm:aspect-[16/9]">
          <Backdrop glow="right" />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso-deep/90 via-espresso-deep/25 to-transparent" />
          <div className="container-site absolute inset-x-0 bottom-0 pb-12 md:pb-20">
            <p className="eyebrow text-gold-soft">Our story</p>
            <h1 className="mt-5 text-display-lg font-light uppercase">
              <MaskLines lines={["Two worlds,", "one house"]} delay={0.3} />
            </h1>
          </div>
        </div>
      </section>

      <section className="bg-ivory py-section">
        <div className="container-site grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-24">
          <Reveal>
            <p className="font-display text-[clamp(1.8rem,3.2vw,2.8rem)] font-light leading-[1.2]">
              {site.name} began with a simple question: why should a modern perfume and a centuries-old attar live in different shops, for different people?
            </p>
          </Reveal>
          <Reveal delay={0.1} className="space-y-5 text-[1rem] leading-relaxed text-ink-muted">
            <p>We grew up with attar dabbed on wrists before weddings and Eid prayers, with sandalwood in temples and rose water in kitchens. We also fell for the clean architecture of contemporary perfumery.</p>
            <p>So we built one house with two worlds. Our attars keep the materials and rituals of Indian and Arabian tradition. Our perfumes speak a modern language, made for offices, cities and evenings out. What connects them is quality of material and patience in the making.</p>
          </Reveal>
        </div>
      </section>

      {categories.length > 0 && (
        <section aria-label="Explore our categories" className="container-site grid grid-cols-1 gap-3 py-3 sm:grid-cols-2">
          {categories.map((category) => (
            <CategoryCard key={category.slug} category={category} className="aspect-[4/5]" sizes="(min-width: 640px) 50vw, 100vw" />
          ))}
        </section>
      )}

      <section className="bg-sand py-section">
        <div className="container-site">
          <Reveal>
            <p className="eyebrow text-gold-deep">How we make fragrance</p>
            <h2 className="mt-4 text-display-md uppercase">From material to bottle</h2>
          </Reveal>
          <ol className="mt-14 grid grid-cols-1 gap-px bg-[rgba(40,44,63,0.14)] sm:grid-cols-2 lg:grid-cols-4">
            {process.map((p, i) => (
              <li key={p.title} className="bg-sand p-7 pt-8">
                <span className="font-display text-[3rem] font-light italic leading-none text-gold-deep/70">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 font-display text-[1.7rem] uppercase">{p.title}</h3>
                <p className="mt-3 text-[0.9rem] text-ink-muted">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
