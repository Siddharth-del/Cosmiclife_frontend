import { useEffect, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Market } from '@/types/api';
import { DISCOUNT_STEPS, type Facets, type FacetOption, type ListingState } from '@/features/products/listing';
import { currencyForMarket } from '@/utils/money';
import { Button } from '@/components/common/Button';

interface Props {
  facets: Facets;
  state: ListingState;
  market: Market;
  onChange: (next: ListingState) => void;
}

function Section({ title, children, defaultOpen = true }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-line py-4 first:pt-0 last:border-b-0">
      <summary className="flex cursor-pointer list-none items-center justify-between rounded text-base font-medium text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={16} strokeWidth={1.5} className="text-ink-mute transition-transform duration-200 ease-cosmic group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

function CheckList({ options, selected, onToggle, name }: { options: FacetOption[]; selected: string[]; onToggle: (v: string) => void; name: string }) {
  return (
    <ul className="space-y-1" aria-label={name}>
      {options.map((o) => (
        <li key={o.value}>
          <label className="flex min-h-9 cursor-pointer items-center gap-3 rounded-md px-1 text-base text-ink hover:bg-raised">
            <input type="checkbox" className="h-4 w-4 shrink-0 accent-copper" checked={selected.includes(o.value)} onChange={() => onToggle(o.value)} />
            <span className="flex-1">{o.label}</span>
            <span className="tabular text-sm text-ink-mute">{o.count}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

const toggle = <T extends string>(list: T[], v: T): T[] => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function ProductFilters({ facets, state, market, onChange }: Props) {
  const sym = currencyForMarket(market) === 'USD' ? '$' : '₹';
  const [min, setMin] = useState(state.min?.toString() ?? '');
  const [max, setMax] = useState(state.max?.toString() ?? '');
  useEffect(() => {
    setMin(state.min?.toString() ?? '');
    setMax(state.max?.toString() ?? '');
  }, [state.min, state.max]);

  const applyPrice = () => {
    const lo = min === '' ? undefined : Math.max(0, Number(min));
    const hi = max === '' ? undefined : Math.max(0, Number(max));
    if (lo != null && hi != null && lo > hi) return onChange({ ...state, min: hi, max: lo });
    onChange({ ...state, min: lo, max: hi });
  };

  const bucketActive = (b: { min: number; max: number }) => state.min === b.min && state.max === b.max;

  return (
    <div>
      {facets.types.length > 0 && (
        <Section title="Type">
          <CheckList name="Product type" options={facets.types} selected={state.types} onToggle={(v) => onChange({ ...state, types: toggle(state.types, v) })} />
        </Section>
      )}
      {facets.genders.length > 0 && (
        <Section title="For">
          <CheckList
            name="Gender"
            options={facets.genders}
            selected={state.genders}
            onToggle={(v) => onChange({ ...state, genders: toggle(state.genders, v as ListingState['genders'][number]) })}
          />
        </Section>
      )}
      {facets.families.length > 0 && (
        <Section title="Fragrance family">
          <CheckList name="Fragrance family" options={facets.families} selected={state.families} onToggle={(v) => onChange({ ...state, families: toggle(state.families, v) })} />
        </Section>
      )}
      {facets.materials.length > 0 && (
        <Section title="Material">
          <CheckList name="Material" options={facets.materials} selected={state.materials} onToggle={(v) => onChange({ ...state, materials: toggle(state.materials, v) })} />
        </Section>
      )}

      <Section title="Price">
        {facets.buckets.length > 0 && (
          <ul className="mb-3 space-y-1" aria-label="Price ranges">
            {facets.buckets.map((b) => (
              <li key={b.label}>
                <label className="flex min-h-9 cursor-pointer items-center gap-3 rounded-md px-1 text-base text-ink hover:bg-raised">
                  <input
                    type="radio"
                    name="price-bucket"
                    className="h-4 w-4 shrink-0 accent-copper"
                    checked={bucketActive(b)}
                    onChange={() => onChange({ ...state, min: b.min, max: b.max })}
                  />
                  <span className="tabular flex-1">{b.label}</span>
                  <span className="tabular text-sm text-ink-mute">{b.count}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            applyPrice();
          }}
        >
          <label className="sr-only" htmlFor="price-min">
            Minimum price
          </label>
          <input id="price-min" inputMode="numeric" pattern="[0-9]*" placeholder={`${sym} min`} value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ''))} onBlur={applyPrice} className="input h-9 px-2 text-sm" />
          <span className="text-ink-mute" aria-hidden="true">
            to
          </span>
          <label className="sr-only" htmlFor="price-max">
            Maximum price
          </label>
          <input id="price-max" inputMode="numeric" pattern="[0-9]*" placeholder={`${sym} max`} value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ''))} onBlur={applyPrice} className="input h-9 px-2 text-sm" />
          <Button type="submit" variant="secondary" size="sm">
            Apply
          </Button>
        </form>
      </Section>

      {facets.maxDiscount >= DISCOUNT_STEPS[0] && (
        <Section title="Discount" defaultOpen={false}>
          <ul className="space-y-1" aria-label="Minimum discount">
            {DISCOUNT_STEPS.filter((d) => d <= facets.maxDiscount).map((d) => (
              <li key={d}>
                <label className="flex min-h-9 cursor-pointer items-center gap-3 rounded-md px-1 text-base text-ink hover:bg-raised">
                  <input type="radio" name="discount" className="h-4 w-4 shrink-0 accent-copper" checked={state.minDiscount === d} onChange={() => onChange({ ...state, minDiscount: d })} />
                  {d}% off or more
                </label>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Availability">
        <label className="flex min-h-9 cursor-pointer items-center gap-3 rounded-md px-1 text-base text-ink hover:bg-raised">
          <input type="checkbox" className="h-4 w-4 shrink-0 accent-copper" checked={state.inStock} onChange={() => onChange({ ...state, inStock: !state.inStock })} />
          In stock only
        </label>
      </Section>
    </div>
  );
}
