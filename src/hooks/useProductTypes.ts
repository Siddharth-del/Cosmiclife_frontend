import { useEffect, useState } from "react";
import { getProductTypes } from "@/lib/catalog";
import type { ProductTypeDTO } from "@/lib/api/types";

const CACHE_MS = 60_000;
let cache: { at: number; value: ProductTypeDTO[] } | null = null;
let pending: Promise<ProductTypeDTO[]> | null = null;

function loadProductTypes(): Promise<ProductTypeDTO[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return Promise.resolve(cache.value);
  if (!pending) {
    pending = getProductTypes()
      .then((value) => {
        cache = { at: Date.now(), value };
        return value;
      })
      .catch(() => [] as ProductTypeDTO[])
      .finally(() => { pending = null; });
  }
  return pending;
}

export function useProductTypes(): ProductTypeDTO[] {
  const [types, setTypes] = useState<ProductTypeDTO[]>(() => cache?.value ?? []);
  useEffect(() => {
    let live = true;
    loadProductTypes().then((list) => {
      if (live) setTypes(list);
    });
    return () => { live = false; };
  }, []);
  return types;
}
