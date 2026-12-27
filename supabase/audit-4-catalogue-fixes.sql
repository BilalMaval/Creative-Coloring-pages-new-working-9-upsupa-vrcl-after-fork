-- Catalogue fixes from the audit (flashcards, New Year kits, party games count, Holidays text, look-alike titles)
-- Matched by id; titles, descriptions and one category description change. Prices, files and web addresses do not.
-- Run audit-3-refund-wording.sql first or after: either order works.
BEGIN;

-- A. Christmas Flashcards ($9.99): the description had broken formatting marks ("- **## **-" at the start, "****" at the end); rewritten clean, with a pointer to the larger kit
UPDATE products SET description = $ccp$Christmas flashcards printable: 20 vocabulary cards on 10 pages, in US Letter and A4 PDFs.

- Picture side: bright illustration, word in capitals and lowercase
- Back side: clap-it syllable dots, starting letter, "What is it?" meaning, "Say it in a sentence" example, "Your turn" prompt
- 20 words: Santa Claus, tree, snowman, reindeer, gingerbread man, candy cane, stocking, bell, wreath, gift, star, snowflake, fireplace, angel, nutcracker, lights, elf, sleigh, pudding, holly
- 4 large cards per page, print double-sided and cut
- Home and classroom use

Want games and worksheets too? The 35-page Christmas Vocabulary Flashcards & Activity Kit includes 20 picture flashcards plus Memory, Match and Bingo tiles, worksheets and a grown-up guide.

No physical item ships. Files unlock after checkout on your order confirmation and account download page. Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$ WHERE id = '2d0723c7-3bd4-4d1d-b2ab-89757ec9607f';

-- B. Christmas Vocabulary Flashcards & Activity Kit ($19.99): say that the cards are also sold on their own
UPDATE products SET description = replace(description, 'No physical item ships.', $ccp$Just need the picture cards? The 20 Christmas Vocabulary Flashcards (10 pages) are also sold on their own.

No physical item ships.$ccp$) WHERE id = '8c4cc6ff-a89e-4051-9c59-15cf4f09a569' AND position('are also sold on their own' in description) = 0;

-- C. Christmas Party Games: the page lists 12 games, so the title, text and search description now say 12 (the web address keeps "13" so existing links still work)
UPDATE products SET
  title = replace(title, '13 Games', '12 Games'),
  description = replace(description, '13 games', '12 games'),
  custom_fields = jsonb_set(custom_fields, '{metaDescription}', to_jsonb(replace(custom_fields->>'metaDescription', '13 games', '12 games')))
WHERE id = '6f3be754-de00-497a-bed9-0458bc61ff4c';

-- D1. New Year's Eve Party Printables Bundle: how it differs from the Decorations kit
UPDATE products SET description = replace(description, 'No physical item ships.', $ccp$Hosting a bigger party? The New Year's Eve Party Decorations kit adds a banner, bunting, party hats, tent cards and more. Both packs include an invitation, cupcake toppers and photo props, so you only need one of them for those items.

No physical item ships.$ccp$) WHERE id = '8fab2eb9-ba77-471b-be72-d200f47d2e72' AND position('Hosting a bigger party' in description) = 0;

-- D2. New Year's Eve Party Decorations kit: how it differs from the Printables Bundle
UPDATE products SET description = replace(description, 'Instant digital download. For personal use.', $ccp$Want menus, favor tags, place cards, table numbers and fillable invitations too? The New Year's Eve Party Printables Bundle has those, plus Canva files and print-shop files. Both packs include an invitation, cupcake toppers and photo props, so you only need one of them for those items.

Instant digital download. For personal use.$ccp$) WHERE id = 'b3d09574-1063-4015-935b-ccf715d746fb' AND position('Want menus, favor tags' in description) = 0;

-- E. Christmas Girl Coloring Book: tell buyers how to print square pages
UPDATE products SET description = replace(description, $ccp$Square 8.5" x 8.5" pages made for crayons, colored pencils, and markers$ccp$, $ccp$Square 8.5" x 8.5" pages made for crayons, colored pencils, and markers
Print centered on US Letter or A4 paper (choose "Fit to page" on A4)$ccp$) WHERE id = 'b7306bea-cbfd-4d4d-a1e4-2f57881138c2' AND position('Print centered on US Letter or A4' in description) = 0;

