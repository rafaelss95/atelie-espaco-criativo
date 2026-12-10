# Store data API

Cloudflare D1 stores active catalog categories, customer feedback, promotion rules, and shipping postal code regions. The Worker provides read-only same-origin endpoints for these records.

`GET /api/categories` returns category identifiers and labels in display order. `GET /api/feedbacks` returns the active feedback cards. `GET /api/promotions` returns active pricing rules. `GET /api/shipping-regions` returns postal code ranges and their display labels. The coupon lookup reads the `coupons` table created by migration `0001_create_coupons.sql`.

Migration `0003_create_store_data.sql` creates and seeds the initial categories, feedback, promotion, and postal regions. The local browser-test server applies the migrations to its temporary SQLite database, so local coupon lookups use the same seeded data shape as D1 instead of an inline coupon mock.

Apply migrations before deploying the Worker:

```sh
npx wrangler d1 migrations apply atelie-espaco-criativo --remote
```

The API endpoints are read-only. Manage these records with later D1 migrations or the Cloudflare dashboard.
