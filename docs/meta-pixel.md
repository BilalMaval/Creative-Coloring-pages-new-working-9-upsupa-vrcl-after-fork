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
(Superseded in December 2026: the site now has a cookie notice, see the last section. How the pixel handles consent underneath:)
1. Set `metaPixelRequireConsent: true` in the brand config. The pixel then starts "revoked" (nothing is sent, no cookies).
2. When the visitor accepts marketing cookies call `window.ccpMetaConsent(true)` (or `window.dispatchEvent(new CustomEvent('ccp:consent', { detail: { marketing: true } }))`); decline = `false`. The choice is remembered in `localStorage['ccp-consent-marketing']`.

## Content Security Policy
The code uses no inline script. If you ever add a CSP, allow:
`script-src https://connect.facebook.net`, `connect-src https://www.facebook.com https://connect.facebook.net`, `img-src https://www.facebook.com`.
(The site's only CSP today is `frame-ancestors 'self'`, which does not affect the pixel.)

## Testing
Install the "Meta Pixel Helper" Chrome extension, or open Events Manager > Test events and enter the site URL.
Use a test product; remove any test orders afterwards.

## Cookie notice (added December 2026)
The site now has a cookie notice, and Google Tag Manager and the Meta Pixel both wait for it (`components/ConsentManager.js`).

- **Who is asked first:** visitors in the UK, the EU/EEA and Switzerland, and anyone whose country cannot be told. Until they click Accept, nothing is sent to Google or Meta, and Meta's own script (`fbevents.js`) is not even downloaded.
- **Everyone else:** the tools are on by default, nothing is saved as a "choice" for them, and they can switch them off from the footer "Cookie settings" link.
- **Country detection:** `/api/consent-region` reads Cloudflare's `CF-IPCountry` header (the site is behind Cloudflare). After deploying, open `https://www.creativecoloringpages.online/api/consent-region` in a browser: it should show your own country code. If it shows `"country":null` for everyone, Cloudflare is not sending the header and every visitor will be asked; turn on "IP Geolocation" in Cloudflare (Network settings).
- **Choice storage:** `localStorage['ccp-consent-marketing']` = `granted` or `denied`. Declining after tools were loaded reloads the page so they are gone.
- **Removed on purpose:** the GTM `<noscript>` iframe and the pixel `<noscript>` image, because they would run without consent.
- **Testing on your own computer:** add `?ccpcountry=GB` (asked first) or `?ccpcountry=US` (on by default) to any page address on `localhost`.
- The Purchase event still waits for a real paid order and is not affected, except that it is only sent when the visitor has allowed it.
