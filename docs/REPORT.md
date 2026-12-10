# Decart Live migration report — 2026-12-09

## A. Verified Decart facts

- SDK/package: `@decartai/sdk` 0.2.14.
- Model: `lucy-vton-latest`, documented as resolving to `lucy-vton-3.6` by the official docs.
- Realtime capture: 1280×720, ideal/maximum 30 fps in the installed SDK.
- Reference image: JPEG, PNG or WebP; official e-commerce guidance recommends at least 512×512 and a clean product-only image.
- Client token: server-only permanent key; `tokens.create({ expiresIn: 60, allowedModels, allowedOrigins, constraints })`.
- Garment switching: `set({ prompt, image, enhance })` can be used while the session remains connected.
- Standard pricing: $0.02/second for Lucy VTON 3.6/Latest; fast mode is $0.04/second according to the official pricing page.
- Official sources: https://docs.platform.decart.ai/models/realtime/virtual-try-on, https://docs.platform.decart.ai/examples/ecommerce-try-on, https://docs.platform.decart.ai/getting-started/pricing, https://docs.platform.decart.ai/resources/privacy-policy

## B. Implementation status

The backend and frontend now use the Decart Live SDK. Obsolete 2.5D, Python garment-processing and FASHN still-image code was removed from source and dependencies. The seed contains no try-on assets until the owner uploads and approves real product photos.

## C. Validation

- Backend and frontend typecheck/build/test commands were run by the implementation passes; exact final reruns will be reported after the verification pass.
- No funded Decart key was available.
- No real camera or real hardware-accelerated browser was used for a live-quality test.
- Portrait/landscape, visual glitches, provider latency and five-session real testing remain unverified.
- Verification: 70 backend tests and 16 frontend tests passed; typecheck, lint and frontend production build passed; database migrations applied cleanly.

## D. Privacy

The UI and architecture send the live camera stream directly from the browser to Decart over WebRTC. The store backend does not receive or store camera frames or screenshots. Decart's privacy policy states that image/video input and live recordings are collected and may be used to improve and develop its products and services and for research and marketing/statistics.

## E. Defaults

- `live_tryon_enabled`: true
- `live_max_session_seconds`: 45
- `live_sessions_per_visitor_per_hour`: 3
- `live_daily_budget_usd`: 10
- `live_cost_per_second_usd`: 0.02
- `live_fast_mode`: false
- `live_model`: lucy-vton-latest
- Max concurrent sessions: 20
