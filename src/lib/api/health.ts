import { api } from "@/lib/api/client";

export interface HealthResponse {
  status: string;
  service?: string;
}

export const healthApi = {
  /** GET /health (public). */
  check: (signal?: AbortSignal) => api<HealthResponse>("/health", { auth: false, signal, timeoutMs: 20_000 }),
};
