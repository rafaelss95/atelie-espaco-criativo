# Shop data

Cloudflare D1 stores the customer feedback and the school labels.

`GET /api/feedbacks` returns the active feedback cards in display order. The home page asks for them after it loads. The endpoint is read-only.

A preview keeps only the rating of each card, takes the rest from the samples of `source/sample-feedbacks.ts`, and places them in the state of the shop. The build of `main` leaves the samples out. Delete that file when the feedback of the labels is in a migration.

`GET /sitemap.xml` lists the home page, the address of each active label, and the privacy policy. While the `school_labels` table does not exist in the database, it lists only the home page and the privacy policy.

The pages of the labels do not wait for the API. The build reads them from the migrations.

The local browser-test server applies the migrations to its temporary SQLite database, so local answers use the same data shape as D1.

Apply migrations with this command:

```sh
npx wrangler d1 migrations apply atelie-espaco-criativo --remote
```

Apply `0006_delete_party_products.sql` only after the site without the party catalog is live, because the earlier site still reads those products. Export the database first and keep the copy out of the repository.

Manage these records with later D1 migrations.
