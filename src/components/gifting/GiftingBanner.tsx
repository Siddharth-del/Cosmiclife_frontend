import { Backdrop } from "@/components/ui/Backdrop";
import Link from "@/components/ui/Link";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types";

export function GiftingBanner({ sets }: { sets: Product[] }) {
  if (!sets.length) return null;
  return (
    <section aria-labelledby="gifting-title" className="grain relative overflow-hidden bg-espresso-deep text-ivory">
      <div className="relative md:flex md:min-h-[26rem] md:items-center">
        <div className="relative hidden md:absolute md:inset-0 md:block">
          <Backdrop glow="right" />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso-deep via-transparent to-transparent md:bg-gradient-to-r md:from-espresso-deep md:via-espresso-deep/55 md:to-transparent" />
        </div>
        <div className="container-site relative z-[2] py-8 md:py-12">
          <Reveal className="max-w-md">
            <p className="eyebrow flex items-center gap-3 text-gold-soft">
              <span aria-hidden className="h-px w-10 bg-gold-soft/60" />
              Gifting
            </p>
            <h2 id="gifting-title" className="mt-4 font-display text-[clamp(2rem,7vw,3.6rem)] font-light uppercase leading-none text-gold-soft">
              Discover
              <br />
              <em className="font-light italic text-ivory">luxury</em>
            </h2>
            <p className="mt-4 text-[0.95rem] text-ivory/80">Thoughtful pieces worth giving. Start with the newest arrivals from the house.</p>
            <ButtonLink href="/collections/new-arrivals" variant="gold" size="lg" arrow className="mt-6">
              Shop new arrivals
            </ButtonLink>
            <ul className="mt-6 grid gap-px border-t border-hair-light">
              {sets.slice(0, 3).map((s) => (
                <li key={s.id}>
                  <Link href={`/products/${s.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-hair-light py-3 text-[0.85rem] transition-colors hover:text-gold-soft">
                    <span className="font-display text-[1.15rem] uppercase tracking-[0.04em]">{s.name}</span>
                    <span className="tabular text-ivory/60 group-hover:text-gold-soft">{formatPrice(s.variants[0].price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
