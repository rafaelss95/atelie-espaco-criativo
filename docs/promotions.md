# Promotion data

Promotion rules are stored in the `promotion_rules` table in Cloudflare D1. The storefront reads active rules from `GET /api/promotions`, and applies the same rules to catalog prices, product pages, and cart totals.

Migration `0003_create_store_data.sql` creates the initial five percent store-wide rule. Edit promotion records in D1 after the migration has run. The API is read-only and does not expose a public editing endpoint.

Rules support percentage and fixed amount discounts. Their scope can include every product, selected products, excluded products, or selected catalog categories. Optional start and end timestamps control when a rule applies. Rules do not stack, and final prices never fall below zero.
