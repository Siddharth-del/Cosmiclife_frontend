import type { Banner } from '@/types/api';
import { resolveLink } from '@/utils/links';
import { buttonClass } from '@/components/common/Button';
import { cn } from '@/utils/cn';
import { BannerLink } from './BannerLink';

/** A CMS banner as an image + copy split. Alternates sides so a run of banners doesn't look stamped out. */
export function PromoSplit({ banner, flip = false }: { banner: Banner; flip?: boolean }) {
  const img = [...(banner.images ?? [])].sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0))[0];
  if (!img) return null;
  const heading = img.heading || banner.heading;
  const sub = img.subheading || banner.subheading;
  const eyebrow = img.eyebrow || banner.eyebrow;
  const href = img.linkHref || banner.ctaHref;
  const label = img.linkLabel || banner.ctaLabel;
  const link = resolveLink(href);
  const hasText = !!(heading || sub || eyebrow);

  const picture = (
    <picture>
      {img.mobileImageUrl && <source media="(max-width: 639px)" srcSet={img.mobileImageUrl} />}
      <img src={img.imageUrl} alt={img.decorative ? '' : img.altText || heading || ''} loading="lazy" decoding="async" className="h-full w-full object-cover" />
    </picture>
  );

  if (!hasText)
    return (
      <section className="py-4 sm:py-6">
        <div className="container-page">
          <BannerLink href={href} label={img.altText || label || undefined} className="block overflow-hidden rounded-lg bg-raised">
            {picture}
          </BannerLink>
        </div>
      </section>
    );

  return (
    <section className="py-6 sm:py-10">
      <div className="container-page">
        <div className="grid items-stretch overflow-hidden rounded-lg bg-raised md:grid-cols-2">
          <div className={cn('aspect-[4/3] md:aspect-auto md:min-h-[420px]', flip && 'md:order-2')}>{picture}</div>
          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-16">
            {eyebrow && <p className="mb-3 text-base text-ink-soft">{eyebrow}</p>}
            {heading && <h2 className="h-display text-3xl sm:text-4xl">{heading}</h2>}
            {sub && <p className="mt-4 max-w-md text-lg text-ink-soft">{sub}</p>}
            {link && label && (
              <div className="mt-6">
                <BannerLink href={href} className={buttonClass('primary', 'lg')}>
                  {label}
                </BannerLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
