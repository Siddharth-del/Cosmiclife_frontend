import { api } from "@/lib/api/client";
import type { ProductDTO, ProductResponse } from "@/lib/api/types";

const PAGE_SIZE = 100;

export async function fetchAllProducts(signal?: AbortSignal): Promise<ProductDTO[]> {
  const all: ProductDTO[] = [];
  for (let page = 0; page < 50; page++) {
    const res = await api<ProductResponse>("/api/public/products", {
      auth: false,
      signal,
      query: { pageNumber: page, pageSize: PAGE_SIZE, sortBy: "productId", sortOrder: "asc" },
    });
    all.push(...(res.content ?? []));
    if (res.lastPage || !res.content?.length) break;
  }
  return all;
}

export interface ProductFilterQuery {
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  signal?: AbortSignal;
}

const filterQuery = (q: ProductFilterQuery) => ({
  pageNumber: q.pageNumber ?? 0,
  pageSize: q.pageSize ?? PAGE_SIZE,
  sortBy: q.sortBy,
  sortOrder: q.sortOrder,
});

// The backend answers these three with HTTP 302 (FOUND) and a normal JSON body, so 302 is accepted as success.
const filtered = (path: string, q: ProductFilterQuery) =>
  api<ProductResponse>(path, { auth: false, signal: q.signal, query: filterQuery(q), acceptStatus: [302] });

export const productSearchApi = {
  /** GET /api/public/products/keyword/{keyword} */
  byKeyword: (keyword: string, q: ProductFilterQuery = {}) => filtered(`/api/public/products/keyword/${encodeURIComponent(keyword.trim())}`, q),
  /** GET /api/public/products/category/{category} */
  byCategory: (category: string, q: ProductFilterQuery = {}) => filtered(`/api/public/products/category/${encodeURIComponent(category.trim())}`, q),
  /** GET /api/public/products/gender/{gender} */
  byGender: (gender: string, q: ProductFilterQuery = {}) => filtered(`/api/public/products/gender/${encodeURIComponent(gender.trim())}`, q),
};
