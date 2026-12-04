import type { ReactNode } from 'react';
import type { Address } from '@/types/api';
import { cn } from '@/utils/cn';

export function AddressLines({ a }: { a: Address }) {
  return (
    <address className="text-base not-italic text-ink-soft">
      <span className="block text-ink">{a.buildingName}</span>
      {a.street}
      <br />
      {a.city}, {a.state} {a.pincode}
      <br />
      {a.country}
      <br />
      <span className="tabular">{a.phoneNumber}</span>
    </address>
  );
}

interface Props {
  address: Address;
  selected?: boolean;
  onSelect?: () => void;
  actions?: ReactNode;
  name?: string;
}

export function AddressCard({ address, selected, onSelect, actions, name = 'address' }: Props) {
  const selectable = !!onSelect;
  return (
    <div className={cn('flex gap-3 rounded-lg border p-4 transition-colors duration-150', selected ? 'border-ink bg-raised' : 'border-line', selectable && !selected && 'hover:border-edge')}>
      {selectable && (
        <input type="radio" name={name} id={`addr-${address.addressId}`} checked={!!selected} onChange={onSelect} className="mt-1 h-4 w-4 shrink-0 accent-copper" aria-label={`Deliver to ${address.buildingName}, ${address.city}`} />
      )}
      <div className="min-w-0 flex-1">
        {selectable ? <label htmlFor={`addr-${address.addressId}`} className="block cursor-pointer"><AddressLines a={address} /></label> : <AddressLines a={address} />}
        {actions && <div className="mt-3 flex gap-4 text-sm">{actions}</div>}
      </div>
    </div>
  );
}
