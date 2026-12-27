# CCP website audit: fix report

Audit: "CCP website audit and winter bundle launch plan" (Grow Vertex, Dec 25, 2026). Work done Dec 27–28, 2026 on branch `audit-fixes-2026-12`.

**Nothing in this report is live yet.** The code is committed on a branch (not pushed). The database changes are SQL files that **you** run in the Supabase SQL editor. See "How to put it all live" at the end.

---

## 1. Summary

- **Code changes** (website behavior and text) are done, built and tested, and committed on a branch. They go live when you merge and redeploy.
- **Data changes** (products, prices, bundles, blog posts) are 7 SQL files that you run yourself, each with an undo file and a check query. Nothing has touched your database.
- **7 statements in the audit were wrong or out of date** (section 7), and I found **5 more problems the audit missed** (section 8).
- **8 items need a decision or action from you** and cannot be fixed in code (section 9).

How each phase was checked: a production build after every phase; local server tests of every changed page against your real data; every SQL file run against an in-memory Postgres copy of all 808 live products, with a check query, a re-run test and an **exact-undo test**; and a final regression that applied all seven SQL files in order and then undid all of them in reverse, returning the data byte-for-byte to its start.

---

## 2. Phase 1: the six critical issues

| # | Audit finding | What I found | Fix | Status |
|---|---|---|---|---|
| 1 | Spider Hero: 21 free pages echo a protected character | Confirmed. 19 pages clearly depict the character (images checked). 2 harmless pages (a baby fish on a pool float, a generic superhero girl) were filed in the same category. "Hey Paw-lexa" checked: two plain puppies and a pun, no character, no change. | `supabase/audit-1-unpublish-spider-hero.sql`: unpublishes the 19, moves the 2 to Cartoon Animal Friends / Super Heroes, unpublishes the category. Old addresses redirect to Fantasy & Magic (`config/removed-products.json`, `next.config.js`). | **SQL: you run it** |
| 2 | About page lists six invented staff, "No trackers", "4 countries" | The staff and "No trackers" were **already gone**: you replaced the team in Admin → Team (Iqra Ali, Ali Safyan Mughal). Still wrong: a hardcoded "fully remote team across 4 countries" line, a hardcoded fictional fallback team, "all our content is completely free", "every week", and a cut-off meta description. | `app/[brand]/about/page.js`: removed all of those; the team section now appears only for people entered in Admin; the page says it is a brand of Color Craft Studio LLC; meta description rewritten (131 characters). | Code |
| 3 | Privacy policy names no trackers; no cookie notice | Confirmed. The policy never named Google Tag Manager, the Meta Pixel, Brevo, Supabase or the hosts. "Last updated" was generated from today's date, so it always showed today. | Privacy policy rewritten from what the code actually does (`app/[brand]/privacy-policy/page.js`). Cookie notice added (`components/ConsentManager.js`): visitors in the UK, EU/EEA, Switzerland, and anyone whose country is unknown, must click Accept before Google Tag Manager or the Meta Pixel load; elsewhere they are on by default; a footer "Cookie settings" link lets anyone change their mind. Meta's script is not even downloaded before consent. Static "Last updated: December 27, 2026". | Code |
| 4 | "100% FREE", "Always Free" next to products up to $39.99 | Confirmed on the homepage (hero pill, trust badge, feature card, signup text). | Homepage and About reworded. I used **"Hundreds of free pages, plus premium printables"** instead of the audit's "Thousands": the shop has 722 free pages. "100% FREE!" stays on free product pages, where it is true. | Code |
| 5 | Terms contradict themselves on refunds; no footer link | Confirmed, and worse: **48 paid product descriptions** also said "All sales are final" in 14 different wordings. | One policy: new page `/refund-policy` (7 days if files are faulty, not as described, or bought twice by mistake); Terms §5 and §6 rewritten to match; footer link; same two-line note under every buy button, on bundle pages and in checkout (`components/PurchaseNotes.js`, wording in `lib/policies.js`). `supabase/audit-3-refund-wording.sql` replaces the 14 wordings in the 48 descriptions with one standard sentence. | Code + **SQL** |
| 6 | Permanent "was" prices: stickers $5.99→$3.99, certificates, puzzles | Confirmed, and **wider than the audit says: 59 products** have an always-on sale price (22 named by the audit, 37 more in bookmarks, gift tags, wall art and one coloring book). The checkout charges the sale price. | Two SQL files. Each one makes the current price the regular price and clears the strike-through, so **what customers pay does not change** (tested: effective price identical for all 808 products). `2a` = the 22 the audit named. `2b` = the other 37; run it only if none of them is a genuine time-limited sale. | **SQL** |

