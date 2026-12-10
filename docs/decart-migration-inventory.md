# Decart migration inventory

## Backend

## Backend

- ~~`backend/garment-processor/` and `backend/scripts/processor.mjs`~~: removed.
- ~~`backend/src/adapters/processor/` and FASHN try-on adapters~~: removed.
- ~~`backend/src/jobs/garmentWorker.ts`, `garmentJob.handler.ts`, and `garmentJobs.repository.ts`~~: removed.
- `backend/src/modules/tryon/`: Decart sessions and usage accounting.
- Environment variables: `DECART_API_KEY`, `LIVE_TRYON_*`.
- Settings: `live_tryon_enabled`, budget, estimated rate, session duration, IP/visitor limits and concurrency.
- Database migration removes `garment_jobs` and obsolete garment-processing columns, and reshapes `tryon_usage`.

## Frontend

- `frontend/src/features/tryon/engine/`, MediaPipe assets and Three.js/GLSL engine files: removed.
- FASHN still-image capture/result components and engine debug components: removed.
- Dependencies `@mediapipe/tasks-vision`, `three` and `@types/three`: removed.

## Data and assets

- Existing seed garment photos remain; the seed flow no longer processes or auto-approves them.
- `tryon-tuning.md` now documents Decart session settings and the provider-testing boundary.
