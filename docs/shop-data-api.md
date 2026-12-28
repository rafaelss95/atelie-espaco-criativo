# Shop data

Cloudflare D1 stores the customer feedback and the school labels.

## Feedback

`GET /api/feedbacks` returns the active feedback cards in display order. The home page asks for them after it loads. The endpoint is read-only.

The texts are what customers wrote, with only the spelling corrected. The city, the product, and the quantity stay empty while the shop does not know them, and the card leaves out what is empty. A customer without a confirmed name is `Cliente do Ateliê`.

A preview puts sample names, places, and products from `source/sample-feedbacks.ts` on the cards, so the shop can judge the look. The build of `main` leaves them out.

The repository is public, so an account, a phone number, or a picture of a customer never enters it.

## School labels

Each school label has its own address under `/catalogo`. Its text, price, and options come from the `school_labels` table. The `material_kind` of a label says what it is made of, and stays empty where the shopper chooses the material. An extra that adds to the price of any label comes from `school_label_extras`. The build reads the migrations, so a change of a label is a new migration and a new publication.

The pages of the labels do not wait for the API. The build reads them from the migrations.

The production time of each label comes from `school_label_production_times`, in business days. A label has one row for each quantity where its time changes, and the row of one unit is required. The quantity counts how many of the item an order takes, not the labels inside it. The pages offer no quantity yet, so they read only the row of one unit.

The page of an item tells its own production time. The home page tells the shortest and the longest, or a single time when every item takes the same.

## Sitemap

`GET /sitemap.xml` lists the home page, the address of each active label, and the privacy policy. While the `school_labels` table does not exist in the database, it lists only the home page and the privacy policy.

## Migrations

The local browser-test server applies the migrations to its temporary SQLite database, so local answers use the same data shape as D1.

Apply migrations with this command:

```sh
npx wrangler d1 migrations apply atelie-espaco-criativo --remote
```

Apply `0006_delete_party_products.sql` only after the site without the party catalog is live, because the earlier site still reads those products. Export the database first and keep the copy out of the repository.

Apply `0009_replace_feedbacks.sql` only after the site that accepts a feedback without a city is live, because the earlier site hides the whole section when one is empty.

Manage these records with later D1 migrations.
