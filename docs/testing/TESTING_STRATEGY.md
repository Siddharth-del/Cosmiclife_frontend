# CosmicLife testing strategy

## Source baseline

Inspected public source trees on 2026-12-03: frontend Siddharth-del/Cosmiclife_frontend (main) and backend cosmicperfume33/CosmicPerfumes_Backend (main), Spring Boot project in Forgex/. Recheck revisions before a release.

Frontend: React 19, TypeScript, Vite 7, React Router 7, Zustand. Scripts: lint, typecheck, build, test (Vitest), test:double and test:e2e. Vitest includes src/**/*.test.ts in Node. Existing Playwright browser suites are in tests/e2e, but Playwright is not a declared package dependency; README installs it ad hoc. Browser suites normally use forgex-double.mjs, a source-derived test double, and explicitly do not prove the real backend works.

Backend: Spring Boot 4.1.1, Java 21, Maven, Spring MVC, Validation, Security, Spring Data JPA, PostgreSQL, JJWT 0.13, Razorpay Java 1.4.8, Cloudinary, Spring Mail and OpenPDF. Existing backend tests contain only a SpringBootTest contextLoads test. No checked-in Mockito/MockMvc/Testcontainers suite was found. No Flyway/Liquibase migration setup was found.

## Architecture

UI pages/components use React Router; Zustand stores cover auth, cart, wishlist, UI and toast. API modules live under src/lib/api and share src/lib/api/client.ts. Backend layers are controller, service, repository, DTO, model/entity, security and config. Entities include User/Role, Address, Category/ProductType/Product/ProductImage, Cart/CartItem, Coupon, Order/OrderItem/Payment and Banner/BannerImage.

## Test pyramid

1. Static quality: frontend ESLint, TypeScript, production build; Maven compile/test.
2. Frontend unit: domain helpers, stores, API client and component behavior.
3. Backend unit: coupon/pricing, stock, order transitions, signature/idempotency.
4. Backend integration: MockMvc + dedicated PostgreSQL.
5. Contract: frontend API paths, payloads, DTOs and statuses against controllers.
6. Full stack: frontend against isolated Spring Boot + PostgreSQL.
7. Browser E2E: Playwright against real app; test double remains a separate fast contract suite.
8. Security/payment: negative authorization, ownership, JWT, webhook and Razorpay test mode.
9. Production build and regression.

## Important constraints

- Frontend fetch uses credentials=omit and sends persisted JWT as Authorization: Bearer.
- Backend AuthTokenFilter reads springBootEcom cookie before Authorization; backend cookie currently has httpOnly(false). Test cookie/header precedence separately.
- Never use production DB. Test profile must fail closed unless TEST_DATABASE_URL points to a dedicated database.
- Use Razorpay test keys and a test webhook secret only. Never charge real money.
- Mock Cloudinary/SMTP at unit boundaries; live tests must use dedicated accounts.
- Use isolated CUSTOMER and ADMIN accounts and deterministic test data. Clean up only test-generated rows.
- Do not alter production configuration or application behavior just to pass tests.
- Test-double success is not a real-backend pass. Blocked is not Passed or Skipped.

## Existing tooling

| Tool | Finding | Decision |
|---|---|---|
| Vitest | Installed; tests exist | Reuse |
| React Testing Library | Not in package dependencies | Add only when component tests are added |
| Playwright | Used but not declared | Pin as devDependency in reviewed change |
| ESLint / TypeScript | Installed | Reuse |
| JUnit 5 / Spring Boot Test | Starter-test dependency | Reuse |
| Mockito / MockMvc | Available transitively; no suite found | Reuse |
| Testcontainers | Not declared | Optional; dedicated local PostgreSQL is acceptable first |
| Maven Wrapper | Present in Forgex/ | Reuse |

## Release gate

No open Critical/High security or payment defect; all P0/P1 cases pass; no unexplained API failures; lint, typecheck, tests and builds pass. Any blocked manual checks require documented risk acceptance. Keep sanitized logs and evidence; never store credentials or customer PII in reports.