-- F. Holidays category: the description named only Christmas and Eid, but the category holds ten holidays
UPDATE categories SET description = $ccp$Printable holiday coloring pages for the seasons and celebrations of the year, including Christmas, Halloween, Easter, Hanukkah, Diwali, Eid al-Fitr, Ramadan and Chinese New Year.

Holiday coloring is a lovely way to build anticipation, keep children busy while you prepare, and create handmade decorations. Print pages for class parties, card-making or the kids table. More celebrations will be added over time.$ccp$ WHERE id = 'e5874136-0031-42cf-9231-5895d59e0a51';

-- G. Distinct titles for look-alike pages (they are different illustrations, so they stay; the web addresses do not change)
UPDATE products SET title = $ccp$Ancient Pattern Mandala Coloring Page - Open Center and Scalloped Blossoms$ccp$ WHERE id = '5755eea7-f334-4c20-939a-f1a22ec029f4'; -- was: Ancient Pattern Coloring Page
UPDATE products SET title = $ccp$Smiling Sun Mandala Coloring Page - Pointed Leaf Petals$ccp$ WHERE id = '9b3de614-1874-46da-a22f-aeda9fcbea53'; -- was: Ancient Pattern Mandala Coloring Page
UPDATE products SET title = $ccp$Heart and Flower Petal Mandala Coloring Page - Free PDF$ccp$ WHERE id = 'e1c55be9-f6ed-4e65-8946-8c414b26c441'; -- was: Ancient Pattern Mandala Coloring Page - Free PDF
UPDATE products SET title = $ccp$Six-Petal Flower Mandala Coloring Page$ccp$ WHERE id = 'fe8ae617-40f8-48fb-8c5d-87a665cbc5f6'; -- was: Ancient Pattern Mandala Page
UPDATE products SET title = $ccp$Intricate Multi-Ring Mandala Coloring Page - Advanced$ccp$ WHERE id = '33c8eb21-18ff-404c-8cdf-65d4d24a54ca'; -- was: Free Ancient Pattern Mandala
UPDATE products SET title = $ccp$Lotus-Style Pointed Petal Mandala Coloring Page$ccp$ WHERE id = '0f8f2db4-c9b2-4e25-af1d-d9b364cf761a'; -- was: Free Printable Ancient Pattern Mandala Coloring Page
UPDATE products SET title = $ccp$Feathery Layered Petal Mandala Coloring Page$ccp$ WHERE id = '85967aaa-103b-48e0-8d73-993ac216e53c'; -- was: Printable Ancient Mandala
UPDATE products SET title = $ccp$Bold Leaf Star Mandala Coloring Page$ccp$ WHERE id = 'd9176cc0-19dc-4c7f-bb45-343ccb79466f'; -- was: Printable Ancient Pattern
UPDATE products SET title = $ccp$Cartoon Lungs Coloring Page - Smiling Lungs with Windpipe$ccp$ WHERE id = 'd154edd1-1e55-45af-8d58-35ad80b0242c'; -- was: Cartoon Lungs Coloring Page Free Printable for Kids
UPDATE products SET title = $ccp$Cartoon Lungs Coloring Page - Cute Lungs with Hearts and Sparkles$ccp$ WHERE id = '4076eaae-c6e0-4e65-96bd-37dc545ff476'; -- was: Cartoon Lungs Coloring Page Free Printable Kids
UPDATE products SET title = $ccp$Puppy Sitting Beside a Patterned Ball Coloring Page$ccp$ WHERE id = '2c5b461d-d35e-49cc-b48e-b7c138450d46'; -- was: Puppy Playing with a Ball Coloring Page
UPDATE products SET title = $ccp$Puppy Splashing in a Puddle with a Ball Coloring Page$ccp$ WHERE id = '6611278b-d4c0-46b9-bc12-39fe1d3a9a30'; -- was: Puppy Playing with Ball Coloring Page
UPDATE products SET title = $ccp$Carnation Flower Coloring Page - Simple Single Bloom$ccp$ WHERE id = '8c465933-e343-4d6d-8d61-63ede32327f6'; -- was: Carnation Flower Coloring Page - Botanical
UPDATE products SET title = $ccp$Carnation Flower Coloring Page - Full Plant with Layered Bloom$ccp$ WHERE id = '47bd8987-c2d9-4343-b235-6409d84d175d'; -- was: Carnation Flower Coloring Page - Detailed Botanical
UPDATE products SET title = $ccp$Carnation Flower Coloring Page - Frilled Petals and Long Stem$ccp$ WHERE id = '1fa6a10f-3f84-4780-a558-b639170a0f39'; -- was: Carnation Flower Coloring Page - Detailed Floral
UPDATE products SET title = $ccp$Smiling Daisy Flower Coloring Page$ccp$ WHERE id = '7860be00-9226-4e08-8e27-172dc0302bf8'; -- was: Cute Smiling Flower Coloring Page
UPDATE products SET title = $ccp$Kawaii Smiling Flower Coloring Page - Round Petals$ccp$ WHERE id = '67e2c56f-d8f1-4723-9376-92f8011d8c9d'; -- was: Cute Smiling Flower Coloring Page - Kawaii
UPDATE products SET title = $ccp$Letter M Coloring Page - Uppercase and Lowercase M$ccp$ WHERE id = '74937324-e429-4f86-8f35-ec59f94cf4c2'; -- was: Letter M Coloring Page – Free Printable for Kids
UPDATE products SET title = $ccp$Puppy with Glasses and Laptop Coloring Page$ccp$ WHERE id = 'addce8c8-7314-438d-9b02-9b9158fd7b04'; -- was: Puppy with Laptop Coloring Page
UPDATE products SET title = $ccp$Puppy Lying Down Typing on a Laptop Coloring Page$ccp$ WHERE id = '33ed4aac-e704-40b6-86c4-3627005989ec'; -- was: Puppy Working on a Laptop Coloring Page
COMMIT;

