import { api } from "@/lib/api/client";

/**
 * Return / exchange requests (ReturnExchangeController and AdminReturnExchange on the backend).
 *
 * Field names `returnExchangeId`, `orderId`, `requestType` and `description` are confirmed by the server log
 * (validation errors name `orderId` and `requestType` as required). The timestamp, note and refund fields follow the
 * return_exchange table columns (admin_note, requested_at, refund_amount, ...), so they are read as optional.
 */
export interface ReturnExchangeDTO {
  returnExchangeId: string;
  orderId?: number | null;
  requestType?: string | null;
  description?: string | null;
  status?: string | null;
  adminNote?: string | null;
  inspectionNote?: string | null;
  cancellationReason?: string | null;
  refundAmount?: number | null;
  razorpayRefundId?: string | null;
  requestedAt?: string | null;
  approvedAt?: string | null;
  rejectedAt?: string | null;
  pickupScheduledAt?: string | null;
  receivedAt?: string | null;
  inspectedAt?: string | null;
  refundInitiatedAt?: string | null;
  refundedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  updatedAt?: string | null;
}

export interface ReturnExchangeResponse {
  content: ReturnExchangeDTO[];
  pageNumber?: number;
  pageSize?: number;
  totalElements?: number;
  totalPages?: number;
  lastPage?: boolean;
}

export interface ReturnRequestInput {
  orderId: number;
  requestType: "RETURN" | "EXCHANGE";
  description: string;
}

export const RETURN_REASONS = ["Damaged or leaking", "Wrong item received", "Not as described", "Changed my mind", "Other"] as const;

interface PageQuery {
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  signal?: AbortSignal;
}

const pageQuery = (q: PageQuery = {}) => ({ pageNumber: q.pageNumber ?? 0, pageSize: q.pageSize ?? 20, sortBy: q.sortBy, sortOrder: q.sortOrder });
const seg = (id: string) => encodeURIComponent(String(id).trim());

/** Customer endpoints, /api/customer/... */
export const returnApi = {
  create: (r: ReturnRequestInput) => api<ReturnExchangeDTO>("/api/customer/return/order", { method: "POST", body: r }),
  mine: (q: PageQuery = {}) => api<ReturnExchangeResponse>("/api/customer/return/order", { query: pageQuery(q), signal: q.signal }),
  cancel: (id: string, reason = "Cancelled by customer") => api<ReturnExchangeDTO>(`/api/customer/${seg(id)}/cancel`, { method: "PATCH", body: { cancellationReason: reason, description: reason } }),
  /** The path variable is the order's number (e.g. "FX-..."), as in getReturnRequestByOrderNumber. */
  forOrder: (orderNumber: string, signal?: AbortSignal) => api<ReturnExchangeDTO>(`/api/customer/${seg(orderNumber)}/return`, { signal }),
};

/** Admin endpoints, /api/admin/returns/... */
const A = "/api/admin/returns";
const patch = (id: string, step: string, note?: string) =>
  api<ReturnExchangeDTO>(`${A}/${seg(id)}/${step}`, { method: "PATCH", ...(note === undefined ? {} : { body: { adminNote: note, inspectionNote: note, cancellationReason: note } }) });

export const adminReturnApi = {
  list: (q: PageQuery = {}) => api<ReturnExchangeResponse>(A, { query: pageQuery(q), signal: q.signal }),
  byStatus: (status: string, q: PageQuery = {}) => api<ReturnExchangeResponse>(`${A}/filter`, { query: { status, ...pageQuery(q) }, signal: q.signal }),
  get: (id: string, signal?: AbortSignal) => api<ReturnExchangeDTO>(`${A}/${seg(id)}`, { signal }),
  refundDetails: (id: string) => api<ReturnExchangeDTO>(`${A}/${seg(id)}/refund`),
  approve: (id: string, note = "") => patch(id, "approved", note),
  reject: (id: string, note = "") => patch(id, "reject", note),
  cancel: (id: string, note = "") => patch(id, "cancel", note),
  inspect: (id: string, note = "") => patch(id, "inspect", note),
  complete: (id: string, note = "") => patch(id, "complete", note),
  schedule: (id: string) => patch(id, "schedule"),
  pickup: (id: string) => patch(id, "pickup"),
  received: (id: string) => patch(id, "received"),
  refund: (id: string) => patch(id, "refund"),
  processReplacement: (id: string) => patch(id, "replacement/process"),
  shipReplacement: (id: string) => patch(id, "replacement/ship"),
};

export const statusLabel = (s?: string | null) => (s ? s.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : "—");

export const statusTone = (s?: string | null): "good" | "bad" | "warn" | "neutral" => {
  const v = (s ?? "").toUpperCase();
  if (/REJECT|CANCEL|FAIL/.test(v)) return "bad";
  if (/COMPLET|REFUND|APPROVED/.test(v)) return "good";
  if (v) return "warn";
  return "neutral";
};

export const isClosed = (s?: string | null) => /REJECT|CANCEL|COMPLET|REFUND/.test((s ?? "").toUpperCase());
