-- Remove permanent "was" prices: stickers, certificates, puzzles (audit issue 6)
-- These are the items the audit named: 17 sticker packs, the certificates and Counting & Number Puzzles.
-- The price customers pay does NOT change: the current sale price becomes the regular price and the struck-through "was" price is removed.
-- 22 products, matched by id.
BEGIN;

UPDATE products SET
  price = (custom_fields->>'salePrice')::numeric,
  custom_fields = custom_fields - 'salePrice'
WHERE id IN (
  '500d82d1-e857-444d-a756-11765b078a9d', -- aesthetic-journal-sticker-pack-35-cottagecore-word-stickers: 5.99 -> 3.99
  '7b986c1e-573b-45c6-99d4-294d3d6f0bf0', -- character-behavior-certificates-20-printable-awards: 5.99 -> 3.99
  '385da09e-1228-4c60-b43f-4404a25a7063', -- christmas-sticker-vault-100-printable-holiday-designs-bundle: 5.99 -> 3.99
  '2b7d6cf1-9119-49d9-ba00-6ecd91b54852', -- counting-number-puzzles-activity-book-50-printable-pages: 9.99 -> 7.99
  '26eadcc0-6b7b-4848-9efb-da9db7543cf1', -- cute-bird-bug-sticker-bundle-100-kawaii-animal-sticker-designs: 5.99 -> 3.99
  '992e9bcf-c4e2-4837-8ed0-ec798df8ac80', -- dog-sticker-vault-100-printable-puppy-dog-breed-designs: 5.99 -> 3.99
  'ec560bf2-1d9c-4ca4-96b7-e3f641d60b4d', -- faith-planner-sticker-collection-37-inspirational-faith-stickers-pdf: 5.99 -> 3.99
  '41ae536a-066e-4b6b-a910-79346e5f396f', -- floral-affirmation-sticker-vault-102-printable-quote-designs: 5.99 -> 3.99
  'e71dd777-d411-41c0-a50b-a997ef01bb15', -- holiday-sticker-vault-30-christmas-eid-ramadan-halloween-stickers: 5.99 -> 3.99
  '5c65e759-92dc-4ce7-9044-383b2e3ad367', -- kawaii-animal-sticker-bundle-100-cute-animal-sticker-designs: 5.99 -> 3.99
  'ece96fd4-8e32-45bd-a82b-c8fb1ead4b76', -- kawaii-cat-sticker-vault-100-printable-cute-cat-designs: 5.99 -> 3.99
  '4113799e-de45-44bf-b5d6-6a263ea4d53f', -- kids-coloring-sticker-pack-27-art-reward-stickers-for-kids-pdf: 5.99 -> 3.99
  '5bbe7795-015a-497f-9481-09fa5482683f', -- kids-milestone-certificates-20-printable-achievement-awards: 9.99 -> 4.99
  '4cc44011-327b-4e98-80c3-d97047e3d5ce', -- kids-motivation-teacher-reward-sticker-vault-120-printable-designs: 5.99 -> 3.99
  '2aebd8ba-89a9-4a86-9bc5-6a7f666c399e', -- kids-reward-sticker-pack-reading-chores-good-behavior-badges: 5.99 -> 3.99
  '77024b2f-2e64-46e5-96a1-940fc23547ac', -- minimal-productivity-healthy-habits-sticker-pack-80-planner-stickers: 5.99 -> 3.99
  '82e9738a-e219-4f1a-9313-1fa65c389888', -- ocean-animal-sticker-bundle-100-sea-life-sticker-designs: 5.99 -> 3.99
  'a646af29-e65d-46fd-a4a6-62557d51a77a', -- romantic-moments-sticker-pack-37-heart-shaped-love-stickers: 5.99 -> 3.99
  'c2fa49ae-5aa0-43ce-b412-793858c37c32', -- self-care-reminder-stickers-60-mindfulness-rest-sticker-pack-pdf: 5.99 -> 3.99
  '306908b6-e59e-4083-801b-58cffe22a0ae', -- small-business-branding-stickers-100-packaging-thank-you-labels-pdf: 5.99 -> 3.99
  '3d030326-1c67-4a54-9ce6-f07a793e1d1e', -- space-explorer-certificates-20-printable-astronaut-awards: 5.99 -> 3.99
  '0d368c0f-7bcf-484c-a9ba-671f281ff912'  -- superhero-certificates-printable-20-hero-award-designs: 5.99 -> 3.99
)
AND custom_fields ? 'salePrice';

COMMIT;

-- Check: should return 0 (no product in this list still has a sale price)
SELECT count(*) AS still_on_sale FROM products WHERE custom_fields ? 'salePrice' AND id IN ('500d82d1-e857-444d-a756-11765b078a9d','7b986c1e-573b-45c6-99d4-294d3d6f0bf0','385da09e-1228-4c60-b43f-4404a25a7063','2b7d6cf1-9119-49d9-ba00-6ecd91b54852','26eadcc0-6b7b-4848-9efb-da9db7543cf1','992e9bcf-c4e2-4837-8ed0-ec798df8ac80','ec560bf2-1d9c-4ca4-96b7-e3f641d60b4d','41ae536a-066e-4b6b-a910-79346e5f396f','e71dd777-d411-41c0-a50b-a997ef01bb15','5c65e759-92dc-4ce7-9044-383b2e3ad367','ece96fd4-8e32-45bd-a82b-c8fb1ead4b76','4113799e-de45-44bf-b5d6-6a263ea4d53f','5bbe7795-015a-497f-9481-09fa5482683f','4cc44011-327b-4e98-80c3-d97047e3d5ce','2aebd8ba-89a9-4a86-9bc5-6a7f666c399e','77024b2f-2e64-46e5-96a1-940fc23547ac','82e9738a-e219-4f1a-9313-1fa65c389888','a646af29-e65d-46fd-a4a6-62557d51a77a','c2fa49ae-5aa0-43ce-b412-793858c37c32','306908b6-e59e-4083-801b-58cffe22a0ae','3d030326-1c67-4a54-9ce6-f07a793e1d1e','0d368c0f-7bcf-484c-a9ba-671f281ff912');
