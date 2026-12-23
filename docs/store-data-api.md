# Store data

Cloudflare D1 stores the customer feedback and the school labels.

`GET /api/feedbacks` returns the active feedback cards in display order. The home page asks for them after it loads. The endpoint is read-only.

`GET /sitemap.xml` lists the home page and the address of each active label. While the `school_labels` table does not exist in the database, it lists only the home page.

The pages of the labels do not wait for the API. The build reads them from the migrations.

The local browser-test server applies the migrations to its temporary SQLite database, so local answers use the same data shape as D1.

Apply migrations with this command:

```sh
npx wrangler d1 migrations apply atelie-espaco-criativo --remote
```

Manage these records with later D1 migrations.
