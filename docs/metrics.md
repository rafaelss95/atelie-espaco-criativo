# Metrics

The shop measures the visits and records how people use the site, the same way as the Natal Colorido shop. It has no ad pixel.

## Identifiers

Every identifier lives in `publishedMetrics`, in `source/metrics.ts`. While one of them is `null`, its metric is off. The page loads nothing for it, and the texts about it stay out of the privacy policy.

<!-- sort:identifiers -->

- `recorderKey` is the project API key of PostHog, from the project settings. `recorderHost` changes only for a project in the EU
- `visitsToken` is the `token` of the Cloudflare Web Analytics snippet

<!-- /sort:identifiers -->

These identifiers are public, since the browser of every visitor reads them. The secret scan would still take them for secrets, so `.gitleaks.toml` allows them by their value.

The token belongs to this shop alone. The key is the one of the Natal Colorido shop, since both share a project of PostHog. Every event carries the address of its site in `$host`, and every recording starts with the address of its page, so filter by the host of `shop.website` to see this shop alone. A change of the settings of that project reaches both shops.

Only the build of `main` uses them. A preview and a local build measure nothing. The preview of a branch still shows the notice and the whole privacy policy, so that the shop can review them, and the footer has a Cookies button that opens the notice again. The browser tests build the site with `SAMPLE_METRICS=on`, which uses made up identifiers, and answer every outside request themselves.

## Settings outside the repository

- In Cloudflare, use the manual snippet. The automatic setup would count each visit twice. The token only counts the visits to the domain of `shop.website`
- In PostHog, turn on the session replay and Discard client IP data

## Cookie notice

The notice shows only when the recorder is on. Its answer stays in the browser. The look and the behavior follow the Natal Colorido shop, and the texts leave the ads out. On a wide screen the notice stays on the right and may cover part of the order button until the visitor answers. The start of the button stays free. On a phone the notice stands on the order bar, and goes back to the foot of the screen when the bar leaves.

The recorder waits for the visitor to accept. It stops when the visitor refuses. Web Analytics sets no cookie, so it does not depend on the answer.

## Parts of PostHog

`src/scripts/recorder-client.ts` loads the small build of PostHog and only the parts that the shop uses, which are the page views, the clicks, the heatmaps, and the session replay. Another feature, such as feature flags, error tracking, or the toolbar, does nothing until its extension enters that file.

The recorder holds a recording until the visitor does something after it starts. A test that waits for a recording acts on the page while it waits.

## Events

| Event              | Sent to | When                       |
| ------------------ | ------- | -------------------------- |
| `whatsapp_clicked` | PostHog | A WhatsApp link is clicked |

The clicks carry the part of the page they came from, which is the `data-part` around the link, and the label of the page. A click means that WhatsApp was called, not that an order was made. PostHog also counts the pages and the clicks by itself.

A dialog has its own address, and it is not another page. PostHog counts a page only when the path changes. Web Analytics watches the history too and keeps nothing after the question mark, so an opened dialog may count as one more view of the same page there.

## Details of the child

The name, the class, the theme, and the notes of an order never reach a metric. The WhatsApp links carry them in their address, so the site keeps them out.

- The recorder masks every field and cuts the message out of the links
- A part of the page that repeats what was typed carries `data-private`, and the recorder masks its text
- `withoutOrderMessages` cuts the message out of every event of PostHog

`tests/browser/metrics.spec.ts` fills an order with the real recorder and fails if one of these details leaves the page. Keep that test when the form changes.
