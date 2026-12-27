-- Remove permanent "was" prices: other categories with the same pattern (audit issue 6, extended)
-- The audit named stickers and certificates, but bookmarks, gift tags, wall art and one coloring book show the same always-on "sale".
-- Run this ONLY if none of these is a genuine, time-limited promotion. If it is, delete the products you want to keep on sale from the list first.
-- The price customers pay does NOT change: the current sale price becomes the regular price and the struck-through "was" price is removed.
-- 37 products, matched by id.
BEGIN;

UPDATE products SET
  price = (custom_fields->>'salePrice')::numeric,
  custom_fields = custom_fields - 'salePrice'
WHERE id IN (
  '72c6ee00-88a5-4036-acc7-abe2a01df83f', -- abstract-color-splash-bookmarks-printable-pdf-4-designs: 3.99 -> 1.99
  '2eef9e34-06d1-4a89-8027-37996ef9f8af', -- baby-shower-gift-tags-printable-pdf-8-designs: 4.99 -> 3.99
  'a5b1a4d0-537a-4bfe-9a68-f8a1d1998dd5', -- birthday-gift-tags-printable-pdf-8-designs: 4.99 -> 3.99
  'c36b2de8-e514-4a9f-9f19-d19381ed5ad8', -- black-white-doodle-bookmarks-printable-pdf-4-designs: 3.99 -> 2.99
  '5ba59ca2-4a3c-44dc-8c63-f814d36f238d', -- brave-strong-mindset-posters-9-printable-affirmation-prints: 5.99 -> 3.99
  '4df5e1c5-76c2-48ae-a510-01f4a8d5ee3e', -- breathing-mindfulness-posters-9-printable-calming-techniques: 5.99 -> 3.99
  '728ead0e-5142-4c77-b049-cd8b83a45893', -- christmas-gift-tags-printable-pdf-8-designs: 4.99 -> 3.49
  '413a5591-b7a7-4e50-badd-94c6036e3454', -- counting-matching-games-posters-9-printable-learning-prints: 5.99 -> 3.99
  '74432a49-646c-4141-806a-065bfd2ef19f', -- cozy-farm-meadow-nursery-wall-art-set-of-9-printables: 5.99 -> 3.99
  '8c70c566-b07d-4377-b4dc-8ffbe2b77db7', -- cute-animal-friends-bookmarks-printable-pdf-4-designs: 3.99 -> 2.99
  '717566d0-6ce7-40da-8436-fcd7a6a30858', -- eid-gift-tags-printable-pdf-8-designs: 4.99 -> 2.49
  '70fd5f91-7466-4722-a588-72617c92c6e6', -- feelings-identification-posters-9-printable-emotions-charts: 5.99 -> 3.99
  '43eb37c7-979c-4c17-a393-194d010e02a6', -- food-gift-tags-printable-8-bakery-treat-designs-digital-download: 4.99 -> 3.99
  'c3c9bc1c-f604-40cc-964e-99dd92910b9a', -- graduation-gift-tags-printable-8-grad-celebration-designs-digital-download: 4.99 -> 3.99
  '862cceb9-81b8-4b94-b188-5c2d8aa83e35', -- islamic-dua-posters-for-kids-set-of-10-printable-wall-art: 5.99 -> 3.99
  '333a4117-3cd2-40b5-9305-80d68c5713c1', -- islamic-phrases-wall-art-set-10-printable-arabic-word-prints: 5.99 -> 3.99
  'c44e41d4-adfd-4333-843a-21534cac5a45', -- kids-reward-gift-tags-printable-8-encouragement-designs-digital-download: 4.99 -> 3.99
  'f9258c18-9d7b-4d06-8ce5-0488dfd37f8f', -- love-gift-tags-printable-8-romantic-designs-digital-download: 4.99 -> 3.99
  '5b9f9adf-2180-4675-94b9-fce212f008e2', -- mystery-gift-tags-printable-8-surprise-designs-digital-download: 4.99 -> 3.99
  'ea424f10-e9d2-4a12-97e3-9163912dc673', -- nature-adventure-bookmarks-printable-pdf-4-designs: 3.99 -> 1.99
  '3f33afcd-a93b-4be8-a7d7-2b06da561fb4', -- night-sky-galaxy-bookmarks-printable-pdf-4-designs: 3.99 -> 1.99
  'd1a5f6cc-5549-462b-9faf-6794a714121e', -- pet-gift-tags-printable-8-dog-cat-designs-digital-download: 4.99 -> 3.99
  '15b5a51c-d274-4186-8a64-104fb68bae79', -- positive-vibes-motivation-bookmarks-printable-pdf-4-designs: 3.99 -> 2.99
  'e09cad95-ed18-464a-90e1-65c8cde8169e', -- princess-fairy-magic-bookmarks-printable-pdf-4-designs: 3.99 -> 1.99
  'd78bcb8d-479b-4322-b5cd-0de55d7fca4e', -- salah-steps-posters-for-kids-6-printable-how-to-pray-charts: 5.99 -> 3.99
  'afd6179d-c91a-4829-b90c-7ac724deece2', -- self-care-gift-tags-printable-8-calming-designs-digital-download: 4.99 -> 3.99
  'c9fc4cb4-62a4-47b6-a76c-d7ad89f8f1d3', -- self-regulation-posters-for-kids-9-printable-calm-down-charts: 5.99 -> 3.99
  '7d4eeeca-304d-4e84-acef-d2d9e1966245', -- sensory-corner-posters-for-kids-9-printable-calm-down-charts: 5.99 -> 3.99
  '4ecbeea0-327e-4969-afa7-e842fcc5bac6', -- shapes-colors-learning-posters-9-printable-preschool-charts: 5.99 -> 3.99
  'eb705992-5b53-4582-b979-cbb096188267', -- small-business-gift-tags-printable-8-thank-you-designs-digital-download: 4.99 -> 3.99
  '621c54d1-6c61-4207-b250-586b76eaddf4', -- space-adventure-bookmarks-printable-pdf-4-designs: 3.99 -> 2.99
  '31b445ce-7be8-4284-bf5f-a6bbc1af66a8', -- space-exploration-coloring-book-118-page-printable-activity-book: 14.99 -> 11.99
  '71d255a6-14af-434e-92e8-25a260f748cc', -- space-learning-posters-for-kids-9-printable-solar-system-charts: 5.99 -> 3.99
  'fc7fe567-b25e-4c4b-8693-c682414d8f41', -- superhero-power-bookmarks-printable-pdf-4-designs: 3.99 -> 1.99
  '22bca400-7157-4be1-aeb6-a816ec79e4d8', -- sweet-treats-candy-bookmarks-printable-pdf-4-designs: 3.99 -> 2.99
  '58a3ff41-9961-4fbd-839f-86057c9aa318', -- teacher-gift-tags-printable-8-appreciation-designs-digital-download: 4.99 -> 2.99
  '6f5fb416-062b-4594-833c-ddcb784d5cbc'  -- thank-you-gift-tags-printable-8-designs-instant-download: 4.99 -> 3.99
)
AND custom_fields ? 'salePrice';

