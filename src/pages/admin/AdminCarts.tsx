import { useMemo, useState } from "react";
import { AdminPage, EmptyPanel, ErrorPanel, Panel, Pill, SearchInput, TableSkeleton } from "@/components/admin/AdminUI";
import { td, th } from "@/components/admin/styles";
import { useLoad } from "@/hooks/useLoad";
import { usePageMeta } from "@/hooks/usePageMeta";
import { adminCartApi } from "@/lib/api/admin";
import type { CartDTO } from "@/lib/api/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";

const units = (c: CartDTO) => (c.products ?? []).reduce((n, p) => n + (p.quantity ?? 0), 0);

export default function AdminCarts() {
  usePageMeta("Carts · Admin", undefined, { noindex: true });
  const carts = useLoad(() => adminCartApi.all());
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<number | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (carts.data ?? [])
      .filter((c) => (c.products ?? []).length > 0)
      .filter((c) => !q || String(c.cartId) === q || (c.products ?? []).some((p) => p.name.toLowerCase().includes(q)))
      .sort((a, b) => (b.totalPrice ?? 0) - (a.totalPrice ?? 0));
  }, [carts.data, query]);

  const open = rows.find((c) => c.cartId === selected) ?? null;
  const total = rows.reduce((n, c) => n + (c.totalPrice ?? 0), 0);

  return (
    <AdminPage eyebrow="Sales" title="Carts">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="max-w-xl text-[0.84rem] text-ink-muted">Bags that currently hold something, from the server. Empty carts are hidden. This is read-only.</p>
        <SearchInput value={query} onChange={setQuery} placeholder="Search product or cart number" label="Search carts" />
      </div>

      {carts.data && !carts.error && (
        <p className="mt-4 text-[0.78rem] text-ink-faint">
          {rows.length.toLocaleString("en-IN")} {rows.length === 1 ? "cart" : "carts"} with items · {formatPrice(total)} in bags
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div>
          {carts.error ? (
            <ErrorPanel error={carts.error} onRetry={carts.reload} what="carts" />
          ) : !carts.data ? (
            <TableSkeleton />
          ) : rows.length === 0 ? (
            <EmptyPanel title={query ? "Nothing matches" : "No open carts"} body={query ? "Try another product name or clear the search." : "Carts appear here while shoppers have items in their bag."} />
          ) : (
            <div className="relative overflow-x-auto border border-hair bg-white/70">
              <table className="w-full min-w-[34rem]">
                <thead className="border-b border-hair">
                  <tr>
                    <th className={th}>Cart</th>
                    <th className={th}>Items</th>
                    <th className={cn(th, "text-right")}>Units</th>
                    <th className={cn(th, "text-right")}>Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hair">
                  {rows.map((c) => (
                    <tr key={c.cartId} onClick={() => setSelected(c.cartId)} className={cn("cursor-pointer hover:bg-sand/30", selected === c.cartId && "bg-sand/40")}>
                      <td className={cn(td, "tabular text-ink-muted")}>#{c.cartId}</td>
                      <td className={cn(td, "max-w-[20rem] truncate")}>{(c.products ?? []).map((p) => p.name).join(", ")}</td>
                      <td className={cn(td, "text-right tabular")}>{units(c)}</td>
                      <td className={cn(td, "text-right tabular")}>{formatPrice(c.totalPrice ?? 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <Panel
          title={open ? `Cart #${open.cartId}` : "Cart"}
          action={
            open && (
              <button type="button" onClick={() => setSelected(null)} className="label text-[0.58rem] text-ink-muted hover:text-ink">
                Close
              </button>
            )
          }
        >
          {!open ? (
            <p className="text-[0.82rem] text-ink-muted">Choose a row to see what is in that bag.</p>
          ) : (
            <>
              <ul className="divide-y divide-hair text-[0.84rem]">
                {(open.products ?? []).map((p) => (
                  <li key={p.productId} className="flex items-baseline justify-between gap-4 py-3">
                    <span className="min-w-0">
                      <span className="block truncate">{p.name}</span>
                      <span className="text-[0.74rem] text-ink-faint">
                        {p.quantity ?? 0} × {formatPrice(p.price ?? 0)}
                      </span>
                    </span>
                    {p.active === false && <Pill tone="warn">Hidden</Pill>}
                    <span className="tabular">{formatPrice((p.price ?? 0) * (p.quantity ?? 0))}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex justify-between border-t border-hair pt-4 text-[0.88rem]">
                <span className="text-ink-muted">Total</span>
                <span className="tabular">{formatPrice(open.totalPrice ?? 0)}</span>
              </p>
            </>
          )}
        </Panel>
      </div>
    </AdminPage>
  );
}
