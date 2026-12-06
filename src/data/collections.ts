import type { Collection } from "@/types";

/**
 * Virtual collections only. Real categories (Attar, Perfume, Electronics, ...) are created by the admin
 * and loaded from the API; they are never listed here.
 */
export const collections: Collection[] = [
  {
    slug: "new-arrivals",
    title: "New Arrivals",
    eyebrow: "Just added",
    description: "The latest pieces to join the house.",
    theme: "light",
  },
  {
    slug: "all",
    title: "Shop All",
    eyebrow: "Shop all",
    description: "Everything in the house, in one place.",
    theme: "light",
  },
];
