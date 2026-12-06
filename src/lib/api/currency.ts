import { api } from "@/lib/api/client";

export interface DetectedCurrency {
  currency: string;
  symbol: string;
}

export const currencyApi = {
  /** GET /api/public/detect/currency: the currency the backend picks for the caller's request. */
  detect: (signal?: AbortSignal) => api<DetectedCurrency>("/api/public/detect/currency", { auth: false, signal, timeoutMs: 15_000 }),
};
