# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Shoppers who want to see a garment on their own body before buying.
- Store owners and staff who add, approve, test and monitor virtual try-on garments.

## Product Purpose

Provide an Arabic RTL clothing storefront with a live AI virtual try-on experience powered by a hosted provider. The customer's camera is used only in their browser and is streamed directly to the provider; the store's servers do not receive or store camera frames.

## Positioning

A single-store clothing experience where the live camera output is rendered by Lucy VTON, without a local 2.5D garment mesh engine.

## Operating Context

- Local development on desktop and mobile browsers over localhost or a local HTTPS network address.
- Arabic is the primary interface language and the layout is RTL.
- Cash on delivery, WhatsApp order link and an online-payment stub remain supported.

## Capabilities and Constraints

- Decart Realtime Lucy VTON is the live provider.
- Session cost and concurrency limits are enforced by the backend.
- The permanent Decart API key stays in server environment variables.
- Garment uploads are simple product photos: original and normalized copies only.
- The removed 2.5D, Python processor and FASHN stacks must not remain in source or configuration.

## Brand Commitments

- Arabic-first copy and respectful, clear camera/privacy guidance.
- No deceptive visual-quality claims before real-camera testing.

## Evidence on Hand

- Existing storefront, admin, auth, catalog, cart, checkout and order flows.
- No funded Decart key or real-camera validation evidence is yet confirmed.

## Product Principles

- Protect the customer camera stream and never store it on the store server.
- Make provider cost limits visible and enforceable.
- Keep the admin workflow simple: upload, approve, test.
- Preserve working unrelated storefront features.
- Remove obsolete implementation rather than maintaining parallel engines.
