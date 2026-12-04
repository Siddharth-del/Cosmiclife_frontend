export interface ResolvedLink {
  href: string;
  external: boolean;
}

/** Banner links are authored in the backend CMS: either a path starting with "/" or a full https URL. */
export function resolveLink(href: string | null | undefined): ResolvedLink | null {
  const value = (href ?? '').trim();
  if (!value) return null;
  if (value.startsWith('/') && !value.startsWith('//')) return { href: value, external: false };
  if (/^https?:\/\//i.test(value)) return { href: value, external: true };
  return null;
}
