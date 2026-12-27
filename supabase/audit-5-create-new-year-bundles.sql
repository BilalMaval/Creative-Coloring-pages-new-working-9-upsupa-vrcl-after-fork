-- Launch the New Year bundles from the audit's plan (3 bundles + the $6 Kids Reward Pack), built only from products already in the shop.
-- Run the whole file once in the Supabase SQL editor (safe to run again: nothing is duplicated). It does not touch any product.
-- Each bundle page works out "worth if bought separately" and the saving itself, from the products' live prices.
-- Customers get every product's files automatically after they buy a bundle.
-- Bundles 1-3 say "Available until January 31, 2027": run audit-6-end-new-year-bundles.sql on that date (see that file).
BEGIN;

-- New Year Family Party and Fresh Start: $29, 5 products
INSERT INTO bundles (id, title, slug, description, price, image, tags, is_active, is_featured, created_at, updated_at)
VALUES ('f58b34d2-8828-4fea-9808-58d4ccac6515', $ccp$New Year Family Party and Fresh Start$ccp$, 'new-year-family-party-and-fresh-start-bundle', $ccp$A New Year's Eve party at home, and a fresh start for the kids.

What's inside:
- New Year's Eve Party Printables Bundle: 17 navy-and-gold designs with a fillable invitation, menus, signs and photo props
- New Year's Eve Party Decorations kit: 31 pages with a banner, bunting, cupcake toppers and party hats
- Kids Goal Planner for ages 5 to 10: 22 pages
- Bedtime Routine Checklist: a 13-page home and classroom pack
- Bonus: a free 2027 calendar, 12 months

The two party packs share an invitation, toppers and photo props, so you get the whole party set in one download.

Digital download, print at home: no physical item ships. Paper sizes are listed on each product page. Home and classroom use, not for resale. Available until January 31, 2027.$ccp$, 29.00, NULL, ARRAY[$ccp$new year$ccp$, $ccp$new year's eve$ccp$, $ccp$party printables$ccp$, $ccp$kids goals$ccp$, $ccp$2027$ccp$, $ccp$family$ccp$]::text[], true, true, now(), now())
ON CONFLICT (slug) DO NOTHING;

INSERT INTO bundle_items (id, bundle_id, product_id, "order", created_at)
SELECT v.item_id, b.id, v.product_id, v.ord, now()
FROM bundles b, (VALUES
  ('0458e8a3-481c-45cf-8bd8-4a3ee1d81bef', '8fab2eb9-ba77-471b-be72-d200f47d2e72', 0), -- new-year-s-eve-party-printables-bundle-invitation-menus-signs
  ('7bb66b90-1fef-46d7-b042-3e390b68fd42', 'b3d09574-1063-4015-935b-ccf715d746fb', 1), -- new-year-s-eve-party-decorations-printable-complete-31-page-kit
  ('b707e5b0-76d6-4ef7-8b59-24b6ed5fd34e', '5fda59cc-d916-4191-ab17-67eaf7e913c6', 2), -- kids-goal-planner-printable-22-pages-ages-5-10-letter-a4
  ('6006fa9b-89c1-4c6c-90d1-8cd02bbea73d', '1a5f8472-3009-459d-843f-d0539d676e59', 3), -- bedtime-routine-checklist-printable-13-page-home-classroom-pack
  ('2f24730c-2a46-4480-a5ac-2c88d7ca19cb', '5a352e17-5373-46cc-83c0-529b651dfcfd', 4)  -- pastel-2027-calendar-printable-free-yearly-calendar-us-letter-a4
) AS v(item_id, product_id, ord)
WHERE b.slug = 'new-year-family-party-and-fresh-start-bundle'
ON CONFLICT (bundle_id, product_id) DO NOTHING;

-- 2027 Family Fresh Start Bundle: $49, 7 products
INSERT INTO bundles (id, title, slug, description, price, image, tags, is_active, is_featured, created_at, updated_at)
VALUES ('3ce3f413-7f21-4b6c-99c4-c99245e6a102', $ccp$2027 Family Fresh Start Bundle$ccp$, '2027-family-fresh-start-bundle', $ccp$Plan your family's 2027 in one evening: goals, meals and kids' routines, plus the New Year's Eve party.

What's inside:
- Everything in the New Year Family Party and Fresh Start bundle (party printables, party decorations, Kids Goal Planner, Bedtime Routine Checklist and a free 2027 calendar)
- Goal Planner: 60 undated pages, from vision to daily planning
- Meal Planner Binder: 35 undated pages

Digital download, print at home or use on a tablet where the file supports it: no physical item ships. Paper sizes are listed on each product page. Home and classroom use, not for resale. Available until January 31, 2027.$ccp$, 49.00, NULL, ARRAY[$ccp$2027$ccp$, $ccp$planner$ccp$, $ccp$goal planner$ccp$, $ccp$meal planner$ccp$, $ccp$kids routines$ccp$, $ccp$new year$ccp$, $ccp$family$ccp$]::text[], true, true, now(), now())
ON CONFLICT (slug) DO NOTHING;

INSERT INTO bundle_items (id, bundle_id, product_id, "order", created_at)
SELECT v.item_id, b.id, v.product_id, v.ord, now()
FROM bundles b, (VALUES
  ('e85ac25d-33f6-470d-bcef-c232b04190ed', '8fab2eb9-ba77-471b-be72-d200f47d2e72', 0), -- new-year-s-eve-party-printables-bundle-invitation-menus-signs
  ('f6636883-c252-4edb-ae1e-57bd5a7e6a46', 'b3d09574-1063-4015-935b-ccf715d746fb', 1), -- new-year-s-eve-party-decorations-printable-complete-31-page-kit
  ('89c81a02-0db6-4d0b-bf1f-0075267bd566', '5fda59cc-d916-4191-ab17-67eaf7e913c6', 2), -- kids-goal-planner-printable-22-pages-ages-5-10-letter-a4
  ('2a214292-dfe4-4f0f-bbe2-2b306a8fb807', '1a5f8472-3009-459d-843f-d0539d676e59', 3), -- bedtime-routine-checklist-printable-13-page-home-classroom-pack
  ('4e7234c9-9d25-4b4b-a4ac-8ba2d4aac0ba', '5a352e17-5373-46cc-83c0-529b651dfcfd', 4), -- pastel-2027-calendar-printable-free-yearly-calendar-us-letter-a4
  ('b27c105f-0883-4903-ab12-55c5cb271848', '3e992973-c03d-44d4-b862-26be9ec3d426', 5), -- goal-planner-printable-60-undated-pages-vision-to-daily-planner
  ('76feb977-60b9-4e67-aa08-a3007b7bf467', 'b964031c-f1ad-4b9f-902a-e63c3685a54d', 6)  -- meal-planner-binder-printable-35-undated-pages-letter-a4-pdf
) AS v(item_id, product_id, ord)
WHERE b.slug = '2027-family-fresh-start-bundle'
ON CONFLICT (bundle_id, product_id) DO NOTHING;

-- Complete Holiday and New Year Library: $99, 20 products
INSERT INTO bundles (id, title, slug, description, price, image, tags, is_active, is_featured, created_at, updated_at)
VALUES ('d9dc6aee-b8c9-4bd3-bf5e-d4c8b99459e6', $ccp$Complete Holiday and New Year Library$ccp$, 'complete-holiday-and-new-year-library-bundle', $ccp$Every seasonal printable we make for the New Year, plus a full Christmas library to use next December.

What's inside:
- Everything in the 2027 Family Fresh Start bundle
- Christmas coloring and activity books: Festive Christmas Coloring Book, Christmas Girl Coloring Book, Christmas Activity Book, Christmas Vocabulary Flashcards & Activity Kit
- Christmas party and play: Santa's Christmas Magic Kit, Christmas Party Games, Snowman Dress Up & Emotions, Christmas Party Decorations
- Christmas crafts and gifts: Greeting Cards, Wall Art, Bookmarks, Christmas Sticker Vault and Gift Tags

The Christmas items are a library for December 2027, so keep them for the holidays. Digital download, print at home: no physical item ships. Paper sizes are listed on each product page. Home and classroom use, not for resale. Available until January 31, 2027.$ccp$, 99.00, NULL, ARRAY[$ccp$christmas$ccp$, $ccp$new year$ccp$, $ccp$holiday library$ccp$, $ccp$christmas 2027$ccp$, $ccp$planner$ccp$, $ccp$teachers$ccp$, $ccp$homeschool$ccp$]::text[], true, true, now(), now())
ON CONFLICT (slug) DO NOTHING;

INSERT INTO bundle_items (id, bundle_id, product_id, "order", created_at)
SELECT v.item_id, b.id, v.product_id, v.ord, now()
FROM bundles b, (VALUES
  ('ec751cba-c29d-41d8-8574-f5a8985fae7d', '8fab2eb9-ba77-471b-be72-d200f47d2e72', 0), -- new-year-s-eve-party-printables-bundle-invitation-menus-signs
  ('be7f3250-8f60-44b7-b288-801dfef6d3e5', 'b3d09574-1063-4015-935b-ccf715d746fb', 1), -- new-year-s-eve-party-decorations-printable-complete-31-page-kit
  ('bd33907a-2268-4256-958e-2981c4c66fc7', '5fda59cc-d916-4191-ab17-67eaf7e913c6', 2), -- kids-goal-planner-printable-22-pages-ages-5-10-letter-a4
  ('6c09099f-555f-4066-96f1-d0536b8671ab', '1a5f8472-3009-459d-843f-d0539d676e59', 3), -- bedtime-routine-checklist-printable-13-page-home-classroom-pack
  ('8b7150de-cc7b-480f-80a2-0205ee2d7670', '5a352e17-5373-46cc-83c0-529b651dfcfd', 4), -- pastel-2027-calendar-printable-free-yearly-calendar-us-letter-a4
  ('b185b529-5bcd-462c-b4b5-2638104eda8e', '3e992973-c03d-44d4-b862-26be9ec3d426', 5), -- goal-planner-printable-60-undated-pages-vision-to-daily-planner
  ('31aa2bd6-f8f5-49dd-b112-cff3446e83de', 'b964031c-f1ad-4b9f-902a-e63c3685a54d', 6), -- meal-planner-binder-printable-35-undated-pages-letter-a4-pdf
  ('2a58879d-c352-4f9b-b18e-49932c111ab9', 'f7c8b78c-fd44-43bb-abfe-dcb5a53283bf', 7), -- festive-christmas-coloring-book-100-printable-coloring-pages
  ('e6a25e3e-3c4c-448b-bd4e-e0ef39e1f1db', 'b7306bea-cbfd-4d4d-a1e4-2f57881138c2', 8), -- christmas-girl-coloring-book-45-printable-christmas-coloring-pages
  ('80366e6f-ce6f-4f16-b2db-f319c08db7c1', '15951096-647d-48fa-93d7-9c15df158aef', 9), -- christmas-activity-book-for-kids-50-printable-puzzle-pages
  ('c58122f4-cb97-475b-8cc7-0ab317d7b9ed', '8c4cc6ff-a89e-4051-9c59-15cf4f09a569', 10), -- christmas-vocabulary-flashcards-activity-kit-35-pages-ages-3-7
  ('b249a1ea-3396-41d8-abce-98c0b095995f', '1637362d-89ea-40bb-99bc-e5c606485fa5', 11), -- santa-s-christmas-magic-kit-printable-18-pages-of-north-pole-fun
  ('dad9fa75-4fc3-45c2-b1a7-72d869c0737b', '6f3be754-de00-497a-bed9-0458bc61ff4c', 12), -- christmas-party-games-printable-bundle-13-games-bingo-charades
  ('3ec45055-7463-4fd3-89c3-80f01bd11092', '402de9b6-b898-4615-8011-a24ed4279bd1', 13), -- snowman-dress-up-emotions-printable-activity-for-kids-pdf
  ('70735257-3ba5-4f4a-b7f9-dec1e571d030', 'dfc8c8de-a549-4283-841c-105fd77edc3e', 14), -- printable-christmas-party-decorations-banner-hats-toppers-props
  ('dcac7a63-e693-47c4-a74a-bc3b93d307f5', '018ca770-1219-4938-b5f3-39c0d5986781', 15), -- printable-christmas-greeting-cards-20-vintage-card-designs-pdf
  ('40dd30ab-5fb0-45df-b148-6fec59183764', '353d55a4-2ffa-4baf-8a24-b8a233d0c64a', 16), -- printable-christmas-wall-art-15-vintage-holiday-prints-instant-pdf
  ('19a4fdd6-6d99-49b5-8997-c21b7850281a', 'ce245ca3-401a-4850-9121-3784e355e8b8', 17), -- printable-christmas-bookmarks-30-festive-designs-for-readers-gifts
  ('1fc71a70-23c9-45bb-ba84-2d710e292da7', '385da09e-1228-4c60-b43f-4404a25a7063', 18), -- christmas-sticker-vault-100-printable-holiday-designs-bundle
  ('a03d6c51-6854-4dcf-a30f-979f23d9af73', '728ead0e-5142-4c77-b049-cd8b83a45893', 19)  -- christmas-gift-tags-printable-pdf-8-designs
) AS v(item_id, product_id, ord)
WHERE b.slug = 'complete-holiday-and-new-year-library-bundle'
ON CONFLICT (bundle_id, product_id) DO NOTHING;

-- Kids Reward Pack: $6, 2 products
INSERT INTO bundles (id, title, slug, description, price, image, tags, is_active, is_featured, created_at, updated_at)
VALUES ('643a490a-a106-4b4a-8297-8f9465aa7a59', $ccp$Kids Reward Pack$ccp$, 'kids-reward-pack-bundle', $ccp$Celebrate every small win: printable achievement certificates plus a pack of reward stickers for reading, chores and good behavior.

What's inside:
- Kids Milestone Certificates: 20 printable achievement awards
- Kids Reward Sticker Pack: reading, chores and good-behavior badges

Digital download, print at home: no physical item ships. Home and classroom use, not for resale.$ccp$, 6.00, NULL, ARRAY[$ccp$kids rewards$ccp$, $ccp$certificates$ccp$, $ccp$stickers$ccp$, $ccp$classroom$ccp$, $ccp$chore chart$ccp$]::text[], true, false, now(), now())
ON CONFLICT (slug) DO NOTHING;

INSERT INTO bundle_items (id, bundle_id, product_id, "order", created_at)
SELECT v.item_id, b.id, v.product_id, v.ord, now()
FROM bundles b, (VALUES
  ('b20ec0d7-d0b7-4832-8aea-8c8f6c5cb3f9', '5bbe7795-015a-497f-9481-09fa5482683f', 0), -- kids-milestone-certificates-20-printable-achievement-awards
  ('c1ddd03c-1d3b-429e-b154-eca4970be08d', '2aebd8ba-89a9-4a86-9bc5-6a7f666c399e', 1)  -- kids-reward-sticker-pack-reading-chores-good-behavior-badges
) AS v(item_id, product_id, ord)
WHERE b.slug = 'kids-reward-pack-bundle'
ON CONFLICT (bundle_id, product_id) DO NOTHING;

COMMIT;

-- Check: 4 bundles, with 5 / 7 / 20 / 2 products
SELECT b.slug, b.price, count(i.id) AS products FROM bundles b LEFT JOIN bundle_items i ON i.bundle_id = b.id WHERE b.slug IN ('new-year-family-party-and-fresh-start-bundle', '2027-family-fresh-start-bundle', 'complete-holiday-and-new-year-library-bundle', 'kids-reward-pack-bundle') GROUP BY b.slug, b.price ORDER BY b.price;
