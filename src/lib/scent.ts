import type { Occasion, Product, ProductType, ScentFamily } from "@/types";

export const typeLabel: Record<ProductType, string> = { perfume: "Perfume", attar: "Attar", handicraft: "Handicraft", other: "Product" };

export const productKind = (p: Pick<Product, "categoryName" | "type">) =>
  p.type === "other" ? p.categoryName?.trim() || typeLabel.other : typeLabel[p.type];

export const scentFamilies: { id: ScentFamily; label: string; hint: string }[] = [
  { id: "woody", label: "Woody", hint: "Cedar, sandalwood, vetiver, oud" },
  { id: "amber", label: "Amber", hint: "Warm, resinous, golden" },
  { id: "floral", label: "Floral", hint: "Rose, jasmine, peony" },
  { id: "aromatic", label: "Aromatic", hint: "Herbs, lavender, spice" },
  { id: "aquatic", label: "Aquatic", hint: "Fresh, marine, airy" },
  { id: "earthy", label: "Earthy", hint: "Petrichor, moss, roots" },
  { id: "mixed", label: "Mixed", hint: "Blends across families" },
];

export function searchProducts(list: Product[], query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/);
  return list
    .map((p) => {
      const notes = p.notes ? [...p.notes.top, ...p.notes.heart, ...p.notes.base] : [];
      const hay = [p.name, p.slug, p.family, p.tagline ?? "", p.type, p.material ?? "", p.gender, p.categoryName ?? "", p.productTypeName ?? "", ...p.families, p.description, ...notes].join(" ").toLowerCase();
      const hits = terms.filter((t) => hay.includes(t)).length;
      const nameHit = p.name.toLowerCase().includes(q) ? 3 : 0;
      return { p, s: hits === terms.length ? hits + nameHit : 0 };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.p);
}

/**
 * Search suggestions built from what the shop actually sells: its category and product-type names first (most
 * populated first), then the newest products that are in stock.
 */
export function searchSuggestions(list: Product[], limit = 8): string[] {
  const labels = new Map<string, number>();
  for (const p of list) {
    for (const v of [p.categoryName, p.productTypeName]) {
      const s = (v ?? "").trim();
      if (s.length > 1) labels.set(s, (labels.get(s) ?? 0) + 1);
    }
  }
  const ranked = [...labels.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k]) => k);
  const names = [...list]
    .sort((a, b) => b.productId - a.productId)
    .filter((p) => p.variants.some((v) => v.inStock))
    .map((p) => p.name.trim());
  const seen = new Set<string>();
  return [...ranked.slice(0, 5), ...names].filter((s) => s && !seen.has(s.toLowerCase()) && !!seen.add(s.toLowerCase())).slice(0, limit);
}

export const occasionLabels: Record<Occasion, string> = {
  evening: "Evenings out",
  office: "The office",
  "date-night": "Date night",
  wedding: "Weddings",
  everyday: "Every day",
  festive: "Festive season",
  travel: "Travel",
  prayer: "Prayer & calm",
};

export const occasionNotes: Record<Occasion, string> = {
  evening: "Candlelight, conversation and a trail that lingers.",
  office: "Close to the skin, never in the room before you.",
  "date-night": "Warm and intimate, worth leaning in for.",
  wedding: "Holds through the baraat, the vows and the last dance.",
  everyday: "Easy to wear from morning coffee to dinner.",
  festive: "Rich enough for diyas, gold and family gatherings.",
  travel: "A compact signature that settles in anywhere.",
  prayer: "Quiet, contemplative and close to the skin.",
};

export const genderLabel = { him: "For Him", her: "For Her", unisex: "Unisex" } as const;