COMMIT;

-- Check: should return 0 (no product in this list still has a sale price)
SELECT count(*) AS still_on_sale FROM products WHERE custom_fields ? 'salePrice' AND id IN ('72c6ee00-88a5-4036-acc7-abe2a01df83f','2eef9e34-06d1-4a89-8027-37996ef9f8af','a5b1a4d0-537a-4bfe-9a68-f8a1d1998dd5','c36b2de8-e514-4a9f-9f19-d19381ed5ad8','5ba59ca2-4a3c-44dc-8c63-f814d36f238d','4df5e1c5-76c2-48ae-a510-01f4a8d5ee3e','728ead0e-5142-4c77-b049-cd8b83a45893','413a5591-b7a7-4e50-badd-94c6036e3454','74432a49-646c-4141-806a-065bfd2ef19f','8c70c566-b07d-4377-b4dc-8ffbe2b77db7','717566d0-6ce7-40da-8436-fcd7a6a30858','70fd5f91-7466-4722-a588-72617c92c6e6','43eb37c7-979c-4c17-a393-194d010e02a6','c3c9bc1c-f604-40cc-964e-99dd92910b9a','862cceb9-81b8-4b94-b188-5c2d8aa83e35','333a4117-3cd2-40b5-9305-80d68c5713c1','c44e41d4-adfd-4333-843a-21534cac5a45','f9258c18-9d7b-4d06-8ce5-0488dfd37f8f','5b9f9adf-2180-4675-94b9-fce212f008e2','ea424f10-e9d2-4a12-97e3-9163912dc673','3f33afcd-a93b-4be8-a7d7-2b06da561fb4','d1a5f6cc-5549-462b-9faf-6794a714121e','15b5a51c-d274-4186-8a64-104fb68bae79','e09cad95-ed18-464a-90e1-65c8cde8169e','d78bcb8d-479b-4322-b5cd-0de55d7fca4e','afd6179d-c91a-4829-b90c-7ac724deece2','c9fc4cb4-62a4-47b6-a76c-d7ad89f8f1d3','7d4eeeca-304d-4e84-acef-d2d9e1966245','4ecbeea0-327e-4969-afa7-e842fcc5bac6','eb705992-5b53-4582-b979-cbb096188267','621c54d1-6c61-4207-b250-586b76eaddf4','31b445ce-7be8-4284-bf5f-a6bbc1af66a8','71d255a6-14af-434e-92e8-25a260f748cc','fc7fe567-b25e-4c4b-8693-c682414d8f41','22bca400-7157-4be1-aeb6-a816ec79e4d8','58a3ff41-9961-4fbd-839f-86057c9aa318','6f5fb416-062b-4594-833c-ddcb784d5cbc');
