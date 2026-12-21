# Meta Pixel (1809314533515254)

Installed directly in the site code (not in GTM). Set in `config/brands/creativecoloringpages.online.js` under `analytics.metaPixelId`.
Colorkiddy has no pixel id, so nothing loads there.

| Where | Event |
|---|---|
| Every page (and every route change) | `PageView` (`components/MetaPixel.js`) |
| Product page / bundle page | `ViewContent` |
| Add to Cart / Buy Now (product, bundle) | `AddToCart` |
| Checkout page, cart has something to pay for | `InitiateCheckout` |
| Thank-you page, only after the server says "paid" | `Purchase` (real total, USD, once per order, `eventID = purchase_<order>`) |
| Free printable download succeeded | custom `FreeDownload` |

Helpers: `lib/metaPixel.js`. Not tracked on purpose: admin pages (separate layout), free "orders" with a total of 0.

## Cookie banner
There is no banner on the site today, so the pixel runs normally. If you add one:
1. Set `metaPixelRequireConsent: true` in the brand config. The pixel then starts "revoked" (nothing is sent, no cookies).
2. When the visitor accepts marketing cookies call `window.ccpMetaConsent(true)` (or `window.dispatchEvent(new CustomEvent('ccp:consent', { detail: { marketing: true } }))`); decline = `false`. The choice is remembered in `localStorage['ccp-consent-marketing']`.

## Content Security Policy
The code uses no inline script. If you ever add a CSP, allow:
`script-src https://connect.facebook.net`, `connect-src https://www.facebook.com https://connect.facebook.net`, `img-src https://www.facebook.com`.
(The site's only CSP today is `frame-ancestors 'self'`, which does not affect the pixel.)

## Testing
Install the "Meta Pixel Helper" Chrome extension, or open Events Manager > Test events and enter the site URL.
Use a test product; remove any test orders afterwards.
