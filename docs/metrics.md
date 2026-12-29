# Metrics

The shop measures the visits and records how people use the site, the same way as the Natal Colorido shop. It has no ad pixel.

## Identifiers

Every project identifier lives in `publishedMetrics`, in `source/metrics.ts`. While one of them is `null`, its metric is off. The page loads nothing for it, and the texts about it stay out of the privacy policy.

<!-- sort:identifiers -->

- `recorderKey` is the project API key of PostHog, from the project settings. `recorderHost` changes only for a project in the EU
- `visitsToken` is the `token` of the Cloudflare Web Analytics snippet

<!-- /sort:identifiers -->

These identifiers are public, since the browser of every visitor reads them. The secret scan would still take them for secrets, so `.gitleaks.toml` allows them by their value.

The token belongs to this shop alone. The key is the one of the Natal Colorido shop, since both share a project of PostHog. Every event carries the address of its site in `$host`, and every recording starts with the address of its page, so filter by the host of `shop.website` to see this shop alone. A change of the settings of that project reaches both shops.

Only the build of `main` uses them. A preview and a local build measure nothing. A branch preview shows the notice and the whole privacy policy for review without loading the recorder. Wherever the notice appears, the Cookies button in the footer opens it again. The browser tests build the site with `SAMPLE_METRICS=on`, which uses made up identifiers, and answer every outside request themselves.

## Settings outside the repository

- In Cloudflare, use the manual snippet. The automatic setup would count each visit twice. The token only counts the visits to the domain of `shop.website`
- In PostHog, turn on the session replay and Discard client IP data

## Cookie notice

Outside branch previews, the notice shows only when the recorder is configured. Its answer stays in the browser. The look and the behavior follow the Natal Colorido shop, and the texts leave the ads out. On a wide screen the notice stays on the right and may cover part of the order button until the visitor answers. The start of the button stays free. On a phone the notice stands on the order bar, and goes back to the foot of the screen when the bar leaves.

The recorder waits for the visitor to accept. After acceptance, the shop shares a random UUID between tabs through local storage under `atelie-recorder-id`. It supplies that anonymous `distinct_id` to PostHog before the first page view and keeps the SDK persistence in memory.

If the browser cannot save the answer or the ID, an explicit acceptance still allows recording in memory. An unsaved answer lasts across client navigation in the same document. A reload asks again, and a changed answer from another tab takes precedence.

Refusing or clearing the answer removes the ID even before the recorder loads, drops queued events and stops capture. A new acceptance starts with a fresh ID. Each acceptance owns its pending load so an earlier callback cannot start capture after a change of mind.

Web Analytics sets no cookie, so it does not depend on the answer.

## Parts of PostHog

`src/scripts/recorder-client.ts` loads the small build of PostHog and only the parts that the shop uses, which are the clicks, the heatmaps, the page views, and the session replay. Another feature, such as error tracking, feature flags, or the toolbar, does nothing until its extension enters that file.

The recorder holds a recording until the visitor does something after it starts. A test that waits for a recording acts on the page while it waits.

## Events

| Event              | Sent to | When                                                                  |
| ------------------ | ------- | --------------------------------------------------------------------- |
| `order_started`    | PostHog | A field or a choice of the order changes for the first time           |
| `photo_enlarged`   | PostHog | The visitor opens the larger photo of an item                         |
| `photos_passed`    | PostHog | The visitor passes to another photo, on the page or in the larger one |
| `whatsapp_clicked` | PostHog | A WhatsApp link is clicked                                            |

Every event of an item carries its `label`. PostHog also counts the pages and the clicks by itself.

A click carries `location`, the part of the page it came from, which is the `data-part` around the link. A new name for that part splits its clicks in PostHog in two, so `label-order-link` keeps its name. A click means that WhatsApp was called, not that an order was made. On the page of an item every WhatsApp link carries the order, so the click tells what was chosen.

| Property       | What it tells                                                                   |
| -------------- | ------------------------------------------------------------------------------- |
| `hasStudent`   | Whether the order takes the child as an extra                                   |
| `material`     | `acrylic`, `paper`, or `vinyl`, from the item or from the choice of the visitor |
| `quantity`     | The amount of stickers, where the visitor chooses it                            |
| `size`         | The mark of the size, where the visitor chooses it                              |
| `totalInReais` | The total on the page, with the extra                                           |

The other events of an item are sent once each time its page opens, and they carry nothing else. They compare the visitors who started an order, or who looked at the photos, with the ones who reached WhatsApp.

- An order can reach WhatsApp without `order_started`, because the first choices are already made
- The start of an order never tells which field changed, nor what it says
- A photo that the page passes by itself does not count, as when the name shows on the desk or a size brings its photo. Neither does a photo that only follows a resting mouse, nor a larger photo that opens from its address
- Nothing before the visitor accepts is sent later. If the visitor accepts in the middle of an order, the next change starts it

A dialog has its own address, and it is not another page. PostHog counts a page only when the path changes. Web Analytics watches the history too and keeps nothing after the question mark, so an opened dialog may count as one more view of the same page there.

## Details of the child

The class, the name, the notes, the school, and the theme of an order never reach a metric. The WhatsApp links carry them in their address, so the site keeps them out.

- The choices of an order come from `measuredChoice`, which knows only the options of the shop, and never from a field with text
- The recorder masks every field and cuts the message out of the links
- A part of the page that repeats what was typed carries `data-private`, and the recorder masks its text
- `withoutOrderMessages` cuts the message out of every event of PostHog

`tests/browser/metrics.spec.ts` fills an order with the real recorder and fails if one of these details leaves the page. Keep that test when the form changes.
