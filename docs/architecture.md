# Architecture

## Components

| Component | Tech | Role |
|---|---|---|
| Web app (`frontend/`) | React 19, Vite, TypeScript, Tailwind 3, GSAP, TanStack Query, Zustand, React Router | Storefront, customer account, admin panel, live try-on |
| Live try-on (`frontend/src/features/tryon`) | Decart `@decartai/sdk`, WebRTC, GSAP | Browser streams camera directly to Decart and receives rendered live video |
| API (`backend/src`) | Node, Express 5, TypeScript, Knex + mysql2, Zod, JWT, multer, sharp, pino | REST API, auth/RBAC, catalog, cart, orders, admin, Decart session tokens |
| Database | MySQL 8 (InnoDB, utf8mb4) | Store data, live-session usage, budget/concurrency admission |
| Live provider | Decart SDK (`@decartai/sdk`) | Mints a restricted client token for browser Live sessions |

```
Browser ──/api, /uploads──▶ Vite dev server (proxy) ──▶ Express API ──▶ MySQL
   │                                                       └──▶ Decart token API
   └── short-lived token ──▶ Decart Live (browser-to-provider camera session)
```

## Garment data flow

1. Admin uploads a garment photo for a color (`POST /api/admin/products/:id/garments`). The API validates the real format, pixel count and minimum 512×512 dimensions.
2. The original is retained, and a metadata-stripped normalized copy is stored with its longest side capped at 2048 px. The asset begins in `draft`; there is no processing queue.
3. Admin approves or rejects the image. Only approved assets are returned by `GET /api/products/:slug/tryon-assets`.
4. The storefront requests `POST /api/tryon/session` with product and garment IDs. The API checks publication/approval, budgets and IP/visitor/concurrency limits, records a server-timestamped session and asks Decart for a 60-second client token restricted to `lucy-vton-latest` and configured origins.
5. The client calls `POST /api/tryon/session/:id/end` with its opaque session key. A periodic worker marks stale sessions expired and finalizes duration/cost; the server stores no camera frames.

## Browser live try-on

The browser acquires a 1280×720 / 30 fps camera stream, sends it to Decart over WebRTC, and attaches the rendered stream to the try-on video element. The backend only mints short-lived tokens and maintains session accounting. It does not receive or store camera frames or screenshots.

## Backend modules

Each domain under `backend/src/modules/<domain>` is split into `*.routes.ts` (wiring), `*.controller.ts` (HTTP only), `*.service.ts` (business logic), `*.repository.ts` (all SQL), `*.schemas.ts` (Zod) and types/mappers. Cross-cutting code lives in `middleware/` (auth/RBAC, CSRF, validation, upload inspection, rate limits, errors), `adapters/` (storage, mail, payment, Decart provider), `core/` (errors, logger, crypto) and `config/` (env).

Adapters with swappable implementations:

- `StorageAdapter` → `LocalDiskStorage` (S3-compatible can be added).
- `MailAdapter` → `ConsoleMail` (dev) / `SmtpMail`.
- `PaymentProvider` → `CashOnDelivery` (working) / `OnlinePaymentStub` (OPEN decision).
- `LiveTryOnProvider` → `DecartProvider`.

## Security summary

helmet headers, CORS allowlist, Zod validation everywhere, parameterized queries only (Knex), bcrypt password hashes, short-lived JWT access token in memory + rotating refresh token (hashed in DB) in an httpOnly SameSite cookie, double-submit CSRF for cookie-authenticated endpoints, login rate limit + temporary lockout, real image sniffing + pixel limit + random names + normalized uploads, uploads served read-only with `nosniff` and a sandbox CSP, RBAC on every admin route, audit log for admin actions, logs without bodies/cookies/query strings/images, short-lived Decart client tokens restricted by model and browser origin, and server-side daily budget/IP/visitor/concurrency limits. Camera frames are not proxied through or stored by the backend.

## Deviations from the brief's schema

- `users.must_change_password` (forces the seeded owner / new staff to change the password).
- `order_items.product_id` (keeps the product link for reporting when a variant is deleted).
- `product_variants.updated_at/created_at`.
