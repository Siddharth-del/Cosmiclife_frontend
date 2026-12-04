import type { Currency, Market } from '@/types/api';

const cache = new Map<string, Intl.NumberFormat>();

function formatter(currency: Currency, whole: boolean): Intl.NumberFormat {
  const key = `${currency}:${whole}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    });
    cache.set(key, f);
  }
  return f;
}

/** Format a minor-unit amount (paise / cents). Whole amounts drop the decimals: ₹1,499 vs ₹1,499.50. */
export function formatMoney(minor: number | null | undefined, currency: Currency | string = 'INR'): string {
  const value = Number(minor ?? 0) / 100;
  const cur: Currency = currency === 'USD' ? 'USD' : 'INR';
  return formatter(cur, Number.isInteger(value)).format(value);
}

export function currencyForMarket(market: Market): Currency {
  return market === 'INTL' ? 'USD' : 'INR';
}
