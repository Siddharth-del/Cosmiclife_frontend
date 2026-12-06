# CosmicLife storefront refresh

This refresh builds on the existing React + Vite + Tailwind implementation and keeps the existing API client, auth store, checkout, Razorpay, cart, order, returns, seller and admin routes intact.

## Storefront changes

- Homepage discovery is organized around live backend categories and products, with a new-arrivals shelf and category-specific product shelves.
- Fragrance-only discovery and gifting-first promotional sections were removed from the multi-category homepage. Fragrance-specific routes and product detail data remain available where relevant.
- Category discovery uses neutral editorial headings and responsive category cards.
- Desktop navigation and mega menus use a compact retail hierarchy, sentence-case labels and the existing category/product-type data.
- Product cards use a consistent image stage, readable product names, clearer price hierarchy and restrained quick-view / quick-add actions.
- Global typography, spacing, focus treatment and motion were refined around a white, light-gray and charcoal interface with the brand pink accent (#FF3F6C).

## Backend-driven behaviour retained

- Products and product images: existing public product API and Cloudinary URLs.
- Categories and product types: existing public category and product-type APIs.
- Hero banners: existing public banner API; the current designed fallback remains when no live banner is returned.
- Authentication, JWT bearer token handling, guest/server cart, address management, Razorpay verification, COD, orders, returns/exchanges and admin/seller pages remain on their existing API paths.

## Backend contract gaps (not fabricated in the frontend)

The current `ProductDTO` does not expose a brand field, rating/review aggregates, or popularity/sales metrics. Brand and rating filters, and defensible Trending/Bestseller shelves, therefore need corresponding backend fields or endpoints before they can be implemented using real data. The frontend does not synthesize those values.

## Design methodology attribution

This pass uses the audit and ordered design-review approach described by Unslop, created by Damir Sokolovsky: https://github.com/heydamir/unslop. See [UNSLOP-ATTRIBUTION.md](./UNSLOP-ATTRIBUTION.md). The Unslop skill is licensed under CC BY 4.0.

## Verification

- Earlier source audit parsed all 163 `.ts` / `.tsx` files with zero syntax diagnostics.
- A full build, lint and Vitest run have not yet been executed against this branch. CI or a local network-enabled environment must run `npm ci`, `npm run build`, `npm run lint` and `npm test` before production deployment.
