import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import Link from "@/components/ui/Link";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FormStatus, SelectField, TextAreaField } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { errorMessage } from "@/lib/errors";
import { orderApi } from "@/lib/api/orders";
import type { OrderDTO } from "@/lib/api/types";
import { RETURN_REASONS, isClosed, returnApi, statusLabel, statusTone, type ReturnExchangeDTO } from "@/lib/api/returns";
import { formatDateTime, formatPaise } from "@/lib/orders";
import { useAuth } from "@/store/auth";
import { toast } from "@/store/toast";
import { cn } from "@/lib/cn";

const tone = { good: "border-espresso bg-espresso text-ivory", bad: "border-[#b3261e]/40 text-[#b3261e]", warn: "border-gold text-gold-deep", neutral: "border-espresso/25 text-ink-muted" } as const;

export function ReturnsView() {
  const user = useAuth((s) => s.user);
  const [params, setParams] = useSearchParams();
  const orderParam = params.get("order")?.trim() ?? "";
  const [orders, setOrders] = useState<OrderDTO[] | null>(null);

  const [items, setItems] = useState<ReturnExchangeDTO[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!user) return;
    let live = true;
    setError(null);
    returnApi
      .mine({ pageSize: 50 })
      .then((r) => live && setItems(r.content ?? []))
      .catch((e) => live && setError(errorMessage(e)));
    return () => {
      live = false;
    };
  }, [user, attempt]);

  useEffect(() => {
    if (!user) return;
    let live = true;
    orderApi.mine().then(
      (o) => live && setOrders(o),
      () => live && setOrders([]),
    );
    return () => {
      live = false;
    };
  }, [user]);

  // The customer only ever sees order numbers; the internal id stays inside the app.
  const numberOf = useCallback((id?: number | null) => orders?.find((o) => o.orderId === id)?.orderNumber ?? null, [orders]);
  const chosen = orderParam && orders ? orders.find((o) => o.orderNumber === orderParam) ?? null : null;

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  if (!user) {
    return (
      <div className="container-site py-20 text-center">
        <p className="eyebrow text-gold-deep">Returns &amp; exchanges</p>
        <h1 className="mt-4 text-display-sm uppercase">Sign in to continue</h1>
        <ButtonLink href="/account" className="mt-8">
          Sign in
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="container-site max-w-4xl py-12 md:py-16">
      <Link href="/account" className="label text-ink-muted underline-offset-4 hover:text-ink hover:underline">
        ← Your account
      </Link>
      <p className="eyebrow mt-6 text-gold-deep">Returns &amp; exchanges</p>
      <h1 className="mt-3 text-display-sm uppercase">Your requests</h1>
      <p className="mt-3 max-w-prose text-[0.92rem] text-ink-muted">
        Start a return or exchange for a delivered order. See our{" "}
        <Link href="/help/returns" className="underline underline-offset-4">
          returns policy
        </Link>{" "}
        for the time limits.
      </p>

      {orderParam && orders && !chosen && (
        <p role="alert" className="mt-8 border-l-2 border-[#b3261e]/50 pl-4 text-[0.88rem] text-ink-muted">
          We couldn&rsquo;t find that order in your account.
        </p>
      )}
      {chosen && (
        <NewRequest
          order={chosen}
          onDone={() => {
            setParams({}, { replace: true });
            reload();
          }}
          onCancel={() => setParams({}, { replace: true })}
        />
      )}

      <section className="mt-12" aria-labelledby="returns-h">
        <h2 id="returns-h" className="border-b border-hair pb-4 font-display text-[1.6rem] uppercase leading-none">
          History
        </h2>
        {error ? (
          <div role="alert" className="mt-6 border border-hair bg-sand/60 p-5 text-[0.88rem]">
            <p>{error}</p>
            <button type="button" onClick={reload} className="label mt-3 underline underline-offset-4">
              Try again
            </button>
          </div>
        ) : !items ? (
          <Skeleton className="mt-6 h-32" />
        ) : items.length === 0 ? (
          <p className="mt-6 text-[0.9rem] text-ink-muted">
            No requests yet. Open a delivered order and choose &ldquo;Return or exchange&rdquo;, or{" "}
            <Link href="/account" className="underline underline-offset-4">
              go to your orders
            </Link>
            .
          </p>
        ) : (
          <ul className="divide-y divide-hair">
            {items.map((r) => (
              <RequestRow key={r.returnExchangeId} r={r} orderNumber={numberOf(r.orderId)} onChanged={reload} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function RequestRow({ r, orderNumber, onChanged }: { r: ReturnExchangeDTO; orderNumber: string | null; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancel = async () => {
    setBusy(true);
    setError(null);
    try {
      await returnApi.cancel(r.returnExchangeId);
      toast({ title: "Request cancelled" });
      onChanged();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.95rem]">
            {r.requestType ? statusLabel(r.requestType) : "Request"} · Order <span className="tabular">{orderNumber ?? "—"}</span>
          </p>
          <p className="mt-1 text-[0.8rem] text-ink-faint">
            Request {r.returnExchangeId}
            {r.requestedAt ? ` · ${formatDateTime(r.requestedAt)}` : ""}
          </p>
        </div>
        <span className={cn("inline-flex h-6 items-center whitespace-nowrap border px-2.5 text-[0.58rem] font-medium uppercase tracking-[0.18em]", tone[statusTone(r.status)])}>{statusLabel(r.status)}</span>
      </div>
      {r.description && <p className="mt-3 text-[0.86rem] text-ink-muted">{r.description}</p>}
      {(r.adminNote || r.inspectionNote) && <p className="mt-2 border-l-2 border-gold pl-3 text-[0.84rem] text-ink-muted">From us: {r.adminNote || r.inspectionNote}</p>}
      {r.refundAmount ? <p className="mt-2 text-[0.84rem] text-ink-muted">Refund: <span className="tabular text-ink">{formatPaise(r.refundAmount)}</span></p> : null}
      {!isClosed(r.status) && (
        <div className="mt-4">
          <Button type="button" variant="outline" size="sm" onClick={cancel} disabled={busy} aria-busy={busy}>
            {busy ? "Cancelling…" : "Cancel request"}
          </Button>
        </div>
      )}
      <FormStatus error={error} pending={busy} className="mt-3" />
    </li>
  );
}

function NewRequest({ order, onDone, onCancel }: { order: OrderDTO; onDone: () => void; onCancel: () => void }) {
  const [requestType, setType] = useState<"RETURN" | "EXCHANGE">("RETURN");
  const [reason, setReason] = useState<string>(RETURN_REASONS[0]);
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (description.trim().length < 5) {
      setError("Please tell us a little more (at least 5 characters).");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await returnApi.create({ orderId: order.orderId, requestType, description: `${reason}: ${description.trim()}` });
      toast({ title: "Request sent", description: "We'll review it and update the status here." });
      onDone();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="new-return-h" className="mt-10 border border-hair bg-sand/60 p-6 md:p-8">
      <h2 id="new-return-h" className="font-display text-[1.5rem] uppercase leading-none">
        New request for order <span className="tabular">{order.orderNumber}</span>
      </h2>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <SelectField label="I want to" value={requestType} onChange={(v) => setType(v as "RETURN" | "EXCHANGE")}>
          <option value="RETURN">Return for a refund</option>
          <option value="EXCHANGE">Exchange</option>
        </SelectField>
        <SelectField label="Reason" value={reason} onChange={setReason}>
          {RETURN_REASONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </SelectField>
      </div>
      <TextAreaField className="mt-6" label="Details" value={description} onChange={setDescription} placeholder="What went wrong? Which item?" maxLength={500} />
      <FormStatus error={error} pending={busy} className="mt-4" />
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="button" onClick={submit} disabled={busy} aria-busy={busy}>
          {busy ? "Sending…" : "Send request"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
      </div>
    </section>
  );
}
