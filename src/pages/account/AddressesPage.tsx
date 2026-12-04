import { useState } from 'react';
import { Plus, MapPin } from 'lucide-react';
import type { Address, AddressInput } from '@/types/api';
import { createAddress, deleteAddress, listAddresses, updateAddress } from '@/services/api/address.api';
import { ApiError } from '@/services/api/client';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { AddressCard } from '@/components/checkout/AddressCard';
import { AddressForm } from '@/components/checkout/AddressForm';
import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, PageSpinner } from '@/components/common/Feedback';
import { toast } from '@/store/ui';

export default function AddressesPage() {
  useDocumentTitle('Addresses');
  const { data, error, loading, reload } = useAsync(listAddresses, []);
  const [editing, setEditing] = useState<Address | 'new' | null>(null);

  const save = async (values: AddressInput) => {
    if (editing && editing !== 'new') await updateAddress(editing.addressId, values);
    else await createAddress(values);
    toast.success('Address saved');
    setEditing(null);
    reload();
  };

  const remove = async (a: Address) => {
    if (!window.confirm('Remove this address?')) return;
    try {
      await deleteAddress(a.addressId);
      toast.success('Address removed');
      reload();
    } catch (e) {
      // The backend answers 409 with no message when an order still references the address.
      toast.error(e instanceof ApiError && e.status === 409 ? 'This address is linked to an order, so it cannot be removed.' : e instanceof Error ? e.message : 'Could not remove the address');
    }
  };

  if (loading && !data) return <PageSpinner />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  const list = data ?? [];

  return (
    <section aria-labelledby="addr">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="addr" className="text-xl font-medium">Addresses</h2>
        {!editing && list.length > 0 && <Button variant="secondary" size="sm" onClick={() => setEditing('new')}><Plus size={16} strokeWidth={1.5} aria-hidden="true" /> Add address</Button>}
      </div>

      {editing ? (
        <div className="max-w-xl rounded-lg border border-line p-5">
          <h3 className="mb-4 text-lg font-medium">{editing === 'new' ? 'New address' : 'Edit address'}</h3>
          <AddressForm initial={editing === 'new' ? undefined : editing} onSubmit={save} onCancel={() => setEditing(null)} />
        </div>
      ) : list.length === 0 ? (
        <EmptyState icon={MapPin} title="No saved addresses" text="Add one now to check out faster." action={<Button onClick={() => setEditing('new')}>Add address</Button>} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {list.map((a) => (
            <li key={a.addressId}>
              <AddressCard
                address={a}
                actions={
                  <>
                    <button type="button" onClick={() => setEditing(a)} className="link text-ink">Edit</button>
                    <button type="button" onClick={() => void remove(a)} className="text-negative underline decoration-negative/30 underline-offset-4 hover:decoration-negative">Remove</button>
                  </>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
