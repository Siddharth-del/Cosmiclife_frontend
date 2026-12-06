export interface CategoryPalette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  tone: "light" | "dark";
}

export const DEFAULT_PALETTE: CategoryPalette = {
  bg: "#FFFFFF",
  surface: "#F5F5F6",
  ink: "#282C3F",
  muted: "#535766",
  accent: "#C41A4C",
  tone: "light",
};

const NAMED: Record<string, CategoryPalette> = {
  attar: { bg: "#282C3F", surface: "#3E4259", ink: "#FFFFFF", muted: "#C4C6D0", accent: "#FF3F6C", tone: "dark" },
  attars: { bg: "#282C3F", surface: "#3E4259", ink: "#FFFFFF", muted: "#C4C6D0", accent: "#FF3F6C", tone: "dark" },
  oud: { bg: "#1B1E2E", surface: "#282C3F", ink: "#FFFFFF", muted: "#C4C6D0", accent: "#FFB3C6", tone: "dark" },
  perfume: DEFAULT_PALETTE,
  perfumes: DEFAULT_PALETTE,
  handicraft: { bg: "#F5F5F6", surface: "#EAEAEC", ink: "#282C3F", muted: "#535766", accent: "#535766", tone: "light" },
  handicrafts: { bg: "#F5F5F6", surface: "#EAEAEC", ink: "#282C3F", muted: "#535766", accent: "#535766", tone: "light" },
  "gift-sets": { bg: "#282C3F", surface: "#3E4259", ink: "#FFFFFF", muted: "#C4C6D0", accent: "#FF3F6C", tone: "dark" },
  "new-arrivals": { bg: "#FAFAFA", surface: "#EAEAEC", ink: "#282C3F", muted: "#535766", accent: "#C41A4C", tone: "light" },
};

const LIGHT_POOL: CategoryPalette[] = [
  { bg: "#FAFAFA", surface: "#F0F0F2", ink: "#282C3F", muted: "#535766", accent: "#C41A4C", tone: "light" },
  { bg: "#F1F0EC", surface: "#E2E0D8", ink: "#14161A", muted: "#53585F", accent: "#6B7A86", tone: "light" },
  { bg: "#F6F1EB", surface: "#EADFD1", ink: "#1A120C", muted: "#5F5146", accent: "#8C6239", tone: "light" },
  { bg: "#EFF1EE", surface: "#DFE3DD", ink: "#131814", muted: "#4F574F", accent: "#5F7259", tone: "light" },
];

const DARK_POOL: CategoryPalette[] = [
  { bg: "#282C3F", surface: "#3E4259", ink: "#FFFFFF", muted: "#C4C6D0", accent: "#FF3F6C", tone: "dark" },
  { bg: "#16181C", surface: "#23272D", ink: "#F2F3F5", muted: "#A9AFB7", accent: "#8FA3B0", tone: "dark" },
  { bg: "#1C1410", surface: "#2B211A", ink: "#F6F1EA", muted: "#C0B2A3", accent: "#B98E5E", tone: "dark" },
  { bg: "#121A16", surface: "#1E2A23", ink: "#F0F4F1", muted: "#AFBDB4", accent: "#7FA38C", tone: "dark" },
];

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Every category uses the same white theme. A category is dark only when the admin explicitly sets its theme to
 * "dark" (Categories screen); then a stable dark palette is picked for it.
 */
export function categoryPalette(slug: string | null | undefined, theme?: "light" | "dark" | null): CategoryPalette {
  if (theme !== "dark") return DEFAULT_PALETTE;
  const key = (slug ?? "").trim().toLowerCase();
  const named = NAMED[key];
  if (named && named.tone === "dark") return named;
  return DARK_POOL[hash(key || "dark") % DARK_POOL.length];
}

export function paletteVars(p: CategoryPalette): Record<string, string> {
  return {
    "--cat-bg": p.bg,
    "--cat-surface": p.surface,
    "--cat-ink": p.ink,
    "--cat-muted": p.muted,
    "--cat-accent": p.accent,
  };
}