---

## 3. Phase 2: conversion and trust

| Audit finding | What I found | Fix | Status |
|---|---|---|---|
| No social proof (0 reviews) | Confirmed. The review system works; there are just no reviews. | Not something code can fix. See "Your actions". | **You** |
| Bundles page empty ("coming soon") | Confirmed. | `audit-5-create-new-year-bundles.sql` creates the bundles (Phase 5). | **SQL** |
| License not shown on product pages | Confirmed. | "Home and classroom use. Not for resale." under every buy button (free and paid), bundle page and checkout. | Code |
| Payment methods not shown | Confirmed. I could not confirm Apple Pay / Google Pay are enabled in your Stripe account. | Text line, no logos: "Secure checkout by Stripe. Pay by card; Apple Pay and Google Pay are offered where available." | Code |
| Run-together labels ("Print at HomeLetter") | Confirmed: title and caption were adjacent elements with no space, so text readers glue them. | Real space added in `components/TrustBadges.js`. | Code |
| Kids' boilerplate on adult products | Confirmed (Goal Planner showed "Family Friendly" and "free coloring page" keywords). | Adult planners/calendars get a different badge set (SSL, Secure Checkout, Instant Download, Print at Home); "free coloring page" keyword only on free coloring pages; "kid-approved" (unprovable) replaced everywhere with "Made with families in mind". | Code |
| No cross-selling | Confirmed: related products came only from the same category, so a product alone in its category got none. | Related list is topped up from sibling categories; bundle boxes appear on product pages once bundles exist; the two New Year kits now point at each other (SQL below). | Code + SQL |
| Unverified claims ("Join thousands", "New Pages Daily" / "every week", "10+ years") | "10+ years" was already gone. New products arrive in bursts with gaps of weeks and months, so neither "daily" nor "weekly" is supportable. | "Join thousands" removed; "New pages added regularly". | Code |
| Contact details look mismatched | Montana address with a +1 (902) phone (Nova Scotia area code). | Added: "Email is the fastest way to reach us. We aim to reply within 1 business day." **I did not change the phone or address**; see "Your actions". | Code + **you** |
| "48+ Collections" | It was `collections × 12`, not a count. | Shows the real number of non-empty categories (46). | Code |
| Email signup offers only "FREE coloring pages" | Confirmed. | **Not done**: a seasonal lead magnet needs an offer and a file. See "Your actions". | **You** |

---

## 4. Phase 3: catalogue

| Audit finding | What I found | Fix | Status |
|---|---|---|---|
| Christmas Flashcards sold twice at two prices | **Already resolved**: the $5.99 page no longer exists; the two remaining products are different ($9.99, 20 cards, 10 pages; $19.99, 35-page kit). But the $9.99 description was **corrupted** (starts with `- **## **-`, ends with `****`). | `audit-4-catalogue-fixes.sql` rewrites it cleanly and adds a "want games and worksheets too?" pointer; the kit gets "the cards are also sold on their own". | **SQL** |
| Christmas Party Games: 13 games, 12 listed | Confirmed (title, text and search description all said 13). | Changed to 12 in all three places; the web address keeps "13" so existing links work. | **SQL** |
| Overlapping New Year kits | Confirmed: both include an invitation, cupcake toppers and photo props. | Each page now says how it differs and that you only need one for those items. | **SQL** |
| No license on the New Year bundle | Confirmed. | Covered by the site-wide license line under every buy button. | Code |
| Near-duplicate free pages (7 mandalas; pairs of lungs, puppy with ball, laptop, smiling flower, carnation, letter M) | I looked at every image. **They are different illustrations**, not copies. Merging, as the audit suggests, would delete real designs. (I also need to correct something I said earlier: the mandala titles are not identical, they are near-identical variants of "Ancient Pattern Mandala…".) | Distinct, descriptive titles for 20 pages (web addresses unchanged): e.g. "Smiling Sun Mandala Coloring Page - Pointed Leaf Petals". | **SQL** |
| Holidays category text names only Christmas and Eid | Confirmed: the category holds ten holidays. | Description rewritten; category FAQ no longer talks about prices on all-free categories. | SQL + code |
| Christmas Girl book: square pages | It already said "Square 8.5" x 8.5" pages". | Added how to print them (centered on Letter or A4, "Fit to page" on A4). | **SQL** |
| Mixed holiday sticker vault | Its text already lists Christmas, Eid, Ramadan and Halloween. | No change needed. It is kept out of the Christmas bundle. | n/a |
| Unexplained numbers on category cards ("437") | They are download counts, and **they do not look real**: a page with 1,052 "downloads" and 1,513 views, at a 70% download rate, on a site where Search Console last showed about 27 Google clicks in 28 days (the October reading). | Removed from the cards. Showing them would be an unprovable claim. | Code |

