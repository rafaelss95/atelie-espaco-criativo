# Metrics

The shop measures the same things as the Natal Colorido shop: the visits, the recordings of the visits, and the ads.

## Identifiers

Every identifier lives in `publishedMetrics`, in `source/metrics.ts`. While one of them is `null`, its metric is off. The page loads nothing for it, and the texts about it stay out of the privacy policy.

<!-- sort:identifiers -->

- `adPixelIdentifier` is the id of the Meta pixel, from Events Manager
- `recorderKey` is the project API key of PostHog, from the project settings. `recorderHost` changes only for a project in the EU
- `visitsToken` is the `token` of the Cloudflare Web Analytics snippet

<!-- /sort:identifiers -->

These identifiers are public, since the browser of every visitor reads them. Never reuse the ones of another shop, because the numbers of both would mix.

Only the build of `main` uses them. A preview and a local build measure nothing. The preview of a branch still shows the notice and the whole privacy policy, so that the shop can review them, and the footer has a Cookies button that opens the notice again. The browser tests build the site with `SAMPLE_METRICS=on`, which uses made up identifiers, and answer every outside request themselves.

## Settings outside the repository

- In Cloudflare, use the manual snippet. The automatic setup would count each visit twice
- In PostHog, turn on the session replay and Discard client IP data
- In Meta, keep the automatic advanced matching off, because it reads the fields of the page

## Cookie notice

The notice shows only when the recorder or the pixel is on. Its answer stays in the browser. The look, the texts, and the behavior follow the Natal Colorido shop. On a wide screen the notice stays on the right and may cover part of the order button until the visitor answers. The start of the button stays free.

The recorder waits for the visitor to accept. The pixel starts with the page and stops when the visitor refuses. Web Analytics sets no cookie, so it does not depend on the answer.

## Events

| Event              | Sent to | When                         |
| ------------------ | ------- | ---------------------------- |
| `Contact`          | Meta    | A WhatsApp link is clicked   |
| `EnlargePicture`   | Meta    | The photo of a label is open |
| `PageView`         | Meta    | A page opens                 |
| `ViewContent`      | Meta    | The page of a label opens    |
| `whatsapp_clicked` | PostHog | A WhatsApp link is clicked   |

The clicks carry the part of the page they came from, which is the `data-part` around the link, and the label of the page. A click means that WhatsApp was called, not that an order was made. PostHog also counts the pages and the clicks by itself.

## Details of the child

The name, the class, the theme, and the notes of an order never reach a metric. The WhatsApp links carry them in their address, so the site keeps them out.

- The recorder masks every field and cuts the message out of the links
- `withoutOrderMessages` cuts the message out of every event of PostHog
- The automatic events of the pixel are off, because they read the fields and the links

`tests/browser/metrics.spec.ts` fills an order with the real recorder and fails if one of these details leaves the page. Keep that test when the form changes.
