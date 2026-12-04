import type { Market } from '@/types/api';

/** Empty string = same-origin (`/api/...`), which is what the cookie setup expects. */
export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

function detectMarket(): Market {
  const forced = String(import.meta.env.VITE_MARKET ?? '').trim().toUpperCase();
  if (forced === 'IN' || forced === 'INTL') return forced;
  const intlHosts = String(import.meta.env.VITE_INTL_HOSTS ?? '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  const host = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
  return intlHosts.includes(host) ? 'INTL' : 'IN';
}

/** The storefront's market. Decides which price fields we show and what we send to checkout. */
export const MARKET: Market = detectMarket();
export const CURRENCY = MARKET === 'INTL' ? 'USD' : 'INR';
