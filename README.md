# Clothing store with live camera virtual try-on

A single-store clothing website (Arabic, RTL) with a storefront, admin panel, and live camera try-on. The backend now issues restricted, short-lived Decart Live tokens; uploaded garment photos are reviewed by an admin before use.

Everything runs **locally** on the owner's laptop (no deployment yet). CPU only — no NVIDIA GPU needed.

```
frontend/   React + Vite + TypeScript + Tailwind + GSAP, storefront and admin panel
backend/    Node/Express API (TypeScript, Knex/MySQL), migrations, seeds, tests
backend/    Decart Live token/session API and simplified garment-photo storage
docs/       Architecture, OpenAPI, try-on tuning & limitations, Arabic admin guide, final report
```

## 1. Requirements

| Tool | Version |
|---|---|
| Node.js | 22.22.2+, 24.15+, or 26+ (26 recommended) |
| MySQL / MariaDB | MySQL 8.x or XAMPP MariaDB 10.4+ |

First run downloads (once, then cached locally):

| What | Size |
|---|---|
| npm packages (backend + frontend) | ~475 MB on disk |
| Playwright Chromium (only for E2E tests) | ~700 MB |

## 2. Setup

```powershell
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
```

Edit `backend/.env` (at least `DB_*` and `JWT_ACCESS_SECRET`). Set the server-only `DECART_API_KEY` to enable Decart Live sessions.

```powershell
npm install
npm run install:all
```

### Database

Start MySQL 8 or XAMPP MariaDB locally, then connect as a database administrator and create the application databases and user:

```sql
CREATE DATABASE store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE store_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'store'@'127.0.0.1' IDENTIFIED BY 'store_dev_pw';
GRANT ALL ON store.* TO 'store'@'127.0.0.1';
GRANT ALL ON store_test.* TO 'store'@'127.0.0.1';
```

Then migrate and load demo data (the seed **resets** the database; demo garment photos remain in draft until reviewed):

```powershell
npm run db:migrate
```

```powershell
npm run db:seed
```

## 3. Run

```powershell
npm run dev
```

This starts the API (http://localhost:4000) and the web app (http://localhost:5173). No separate garment processor is required.

- Storefront: http://localhost:5173
- Admin: http://localhost:5173/admin — owner `owner@store.local` / `ChangeMe123!` (from `SEED_OWNER_*`; you must change it on first login), staff `staff@store.local` / `Staff12345!`
- Demo customers: `sara@example.com` / `Customer123!`
- API docs (Swagger UI, dev only): http://localhost:4000/api/docs

The camera works on `http://localhost` without HTTPS.

## 4. Testing on a phone (HTTPS on the local network)

Browsers only allow the camera on HTTPS (except localhost). Two options:

**A. Self-signed HTTPS dev server (simplest):**

```powershell
npm run dev:phone
```

Stop any existing `npm run dev` process first. Set `APP_ORIGINS` in `backend/.env` to include `https://<your-laptop-LAN-IP>:5173` and set `COOKIE_SECURE=true`. Start `npm run dev:phone`, then open `https://<your-laptop-LAN-IP>:5173` on the phone while it is on the same Wi-Fi; accept the local certificate warning and allow camera access. The command starts the API and HTTPS frontend together. The Vite proxy forwards `/api` and `/uploads` to the API.

**B. Trusted certificate with mkcert:** run `mkcert -install`, then `mkcert 192.168.1.20`, and configure Vite `server.https` with the generated files (see `frontend/vite.config.ts`), or use a tunnel such as `cloudflared tunnel --url http://localhost:5173`.

## 5. Tests and checks

```powershell
npm test
```

Runs the API suite (Vitest + Supertest against `store_test`) and frontend unit/component tests (Vitest + Testing Library).

```powershell
npm --prefix frontend run test:e2e
```

Playwright E2E (needs API running and a freshly seeded DB). Try-on tests use Chromium's fake camera; set `E2E_PERSON_VIDEO=/path/to/person.y4m` to feed a real recording.

```bash
npm run lint
```

```bash
npm run typecheck
```

## 6. Configuration

All variables are documented in `backend/.env.example` (API + Decart) and `frontend/.env.example`. Owner-editable live try-on settings (enable switch, daily budget, estimated hourly cost, per-IP/visitor limits, session duration and concurrency) live in the admin **Settings** page.

## 7. Documentation

- `docs/architecture.md` — components, data flow, modules
- `docs/openapi.yaml` — REST API contract
- `docs/tryon-tuning.md` — how to tune the live engine and the improvement ladder
- `docs/tryon-limitations.md` — known limitations
- `docs/admin-guide-ar.md` — دليل صاحب المتجر (تصوير القطع واعتمادها)
- `docs/REPORT.md` — final report: what was built, test results, measurements, open decisions
