import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useBanners } from '@/features/banners/useBanners';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { resolveLink } from '@/utils/links';

/** Driven entirely by the backend's PROMO_STRIP banners. With none live, the bar is simply absent. */
export function AnnouncementBar() {
  const { forPlacement } = useBanners();
  const reduced = usePrefersReducedMotion();
  const messages = forPlacement('PROMO_STRIP')
    .map((b) => {
      const first = b.images?.[0];
      const text = [b.heading || first?.heading, b.subheading || first?.subheading].filter(Boolean).join('  ');
      return { id: b.bannerId, text, label: b.ctaLabel || first?.linkLabel, link: resolveLink(b.ctaHref || first?.linkHref) };
    })
    .filter((m) => m.text);

  const [i, setI] = useState(0);
  useEffect(() => {
    if (messages.length < 2 || reduced) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % messages.length), 6000);
    return () => window.clearInterval(id);
  }, [messages.length, reduced]);

  if (!messages.length) return null;
  const m = messages[i % messages.length];

  return (
    <div className="bg-ink text-white">
      <div className="container-page flex min-h-10 items-center justify-center gap-3 py-2 text-center text-sm">
        <p key={m.id} className="animate-fade">
          {m.text}
        </p>
        {m.link && m.label &&
          (m.link.external ? (
            <a href={m.link.href} target="_blank" rel="noopener noreferrer" className="shrink-0 font-medium underline underline-offset-4">
              {m.label}
            </a>
          ) : (
            <Link to={m.link.href} className="shrink-0 font-medium underline underline-offset-4">
              {m.label}
            </Link>
          ))}
      </div>
    </div>
  );
}
