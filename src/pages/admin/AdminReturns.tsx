import { useEffect, useMemo, useState } from "react";
import { AdminPage, EmptyPanel, ErrorPanel, FilterChips, Panel, Pill, SearchInput, TableSkeleton } from "@/components/admin/AdminUI";
import { td, th } from "@/components/admin/styles";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/Field";
import { useLoad } from "@/hooks/useLoad";
import { usePageMeta } from "@/hooks/usePageMeta";
import { adminReturnApi, isClosed, statusLabel, statusTone, type ReturnExchangeDTO } from "@/lib/api/returns";
import { errorMessage } from "@/lib/errors";
import { formatDateTime, formatPaise } from "@/lib/orders";
import { toast } from "@/store/toast";
import { cn } from "@/lib/cn";

type Action = { id: string; label: string; run: (id: string, note: string) => Promise<ReturnExchangeDTO> };

const ACTIONS: Action[] = [
  { id: "approve", label: "Approve", run: adminReturnApi.approve },
  { id: "reject", label: "Reject", run: adminReturnApi.reject },
  { id: "schedule", label: "Schedule pickup", run: (id) => adminReturnApi.schedule(id) },
  { id: "pickup", label: "Mark picked up", run: (id) => adminReturnApi.pickup(id) },
  { id: "received", label: "Mark received", run: (id) => adminReturnApi.received(id) },
  { id: "inspect", label: "Inspect", run: adminReturnApi.inspect },
  { id: "refund", label: "Refund", run: (id) => adminReturnApi.refund(id) },
  { id: "process-replacement", label: "Process replacement", run: (id) => adminReturnApi.processReplacement(id) },
  { id: "ship-replacement", label: "Ship replacement", run: (id) => adminReturnApi.shipReplacement(id) },
  { id: "complete", label: "Complete", run: adminReturnApi.complete },
  { id: "cancel", label: "Cancel request", run: adminReturnApi.cancel },
];

