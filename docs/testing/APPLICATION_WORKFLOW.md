# CosmicLife application workflows

## Customer workflow

| Journey | Implemented evidence | Notes |
|---|---|---|
| Homepage/catalog | /; HomePage, CatalogProvider | Public products, categories and banners |
| Collections/categories | /collections/:slug | Product listing and filters |
| Search | SearchOverlay and catalog helpers | Verify whether current filtering is local or server-backed |
| Product details/gallery | /products/:slug; ProductGallery | Product slug resolved from loaded catalog |
| Register/login/logout | /account; auth API | Signup, signin, current user, signout |
| Password reset | forgot/password, verify-otp, reset-password | Security gap: reset endpoint does not bind reset to verified OTP |
| Account/addresses | /account; address API | Update currently leaves state and phone unchanged |
| Cart | CartDrawer; cart API | Server stock and quantity limits apply |
| Coupon | Checkout preview; coupon service | Server-side evaluation |
| Checkout preview | GET /api/checkout/preview | Authenticated by default |
| COD | POST /api/checkout with COD | CONFIRMED, PENDING_COD, cart cleared, coupon redeemed |
| Razorpay | POST /api/checkout with RAZORPAY | PENDING_PAYMENT; stock reserved |
| Payment verify/webhook | /api/payments/verify; public webhook | Signature validation and order state |
| Orders/invoice | /account/orders/:orderId | Customer ownership check for order |
| Sign out | Zustand clear + server signout | Verify persisted local state and cookie behavior |

Not implemented or not a first-class journey: /build-your-box redirects to /collections/all; no customer-facing cancel/return/refund endpoint was found. Do not describe Build Your Own Box as functional.

## Admin workflow

| Journey | Implemented API/UI | Notes |
|---|---|---|
| Admin auth | AdminLayout + ROLE_ADMIN | Verify UI and direct API enforcement |
| Dashboard | /admin | Test source-derived totals |
| Product CRUD | /api/admin/{categoryId}/products and /api/admin/products/{id} | Stock is edited as product data |
| Product gallery | /api/admin/products/{id}/image and image subroutes | Cloudinary external side effect |
| Category CRUD | /api/admin/categories; singular /api/admin/category/{id} | Icon upload supported |
| Product types | /api/admin/categories/{id}/product-Type; /api/admin/product-Type/{id} | Category association |
| Banners | /api/admin/banners | CRUD, active, reorder and image operations |
| Coupons | /api/admin/coupons | Create/update/deactivate |
| Orders | /api/admin/orders | Status transitions enforced by service |
| Users/customers | /api/admin/users, search and userId lookup | Read/search only; no disable, delete, edit or role-change endpoint found |

## Actual order lifecycle

- COD: CONFIRMED + PENDING_COD; stock decremented; coupon redeemed; cart cleared.
- Razorpay: PENDING_PAYMENT + CREATED; stock decremented at order creation.
- Successful verify or payment.captured webhook: PAID + CAPTURED; coupon redeemed and cart cleared.
- payment.failed records failure reason; pending order later expires.
- Scheduled expiry after configured 15 minutes cancels order, marks payment failed and releases stock.
- Late captured payment after cancellation attempts a refund; failure is recorded for manual processing.
- Repeated paid notification is guarded by current order status; test concurrent verify/webhook races.

Order status transitions available to admin: PAID to CONFIRMED or CANCELLED; CONFIRMED to SHIPPED or CANCELLED; SHIPPED to DELIVERED. Invalid transitions should be rejected.
