# Subscriber offer (free-gift popup with email confirmation)

A small corner card (bottom sheet on phones) asks for an email address. The visitor gets a confirmation email, and only after
clicking the link and pressing the button on the confirm page do they receive the gift: a discount coupon code or a free
download. The existing newsletter (`subscribers` table, `/api/subscribe`) is untouched.

## One-time setup (you do this)
1. Supabase -> SQL Editor -> run `supabase-subscriber-offer-migration.sql` (creates 2 NEW tables, safe to run twice).
   Until then: the popup stays hidden, and the admin "Subscribers" tab shows a setup message. Nothing else is affected.
2. Make sure the email sender works (Brevo API key env var, same as the contact form and order emails).
3. Admin -> **Subscribers** -> pick the gift (a coupon from the Coupons page, or a product that has a file), write the wording,
   choose the delay, switch it on, **Save**. It refuses to switch on a gift that cannot be delivered.
4. Test with your own email: open the site in a private window, wait for the card, sign up, open the email, click the link,
   press **Confirm my email**, then check the gift and the unsubscribe link.

## How it behaves
- Card opens after the admin-set delay, or on computers when the mouse leaves the page. Closing it (X or Escape) turns it into a
  small "Free gift" button and it stays quiet for 7 days. Hidden on cart, checkout, account, login, admin and the offer pages.
- Sign-up needs a ticked consent box (with a Privacy Policy link). The answer is always "check your email", whether or not the
  address was known. Limits: 5 sign-ups per 10 minutes per address of the visitor, one email per address every 2 minutes.
- Confirm and unsubscribe links open a page with a button; only the button press (POST) changes anything, so mail scanners are harmless.
- The gift is fixed when the person signs up. A coupon code is shown only after confirmation. A free download is streamed through
  the website (the storage address is never exposed), up to 20 downloads per person.
- Every email has an Unsubscribe link and a List-Unsubscribe header.
- Admin: stats, search, status filter, delete, CSV export (formula-safe, no tokens).

## Tables (new)
`offer_settings` (one row per website) and `offer_subscribers` (one row per email per website, lower-case). Row-level security is
on with no policies, and the public database roles have no access.

## Files
`lib/offer.js`, `lib/email.js` (2 new emails), `app/api/offer/*`, `app/api/admin/offer/*`, `app/api/admin/subscribers/*`,
`app/[brand]/offer/{confirm,unsubscribe}`, `components/OfferPopup.js`, `app/admin/subscribers/page.js`.
