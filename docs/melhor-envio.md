# Melhor Envio integration

The Cloudflare Worker serves the static Astro site and the `/api/shipping-quotes` endpoint. The endpoint reads product weight, dimensions, and insurance value from the `products` table in Cloudflare D1. A request carries only product IDs, quantities, and the destination postal code.

The pages do not offer a shipping quote. The store delivers in Aracaju and agrees on the fee through WhatsApp, so only the Worker keeps the integration.

## Application setup

Create a Melhor Envio application and register this exact callback URL:

`https://atelie.espacocriativo.workers.dev/api/shipping/callback`

Request only the `shipping-calculate` permission. Protect `/api/shipping/connect` with a Cloudflare Access application that permits only the store owner. The Worker also checks the authenticated email against `OWNER_EMAIL`.

Set the application credentials as Worker secrets:

```sh
npx wrangler secret put MELHOR_ENVIO_CLIENT_ID
npx wrangler secret put MELHOR_ENVIO_CLIENT_SECRET
```

The store owner authorizes the integration by opening:

`https://atelie.espacocriativo.workers.dev/api/shipping/connect`

The Worker stores OAuth tokens in its Durable Object and refreshes them before expiry. The callback and token exchange happen server-side.

## Shipping measurements

The product records in D1 currently contain provisional shipping measurements. Replace them with measured product weights and dimensions before enabling live quotes. After that, set `SHIPPING_MEASURES_CONFIRMED` to `true` in the Worker environment.

The origin postal code is stored as `STORE_ORIGIN_POSTAL_CODE`. Until the credentials and the confirmed measurements exist, the quote endpoint answers that the shipping is not configured, and the shop asks the buyer to confirm it on WhatsApp.
