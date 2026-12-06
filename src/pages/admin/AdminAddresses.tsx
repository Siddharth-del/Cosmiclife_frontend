import { useMemo, useState } from "react";
import { AdminPage, EmptyPanel, ErrorPanel, Panel, SearchInput, TableSkeleton } from "@/components/admin/AdminUI";
import { td, th } from "@/components/admin/styles";
import { useLoad } from "@/hooks/useLoad";
import { usePageMeta } from "@/hooks/usePageMeta";
import { adminAddressApi } from "@/lib/api/admin";
import type { AddressDTO } from "@/lib/api/types";
import { cn } from "@/lib/cn";

const oneLine = (a: AddressDTO) => [a.buildingName, a.street, a.city, a.state, a.pincode, a.country].filter(Boolean).join(", ");

export default function AdminAddresses() {
  usePageMeta("Addresses · Admin", undefined, { noindex: true });
  const addresses = useLoad(() => adminAddressApi.all());
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<number | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (addresses.data ?? []).filter((a) => !q || oneLine(a).toLowerCase().includes(q) || a.phoneNumber.includes(q) || String(a.addressId) === q);
  }, [addresses.data, query]);

  return (
    <AdminPage eyebrow="People" title="Addresses">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="max-w-xl text-[0.84rem] text-ink-muted">Every delivery address saved by shoppers. Read-only: customers edit their own from their account.</p>
        <SearchInput value={query} onChange={setQuery} placeholder="Search city, pincode or phone" label="Search addresses" />
      </div>

      {addresses.data && !addresses.error && <p className="mt-4 text-[0.78rem] text-ink-faint">{rows.length.toLocaleString("en-IN")} {rows.length === 1 ? "address" : "addresses"}</p>}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div>
          {addresses.error ? (
            <ErrorPanel error={addresses.error} onRetry={addresses.reload} what="addresses" />
          ) : !addresses.data ? (
            <TableSkeleton />
          ) : rows.length === 0 ? (
            <EmptyPanel title={query ? "Nothing matches" : "No saved addresses"} body={query ? "Try a city, a pincode or part of a phone number." : "Addresses appear here once shoppers save them."} />
          ) : (
            <div className="relative overflow-x-auto border border-hair bg-white/70">
              <table className="w-full min-w-[36rem]">
                <thead className="border-b border-hair">
                  <tr>
                    <th className={th}>ID</th>
                    <th className={th}>Address</th>
                    <th className={th}>Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hair">
                  {rows.map((a) => (
                    <tr key={a.addressId} onClick={() => setSelected(a.addressId)} className={cn("cursor-pointer hover:bg-sand/30", selected === a.addressId && "bg-sand/40")}>
                      <td className={cn(td, "tabular text-ink-muted")}>{a.addressId}</td>
                      <td className={cn(td, "max-w-[24rem] truncate")}>{oneLine(a)}</td>
                      <td className={cn(td, "tabular")}>{a.phoneNumber}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <AddressDetail id={selected} onClose={() => setSelected(null)} />
      </div>
    </AdminPage>
  );
}

function AddressDetail({ id, onClose }: { id: number | null; onClose: () => void }) {
  const detail = useLoad(() => (id == null ? Promise.resolve(null) : adminAddressApi.byId(id)), id);

  if (id == null) {
    return (
      <Panel title="Address">
        <p className="text-[0.82rem] text-ink-muted">Choose a row to see that address on its own.</p>
      </Panel>
    );
  }
  if (detail.error) return <ErrorPanel error={detail.error} onRetry={detail.reload} what="this address" />;
  if (!detail.data) {
    return (
      <Panel title="Address">
        <p className="text-[0.82rem] text-ink-muted">Loading…</p>
      </Panel>
    );
  }
  const a = detail.data;
  const rows: [string, string][] = [
    ["House / building", a.buildingName],
    ["Street / area", a.street],
    ["City", a.city],
    ["State", a.state],
    ["Pincode", a.pincode],
    ["Country", a.country],
    ["Phone", a.phoneNumber],
  ];
  return (
    <Panel
      title={`Address #${a.addressId}`}
      action={
        <button type="button" onClick={onClose} className="label text-[0.58rem] text-ink-muted hover:text-ink">
          Close
        </button>
      }
    >
      <dl className="space-y-3 text-[0.84rem]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-ink-muted">{k}</dt>
            <dd className="min-w-0 break-words text-right">{v || "—"}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