---

## 5. Phase 4: SEO and technical

| Audit finding | What I found | Fix | Status |
|---|---|---|---|
| Homepage H1 is only the brand | Confirmed. | H1: "Free Printable Coloring Pages and Premium Printables for Kids and Families" (brand name stays visible above it). | Code |
| 7 mandala variants and pairs compete | See Phase 3. | Distinct titles. | SQL |
| Categories shown but missing from sitemap (48 vs 44) | 15 categories are empty, 14 were shown on the homepage. | Empty categories hidden from the homepage and collection pages; homepage and sitemap now use one rule. | Code |
| Blog thin and stale (5 posts, 4 dated Aug) | **Out of date**: the blog has 12 posts, including four 2027 planning posts that already link to products. | Wrote the two missing posts (New Year's Eve at home with kids; free 2027 calendars), both linking to the bundles: `audit-7-new-year-blog-posts.sql`. | **SQL** |
| *(Not in the audit)* Blog posts contain a second `<title>`, a second canonical and a placeholder share image | Every post page embeds a whole HTML document inside the page. On three posts the second canonical points at an address that does not exist. | `lib/blogHtml.js` strips the duplicate head tags and keeps the styles and article text. Tested on all 12 posts: 100% of the text kept, one canonical and one title each. | Code |
| AI crawlers blocked | robots.txt blocks 30+ training bots. **Search bots (OAI-SearchBot, PerplexityBot) are not blocked.** | No change. Your decision. | n/a |
| About meta description cut off | Confirmed. | Rewritten. | Code |
| Meta keywords on paid products | Confirmed. | Fixed (see Phase 2). | Code |
| Localhost canonical leak | Not present: all 864 sitemap pages have a canonical equal to their own address. | None needed. | Verified |
| Vercel Hobby plan (non-commercial) | Cannot be fixed in code. | See "Your actions". | **You** |

---

## 6. Phase 5: the New Year bundle launch

| Plan item | Done |
|---|---|
| Three bundles at $29, $49, $99 from existing products | `audit-5-create-new-year-bundles.sql` (plus the $6 Kids Reward Pack). The shop delivers each product's files after purchase, so no zipping is needed. Each bundle page works out "worth if bought separately" and the saving from live prices. |
| End date | The pages say "Available until January 31, 2027". `audit-6-end-new-year-bundles.sql` takes the three bundles off sale; run it at the end of Jan 31 (midnight Eastern). |
| Homepage banner | `components/AnnouncementBar.js`: "New Year bundles for families, from $29", dismissible, hides itself after the end date. |
| Blog posts linking to bundles | Done (Phase 4). |
| Order bump ($6, unticked) and upgrade-for-the-difference | **Not built.** They need new checkout features. The $6 Kids Reward Pack exists as a normal bundle instead. |
| Emails, Pinterest, Meta retargeting, KPIs | Outside the website. Your tasks. |

Verified bundle numbers (from your real prices):

| Bundle | Price | Products | Worth | Saving | Audit said |
|---|---|---|---|---|---|
| New Year Family Party and Fresh Start | $29 | 5 | $51.96 | 44% | $51.96 |
| 2027 Family Fresh Start | $49 | 7 | $111.94 | 56% | $111.94 |
| Complete Holiday and New Year Library | $99 | 20 | $269.31 | 63% | $283.29 |
| Kids Reward Pack | $6 | 2 | $8.98 | 33% | $8.98 |

The library differs from the audit because I dropped the stand-alone Christmas Flashcards (the 35-page kit already has the 20 cards) and the "Christmas Sticker Pack", which no longer exists (it was redirected into the Sticker Vault earlier).

---

## 7. Where the audit was wrong or out of date

1. The About page's invented staff and "No trackers": already replaced by you.
2. The duplicate $5.99 Christmas flashcards: already gone.
3. "Blog: 5 posts, none linking to products": it has 12, and the 2027 posts have product links.
4. "Every file prints on US Letter or A4": many listings mention only Letter, or no size. I did not repeat this claim in the bundle text.
5. "Christmas Sticker Pack (20 designs)": no longer exists.
6. "Christmas Girl Coloring Book (62 pages)": the listing says 45.
7. "Thousands of free pages": there are 722 free pages. I used "Hundreds".

## 8. Extra problems I found that the audit missed

1. Corrupted formatting marks in the $9.99 Christmas Flashcards description.
2. Blog posts carry a duplicate title, a duplicate canonical (three pointing at pages that do not exist) and placeholder share images.
3. Download counts on category cards look seeded, not real.
4. "Last updated" on the Privacy and Terms pages was always today's date.
5. GTM and the Meta Pixel loaded for every visitor with no way to decline, including the no-JavaScript fallbacks.

---

## 9. Your actions (not code)

1. **Vercel plan.** Vercel Hobby is for non-commercial use and this site sells products. Move to Pro (or another host) before relying on bundle sales.
2. **Reviews.** Email past buyers and ask for a review (the review form exists on every product page). Do not display counts or ratings you cannot show.
3. **Contact details.** Decide whether the +1 (902) phone number and the Kalispell address are right; if not, change them in `config/brands/creativecoloringpages.online.js`. Also confirm you can keep "reply within 1 business day".
4. **Download counts.** If you want them back on the cards, they must come from real order data. The admin screen lets anyone with access type any number into a product's downloads and views.
5. **Seasonal lead magnet** for the email signup (for example the free 2027 calendar plus sample pages): needs an offer and files.
6. **Test purchase of each bundle on a phone**, with a real card and a refund afterwards. I could not test checkout.
7. **Confirm purchase tracking** in Meta Events Manager before spending on retargeting. The Purchase event is wired but has never been seen arriving.
8. **Cloudflare**: after deploying, open `https://www.creativecoloringpages.online/api/consent-region`. It should show your country code. If it shows `"country":null`, turn on "IP Geolocation" in Cloudflare, otherwise every visitor, including in the US, gets the cookie notice.

---

## 10. How to put it all live

1. **Review and merge** the branch `audit-fixes-2026-12` (say "push and merge" and I will).
2. **Run the SQL first** in the Supabase SQL editor, one file at a time, in this order. Each ends with a check query:

| Order | File | Expected check result |
|---|---|---|
| 1 | `audit-1-unpublish-spider-hero.sql` | active_left 0, unpublished 19, category_active false |
| 2 | `audit-2a-sale-prices.sql` | still_on_sale 0 |
| 3 | `audit-2b-sale-prices-other.sql` (optional, see Phase 1 #6) | still_on_sale 0 |
| 4 | `audit-3-refund-wording.sql` | still_old_wording 0 |
| 5 | `audit-4-catalogue-fixes.sql` | renamed_rows 20, still_13_games 0, broken_markup 0 |
| 6 | `audit-5-create-new-year-bundles.sql` | 4 rows: $6 / 2, $29 / 5, $49 / 7, $99 / 20 |
| 7 | `audit-7-new-year-blog-posts.sql` | new_posts 2 |

3. **Redeploy** Production.
4. While logged in as admin, open `/api/admin/refresh-pages` (it now also refreshes bundles and the homepage). Expected: `{"success":true,"refreshed":…,"bundles":4}`.
5. Re-check the live site (I can do this for you).
6. **On Jan 31, 2027, at the end of the day:** run `audit-6-end-new-year-bundles.sql`, then open `/api/admin/refresh-pages` again.

Each SQL file has a matching `…-undo-…` file. `audit-6` is its own undo (change `false` to `true`). If you ever undo `audit-4` but keep `audit-3`, run `audit-3` again afterwards.

## 11. What I could not verify

- The real checkout (Stripe) and the bundle checkout. I could not run a live purchase.
- That Apple Pay / Google Pay are enabled in your Stripe account.
- That the cookie notice's country detection works on your live Cloudflare setup (the test is step 8 above).
- Whether Googlebot treats the cleaned blog pages differently; the fix removes conflicting signals, but Search Console will take days to show it.
- The audit's four "stored copy" pages (blog index, stickers, holidays, checklists): I checked the live pages directly, not the audit's cached copies.