-- Check: should return 20 (renamed pages) / 0 (still saying 13 games) / 0 (broken markup)
SELECT
  (SELECT count(*) FROM products WHERE id IN ('5755eea7-f334-4c20-939a-f1a22ec029f4','9b3de614-1874-46da-a22f-aeda9fcbea53','e1c55be9-f6ed-4e65-8946-8c414b26c441','fe8ae617-40f8-48fb-8c5d-87a665cbc5f6','33c8eb21-18ff-404c-8cdf-65d4d24a54ca','0f8f2db4-c9b2-4e25-af1d-d9b364cf761a','85967aaa-103b-48e0-8d73-993ac216e53c','d9176cc0-19dc-4c7f-bb45-343ccb79466f','d154edd1-1e55-45af-8d58-35ad80b0242c','4076eaae-c6e0-4e65-96bd-37dc545ff476','2c5b461d-d35e-49cc-b48e-b7c138450d46','6611278b-d4c0-46b9-bc12-39fe1d3a9a30','8c465933-e343-4d6d-8d61-63ede32327f6','47bd8987-c2d9-4343-b235-6409d84d175d','1fa6a10f-3f84-4780-a558-b639170a0f39','7860be00-9226-4e08-8e27-172dc0302bf8','67e2c56f-d8f1-4723-9376-92f8011d8c9d','74937324-e429-4f86-8f35-ec59f94cf4c2','addce8c8-7314-438d-9b02-9b9158fd7b04','33ed4aac-e704-40b6-86c4-3627005989ec') AND title <> '') AS renamed_rows,
  (SELECT count(*) FROM products WHERE id = '6f3be754-de00-497a-bed9-0458bc61ff4c' AND (title LIKE '%13 Games%' OR description LIKE '%13 games%')) AS still_13_games,
  (SELECT count(*) FROM products WHERE id = '2d0723c7-3bd4-4d1d-b2ab-89757ec9607f' AND (description LIKE '%****%' OR description LIKE '%## **%')) AS broken_markup;
