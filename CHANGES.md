# Changes in this version

## Bottle photos removed
- Deleted 15 perfume/attar bottle renders from `public/images/campaign/` (hero, hero-mobile, lineup, duel, new-arrival,
  gift-banner, landscape, banner-attar/oud/perfume, cat-attar/perfume, oud-close, world-attar/perfume).
  The three handicraft photographs (no bottles) were kept.
- New `src/components/ui/Backdrop.tsx`: a CSS-only warm gradient used wherever a photo is now absent
  (home hero, gifting banner, About page, collection heroes, category cards, journal cards, navbar mega-menu).
- `image` / `cover` are now optional on collections, categories and journal articles; the journal article page
  skips the cover block when there is none. `og:image` removed from `index.html`.
- Images that the admin uploads for categories/products (from the API) still show as before.

## Endpoints added or fixed (checked against `forgex_website-main`)
| Endpoint | Where |
| --- | --- |
| `GET /api/admin/carts` (the old call went to `/api/carts`, which the backend does not have, so the dashboard "in bags" panel never loaded) | `adminCartApi`, new page `/admin/carts` |
| `GET /api/admin/addresses`, `GET /api/admin/addresses/{id}` | `adminAddressApi`, new page `/admin/addresses` |
| `GET /api/users/addresses/{id}` (the old call went to `/api/addresses/{id}`, which only supports PUT and DELETE) | `addressApi.get` |
| `GET /api/public/products/keyword/{k}`, `/category/{c}`, `/gender/{g}` (answer 302 with a body, so the client now takes an `acceptStatus` option) | `productSearchApi` |
| `GET /api/auth/username` | `authApi.username` |
| `GET /health` (proxied in Vite, `vercel.json`, `render.yaml`) | `healthApi`, "API" badge on the admin dashboard |
| `GET /api/public/detect/currency` | `currencyApi.detect` |

New admin pages: **Addresses** and **Carts** (routes, sidebar links, read-only tables with a detail panel).

## Second round
- **Journal removed**: pages, routes, data, home section, nav and footer links, tests, README. (The backend still has a `JOURNAL` banner placement, so the admin banner screen keeps that label.)
- **Handicraft photos removed**: the last three images in `public/images/campaign/` (brass/metal/copper) are gone; the folder no longer exists.
- **Seller paths**: product, gallery, category, category icon and product-type calls now use `/api/seller/...` as in your updated controllers (they used `/api/admin/...`).
- **Returns**: customer page `/account/returns` (new request, history, cancel; "Return or exchange" link on delivered orders) and admin page `/admin/returns` (list, status filter, approve, reject, mark received, inspect, complete, refund). API in `src/lib/api/returns.ts`.
- **Theme**: Myntra-inspired palette (white, slate `#282C3F`, pink `#FF3F6C`) applied through the colour tokens; headings now use the sans font. See `docs/THEME.md`.

## Third round
- Admin returns now use `/api/admin/returns/...` (filter is `/filter`) and the added steps: schedule pickup, pickup, replacement process and ship, admin cancel, get by id and refund details. The customer endpoints were unchanged.

## Fourth round (fields confirmed from your server log)
- The create call sent `orderNumber`/`type`/`reason`, which the backend rejected (400: "Order ID is required", "Request type is required"). It now sends `orderId`, `requestType` and `description` (the chosen reason is put in front of the details). Customers only ever see order numbers: the link and the lists use the order number, and the app looks up the internal id from the customer's own orders when it sends the request. (The admin Returns screen still shows internal ids, which is for staff.)
- Returns DTO fields now follow the `return_exchange` columns: notes, status timestamps, refund amount and Razorpay refund id.
- `EXCHANGE` as a `requestType` value is assumed (only `RETURN` appears in the log).

## Fifth round: storefront improvements
**Guest bag** `store/guestCart.ts` + `store/cart.ts`: signed-out shoppers can add, change and remove items; the bag lives in this browser (localStorage), shows in the bag drawer, and moves into the account's server cart on sign-in. Checkout (and the drawer's "Sign in to check out" button) is where sign-in is required.
**Home**: cards are smaller (icon-only add-to-bag, 44px tap area), carousels show 2.3 cards on phones and 5 on desktop, sold-out products go last (home shelves, collection pages, scent finder), section spacing is tighter, the hero is a rounded 3:1 banner (2:1 on phones), and a proper `h1` is present.
**Product page (phones)**: square main image, keyboard-accessible thumbnails, tighter title block, and the sticky price + Add to bag bar appears as soon as the real button is below the fold.
**Category-specific content**: "How to wear", bottle-return wording, notes/accords/occasions and the scent finder appear only for perfumes/attars (scent finder and scent filter need at least two scent families). Gifting, Why choose us, footer, newsletter, empty states and site description are category-neutral.
**Search**: suggestions come from real category, product-type and product names.
**Accessibility**: `ink-faint` #666977, `gold-deep` #C41A4C, footer text `ivory/65` and up; 44px targets for wishlist, quick view, quick add, breadcrumbs, footer links, carousel dots and bag controls; headings fixed (home h1, sr-only h2 before product grids, footer h2, empty-state h2).
**Theme**: all categories are white; a category is dark only if the admin sets its theme to "dark". Announcement bar wraps to two lines on narrow phones. Collection hero is 500px tall on phones with its text overlay.

## Not run here
The build environment had no npm registry access, so `npm run build`, `npm run lint` and `npm test` were not run.
Every changed file was syntax-checked with TypeScript. Please run `npm install && npm run build && npm test` once.
