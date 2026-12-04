import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { resolveLink } from '@/utils/links';

/** Renders a CMS link as a router Link (internal) or a safe external anchor. */
export function BannerLink({ href, className, children, label }: { href?: string | null; className?: string; children: ReactNode; label?: string }) {
  const link = resolveLink(href);
  if (!link) return <div className={className}>{children}</div>;
  if (link.external)
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>
        {children}
      </a>
    );
  return (
    <Link to={link.href} className={className} aria-label={label}>
      {children}
    </Link>
  );
}
