import { create } from "zustand";
import type { CartLine } from "@/lib/cart";

/**
 * The bag for shoppers who are not signed in. It lives in this browser only (localStorage) and is moved into the
 * account's server cart when the shopper signs in (see fetchCart in store/cart.ts).
 */
const KEY = "cosmic.guestBag.v1";

type StoredLine = Omit<CartLine, "key" | "lineTotal">;

interface GuestState {
  lines: StoredLine[];
  set: (lines: StoredLine[]) => void;
  clear: () => void;
}

function read(): StoredLine[] {
  try {
    const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((l): l is StoredLine => !!l && typeof l === "object" && Number.isInteger((l as StoredLine).productId) && Number.isInteger((l as StoredLine).quantity) && (l as StoredLine).quantity > 0).slice(0, 50);
  } catch {
    return [];
  }
}

function write(lines: StoredLine[]) {
  try {
    if (lines.length) localStorage.setItem(KEY, JSON.stringify(lines));
    else localStorage.removeItem(KEY);
  } catch {
    // Private mode or full storage: the bag simply won't survive a reload.
  }
}

export const useGuestCart = create<GuestState>()((set) => ({
  lines: read(),
  set: (lines) => {
    write(lines);
    set({ lines });
  },
  clear: () => {
    write([]);
    set({ lines: [] });
  },
}));

// Keep several tabs in step.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) useGuestCart.setState({ lines: read() });
  });
}

export type { StoredLine as GuestLine };