export default function AdminReturns() {
  usePageMeta("Returns · Admin", undefined, { noindex: true });
  const [page, setPage] = useState(0);
  const list = useLoad(() => adminReturnApi.list({ pageNumber: page, pageSize: 20 }), page);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [selected, setSelected] = useState<string | null>(null);
  const [patched, setPatched] = useState<Record<string, ReturnExchangeDTO>>({});

  const all = useMemo(() => (list.data?.content ?? []).map((r) => patched[r.returnExchangeId] ?? r), [list.data, patched]);
  const statuses = useMemo(() => [...new Set(all.map((r) => r.status ?? "").filter(Boolean))], [all]);
  const rows = all.filter((r) => (status === "ALL" || r.status === status) && (!query.trim() || `${r.orderId} ${r.returnExchangeId}`.toLowerCase().includes(query.trim().toLowerCase())));
  const open = all.find((r) => r.returnExchangeId === selected) ?? null;
  const totalPages = list.data?.totalPages ?? 1;

  return (
    <AdminPage eyebrow="Sales" title="Returns">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="max-w-xl text-[0.84rem] text-ink-muted">Return and exchange requests from customers. The backend decides which step is allowed next and answers with an error if a step is out of order.</p>
        <SearchInput value={query} onChange={setQuery} placeholder="Search order id or request number" label="Search returns" />
      </div>

      {statuses.length > 0 && (
        <div className="mt-5">
          <FilterChips label="Filter by status" value={status} onChange={setStatus} options={[{ id: "ALL", label: "All", count: all.length }, ...statuses.map((s) => ({ id: s, label: statusLabel(s), count: all.filter((r) => r.status === s).length }))]} />
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div>
          {list.error ? (
            <ErrorPanel error={list.error} onRetry={list.reload} what="return requests" />
          ) : !list.data ? (
            <TableSkeleton />
          ) : rows.length === 0 ? (
            <EmptyPanel title={query || status !== "ALL" ? "Nothing matches" : "No return requests"} body="Requests appear here when customers send them." />
          ) : (
            <>
              <div className="relative overflow-x-auto border border-hair bg-white/70">
                <table className="w-full min-w-[36rem]">
                  <thead className="border-b border-hair">
                    <tr>
                      <th className={th}>Request</th>
                      <th className={th}>Order</th>
                      <th className={th}>Type</th>
                      <th className={th}>Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hair">
                    {rows.map((r) => (
                      <tr key={r.returnExchangeId} onClick={() => setSelected(r.returnExchangeId)} className={cn("cursor-pointer hover:bg-sand/30", selected === r.returnExchangeId && "bg-sand/40")}>
                        <td className={cn(td, "tabular text-ink-muted")}>#{r.returnExchangeId}</td>
                        <td className={cn(td, "tabular")}>#{r.orderId ?? "—"}</td>
                        <td className={td}>{r.requestType ? statusLabel(r.requestType) : "—"}</td>
                        <td className={td}>
                          <Pill tone={statusTone(r.status)}>{statusLabel(r.status)}</Pill>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between gap-4">
                  <Button type="button" variant="outline" size="sm" disabled={page === 0 || list.loading} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                    Previous
                  </Button>
                  <span className="text-[0.78rem] text-ink-muted">
                    Page {page + 1} of {totalPages}
                  </span>
                  <Button type="button" variant="outline" size="sm" disabled={page + 1 >= totalPages || list.loading} onClick={() => setPage((p) => p + 1)}>
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        <Detail r={open} onClose={() => setSelected(null)} onChanged={(next) => setPatched((p) => ({ ...p, [next.returnExchangeId]: next }))} />
      </div>
    </AdminPage>
  );
}

function Detail({ r, onClose, onChanged }: { r: ReturnExchangeDTO | null; onClose: () => void; onChanged: (r: ReturnExchangeDTO) => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refund, setRefund] = useState<ReturnExchangeDTO | null>(null);
  const id = r?.returnExchangeId ?? null;

  // Fetch the full record (GET /api/admin/returns/{id}) when a row is opened, then merge it over the list row.
  useEffect(() => {
    setRefund(null);
    setError(null);
    if (!id) return;
    let live = true;
    adminReturnApi.get(id).then(
      (full) => live && onChanged({ ...full, returnExchangeId: id }),
      () => undefined,
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const showRefund = async () => {
    if (!r) return;
    setBusy("refund-details");
    setError(null);
    try {
      setRefund(await adminReturnApi.refundDetails(r.returnExchangeId));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  if (!r) {
    return (
      <Panel title="Request">
        <p className="text-[0.82rem] text-ink-muted">Choose a row to review it.</p>
      </Panel>
    );
  }

  const run = async (a: Action) => {
    setBusy(a.id);
    setError(null);
    try {
      const next = await a.run(r.returnExchangeId, note.trim());
      onChanged({ ...r, ...next, returnExchangeId: r.returnExchangeId });
      toast({ title: `${a.label}: done` });
      setNote("");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const when = (v?: string | null) => (v ? formatDateTime(v) : "");
  const facts: [string, string][] = (
    [
      ["Order", r.orderId != null ? `#${r.orderId}` : ""],
      ["Type", r.requestType ? statusLabel(r.requestType) : ""],
      ["Requested", when(r.requestedAt)],
      ["Approved", when(r.approvedAt)],
      ["Rejected", when(r.rejectedAt)],
      ["Pickup scheduled", when(r.pickupScheduledAt)],
      ["Received", when(r.receivedAt)],
      ["Inspected", when(r.inspectedAt)],
      ["Refund started", when(r.refundInitiatedAt)],
      ["Refunded", when(r.refundedAt)],
      ["Completed", when(r.completedAt)],
      ["Cancelled", when(r.cancelledAt)],
      ["Refund amount", r.refundAmount ? formatPaise(r.refundAmount) : ""],
      ["Razorpay refund", r.razorpayRefundId ?? ""],
    ] as [string, string][]
  ).filter(([, v]) => v);

  return (
    <Panel
      title={`Request #${r.returnExchangeId}`}
      action={
        <button type="button" onClick={onClose} className="label text-[0.58rem] text-ink-muted hover:text-ink">
          Close
        </button>
      }
    >
      <p className="mb-4">
        <Pill tone={statusTone(r.status)}>{statusLabel(r.status)}</Pill>
      </p>
      <dl className="space-y-3 text-[0.84rem]">
        {facts.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-ink-muted">{k}</dt>
            <dd className="min-w-0 break-words text-right">{v}</dd>
          </div>
        ))}
      </dl>
      {r.description && <p className="mt-4 border-l-2 border-gold pl-3 text-[0.84rem] text-ink-muted">{r.description}</p>}
      {r.adminNote && <p className="mt-3 text-[0.8rem] text-ink-faint">Admin note: {r.adminNote}</p>}
      {r.inspectionNote && <p className="mt-2 text-[0.8rem] text-ink-faint">Inspection: {r.inspectionNote}</p>}
      {r.cancellationReason && <p className="mt-2 text-[0.8rem] text-ink-faint">Cancellation: {r.cancellationReason}</p>}

      <div className="mt-4">
        <Button type="button" size="sm" variant="outline" disabled={busy !== null} aria-busy={busy === "refund-details"} onClick={showRefund}>
          {busy === "refund-details" ? "Loading…" : "Refund details"}
        </Button>
      </div>
      {refund && (
        <dl className="mt-3 space-y-2 border border-hair bg-sand/40 p-3 text-[0.78rem]">
          {Object.entries(refund)
            .filter(([, v]) => v !== null && v !== "" && typeof v !== "object")
            .map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-ink-muted">{k.replace(/([A-Z])/g, " $1").toLowerCase()}</dt>
                <dd className="min-w-0 break-words text-right">{String(v)}</dd>
              </div>
            ))}
        </dl>
      )}

      {!isClosed(r.status) && (
        <>
          <TextAreaField className="mt-5" label="Note to customer (optional)" value={note} onChange={setNote} maxLength={300} />
          <div className="mt-4 flex flex-wrap gap-2">
            {ACTIONS.map((a) => (
              <Button key={a.id} type="button" size="sm" variant={a.id === "reject" ? "outline" : "primary"} disabled={busy !== null} aria-busy={busy === a.id} onClick={() => run(a)}>
                {busy === a.id ? "Working…" : a.label}
              </Button>
            ))}
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="mt-4 text-[0.82rem] text-[#b3261e]">
          {error}
        </p>
      )}
    </Panel>
  );
}
