# CosmicLife storefront

React 18 + Vite + TypeScript + Tailwind + React Router 6 + Axios + Zustand + React Hook Form + Lucide.
It talks to the existing Spring Boot backend (`CosmicPerfumes_Backend/Forgex`) and nothing else. No mock data ships in it.

## Run it

```bash
npm install
cp .env.example .env      # then edit VITE_DEV_PROXY_TARGET
npm run dev               # http://localhost:5173
npm run build             # typecheck + production build into dist/
```

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Leave **empty** to call same-origin `/api/...` (recommended). Set a full URL only if the API is on another origin allowed by the backend's `shop.cors.origins`. |
| `VITE_DEV_PROXY_TARGET` | Dev only. Where Vite proxies `/api` (e.g. your deployed backend, or `http://localhost:8080`). |
| `VITE_INTL_HOSTS` | Comma-separated hostnames that are the **USD storefront**. Mirror the backend's `shop.market.intl-origins`. Everything else is the INR storefront. |
| `VITE_MARKET` | Optional `IN` or `INTL` override (dev). |

### Why the dev proxy and same-origin `/api`
The backend sets its JWT as an **HttpOnly, `Secure`, `SameSite=None`, `Path=/api`** cookie and only allows CORS from its production origins (not `localhost`). So:
- The frontend never reads or stores the token (the sign-in body also contains it; it is ignored). Every request uses `withCredentials`.
- In dev, Vite proxies `/api` and relaxes the cookie flags so it works on `http://localhost` (including Safari).
- In production, serve the app and `/api` from one origin. The included `Dockerfile` + `nginx.conf.template` do this: `docker build -t cosmiclife-web . && docker run -p 8080:80 -e API_UPSTREAM=https://your-backend cosmiclife-web`.
- Allow `https://checkout.razorpay.com` in any CSP you add (script, frame, connect).

### Markets
The backend rejects a checkout whose `market` doesn't match the request `Origin`. The app derives the market from the hostname (`VITE_INTL_HOSTS`). In INTL it shows USD prices, hides products with no USD price (the backend can't sell them), hides coupons and COD.

## What each screen calls

| Screen | Endpoints |
| --- | --- |
| Session | `GET /api/auth/user`, `POST /api/auth/signin`, `/signup` (then sign-in), `/signout` |
| Home | `GET /api/public/banners` (HERO, PROMO_STRIP and promo slots), `/public/categories`, `/public/products` |
| Mega menu / filters | `/public/categories`, `/public/product-Type`, plus genders, fragrance families, materials found in products |
| Listing, product page, related | `/public/products` (whole catalogue, cached 5 min) |
| Search + suggestions | `GET /api/public/products/keyword/{kw}` |
| Cart | `GET /carts/users/cart`, `POST /carts/products/{id}/quantity/{n}`, `PUT /cart/products/{id}/quantity/add\|delete`, `DELETE /carts/{cartId}/product/{id}` |
| Cart / checkout totals, coupons | `GET /api/checkout/preview?market=&coupon=` |
| Checkout | `GET/POST /users/addresses`, `/addresses`, `POST /api/checkout`, Razorpay window, `POST /api/payments/verify` |
| Orders | `GET /orders`, `/orders/{id}`, `/orders/{id}/invoice` |
| Returns | `GET/POST /api/customer/return/order` |

Payment flow follows the backend: `POST /checkout` returns Razorpay's **public** key id and order id, the app opens Razorpay, then calls `/payments/verify`. COD is confirmed by `/checkout` itself. The cart is cleared by the server only after payment, so a closed or failed payment leaves it intact.

## CMS banner links
Banner links are authored in the backend, so they must match these routes:
`/` · `/shop` · `/c/:categorySlug` (query: `type`, `gender`, `family`, `material`, `min`, `max`, `stock`, `disc`, `sort`) · `/search?q=` · `/product/:slug` · `/cart` · `/wishlist` · `/account/*`.
Banner theme `DARK` is treated as dark artwork (light text); `LIGHT` as light artwork (dark text).

## Backend limitations (found by reading the code)
These shaped the build. Nothing was invented to cover them.

1. **No product-by-id/slug endpoint, no combined filters, no price/type filter.** The app loads the whole public catalogue once and filters, sorts and paginates client-side. Fine for hundreds or low thousands of products; for more, add server-side filtering and `GET /public/products/{slug}`.
2. **Public lists include inactive rows** (`findAll()` for products, categories and types). The app filters `active === false` out. Better fixed server-side.
3. **Keyword/category/gender product endpoints return HTTP 302** with a body. The app accepts that status explicitly. `ProductController`'s default `sortBy=categoryId` for the category endpoint also looks invalid for the `Product` entity, so the app always passes `sortBy`.
4. **No wishlist API.** The wishlist and "recently viewed" are stored on the device (product ids only, resolved against the live catalogue) and labelled that way.
5. **No reviews, ratings, or variants** exist, so none are shown. "Trending" and "best sellers" can't be derived either (no sales data), so the home page shows New arrivals, Offers (real discounts) and per-category rows.
6. **Password reset is unreachable when logged out.** `/api/auth/forgot/password`, `/verify-otp` and `/reset-password` are not in `permitAll()`, so they need a valid session. Separately, `/reset-password` does not check that the OTP was verified, which would let any signed-in user reset another account by email. The UI omits the flow until the backend is fixed (permit the paths and bind the reset to a verified OTP token).
7. **No profile-update endpoint**, so the profile page is read-only. There is no recipient-name field on addresses.
8. **Address update/delete have no ownership check** in the backend (any signed-in user could edit another's address id). Not exploitable from this UI, but worth fixing.
9. **"Buy now"** adds the item and opens checkout. Checkout always covers the whole cart, because there is no single-item checkout.
10. **No "retry payment" endpoint.** After a failed or closed payment, "try again" creates a new checkout, and the old pending order expires on the backend.
11. Guest carts don't exist: the cart is per account, so adding to cart while signed out sends the shopper to sign in first.

## Structure
`src/services/api` (Axios client + endpoint modules) · `src/features/*` (Zustand stores and domain logic) · `src/components/*` · `src/pages/*` · `src/routes` · `src/utils` · `src/types` (mirrors the Java DTOs).

Design: Instrument Sans + Instrument Serif (self-hosted via Fontsource), a warm neutral ramp with one copper accent, 4px spacing grid, and a single signature element: the paper hang-tag used for discounts and stock states.
