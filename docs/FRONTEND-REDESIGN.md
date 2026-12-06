# CosmicLife storefront refresh

This refresh builds on the existing React + Vite + Tailwind implementation and keeps the existing API client, auth store, checkout, Razorpay, cart, order, returns, seller and admin routes intact.

## Storefront changes

- The homepage now adds a backend-driven category discovery section and a horizontally scrollable **Just arrived** shelf. Both are built from the live category/product catalogue; no sample products or category labels are introduced.
- Desktop mega menus and the mobile menu now include product-type links scoped to their parent category. The links use the existing collection `?type=` filter and the product types returned by the existing public product-type API.
- The About page now discovers its category cards from the active backend categories rather than linking to a fixed Attar/Perfume pair.
- The collection grid no longer adds a fixed Perfume/Attar/Handicraft type filter. Product types are exposed through the existing backend-driven `ProductTypeFilter`, so new categories and product types remain discoverable.

## Backend-driven behaviour retained

- Products and product images: existing public product API and Cloudinary URLs.
- Categories and product types: existing public category and product-type APIs.
- Hero banners: existing public banner API; the current designed fallback remains when no live banner is returned.
- Authentication, JWT bearer token handling, guest/server cart, address management, Razorpay verification, COD, orders, returns/exchanges and admin/seller pages remain on their existing API paths.

## Backend contract gaps (not fabricated in the frontend)

The current `ProductDTO` used by this frontend does not expose a brand field, rating/review aggregates, or popularity/sales metrics. Therefore brand and rating filters, and defensible Trending/Bestseller shelves, need corresponding backend fields or endpoints before they can be implemented using real data. The frontend does not synthesize those values.

## Verification

- TypeScript syntax parse: all 163 `.ts` / `.tsx` source files parsed with zero syntax diagnostics.
- Focused strict TypeScript check: `src/lib/site.ts` and its market dependency passed.
- Full `npm run build`, lint and Vitest could not be run in this workspace because the dependency install did not complete; the available `node_modules` is incomplete (`vite/client` and TypeScript package files are missing). Run `npm ci`, then `npm run build`, `npm run lint` and `npm test` in a network-enabled environment.
