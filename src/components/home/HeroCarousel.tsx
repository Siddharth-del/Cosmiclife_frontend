import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Banner } from '@/types/api';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { resolveLink } from '@/utils/links';
import { buttonClass } from '@/components/common/Button';
import { cn } from '@/utils/cn';
import { BannerLink } from './BannerLink';

interface Slide {
  key: string;
  image: string;
  mobile?: string | null;
  alt: string;
  decorative: boolean;
  eyebrow?: string | null;
  heading?: string | null;
  subheading?: string | null;
  href?: string | null;
  label?: string | null;
  dark: boolean;
}

/** Each banner image is a slide; text on an image overrides the banner's own text. */
function toSlides(banners: Banner[]): Slide[] {
  return banners.flatMap((b) =>
    [...(b.images ?? [])]
      .sort((x, y) => Number(x.sortOrder ?? 0) - Number(y.sortOrder ?? 0))
      .map((img) => ({
        key: `${b.bannerId}-${img.imageId}`,
        image: img.imageUrl,
        mobile: img.mobileImageUrl,
        alt: img.altText || img.heading || b.heading || '',
        decorative: !!img.decorative,
        eyebrow: img.eyebrow || b.eyebrow,
        heading: img.heading || b.heading,
        subheading: img.subheading || b.subheading,
        href: img.linkHref || b.ctaHref,
        label: img.linkLabel || b.ctaLabel,
        // DARK banners are dark artwork, so the copy on them is light.
        dark: b.theme === 'DARK',
      })),
  );
}

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const slides = useMemo(() => toSlides(banners), [banners]);
  const reduced = usePrefersReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;

  useEffect(() => {
    if (n < 2 || paused || reduced) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % n), 6500);
    return () => window.clearInterval(id);
  }, [n, paused, reduced]);

  if (!n) return null;
  const go = (d: number) => setI((x) => (x + d + n) % n);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-raised sm:aspect-[16/8] lg:aspect-[21/8]">
        {slides.map((s, idx) => {
          const link = resolveLink(s.href);
          const hasText = !!(s.heading || s.subheading || s.eyebrow);
          return (
            <div
              key={s.key}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${n}`}
              aria-hidden={idx !== i}
              className={cn('absolute inset-0 transition-opacity duration-500 ease-cosmic', idx === i ? 'opacity-100' : 'pointer-events-none opacity-0')}
            >
              <picture>
                {s.mobile && <source media="(max-width: 639px)" srcSet={s.mobile} />}
                <img src={s.image} alt={s.decorative ? '' : s.alt} loading={idx === 0 ? 'eager' : 'lazy'} decoding="async" className="h-full w-full object-cover" />
              </picture>
              {/* Image-only slides are one big link. */}
              {!hasText && link && (
                <BannerLink href={s.href} label={s.alt || s.label || 'Open'} className="absolute inset-0">
                  <span className="sr-only">{s.label || s.alt || 'Open'}</span>
                </BannerLink>
              )}
              {hasText && (
                <div className="container-page absolute inset-0 flex items-end pb-14 sm:items-center sm:pb-0">
                  <div className={cn('max-w-xl', s.dark ? 'text-white' : 'text-ink')}>
                    {s.eyebrow && <p className="mb-3 text-base">{s.eyebrow}</p>}
                    {s.heading && <h2 className="font-serif text-4xl leading-[1.05] tracking-[-0.02em] sm:text-5xl lg:text-5xl">{s.heading}</h2>}
                    {s.subheading && <p className={cn('mt-4 max-w-md text-lg', s.dark ? 'text-white/85' : 'text-ink-soft')}>{s.subheading}</p>}
                    {link && s.label && (
                      <div className="mt-6">
                        <BannerLink href={s.href} className={buttonClass(s.dark ? 'secondary' : 'primary', 'lg')}>
                          {s.label}
                        </BannerLink>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-paper/95 text-ink shadow-card transition-colors duration-150 hover:text-copper sm:flex lg:left-6">
            <ChevronLeft size={20} strokeWidth={1.5} />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next slide" className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-paper/95 text-ink shadow-card transition-colors duration-150 hover:text-copper sm:flex lg:right-6">
            <ChevronRight size={20} strokeWidth={1.5} />
          </button>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
            {slides.map((s, idx) => (
              <button key={s.key} type="button" onClick={() => setI(idx)} aria-label={`Go to slide ${idx + 1}`} aria-current={idx === i} className="flex h-6 w-6 items-center justify-center">
                <span className={cn('h-1.5 rounded-full bg-paper transition-[width,opacity] duration-300 ease-cosmic', idx === i ? 'w-6 opacity-100' : 'w-1.5 opacity-60')} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
