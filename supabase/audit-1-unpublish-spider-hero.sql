-- Unpublish the Spider Hero pages (audit issue 1: they echo a famous protected character)
-- 19 products that depict the character are switched to inactive (not deleted: they can be restored with the undo file).
-- 2 harmless pages that were filed in that category are moved first: a baby fish on a pool float -> Cartoon Animal Friends, a generic superhero girl -> Super Heroes.
-- Then the Spider Hero category itself is switched to inactive. Matched by id. Run the whole file once.
BEGIN;

-- move cute-baby-fish-pool-float-coloring-page to cartoon-animal-friends
UPDATE products SET category_id = '27115340-9b7b-4166-b73c-26de55217ef9' WHERE id = 'bbcf9193-ef25-4ac0-a582-59575a16c68b';

-- move cute-girl-superhero-riding-bike-with-flowers-coloring-page to super-heroes
UPDATE products SET category_id = 'bc37a1d6-90f7-41cd-9936-f89ca6997fce' WHERE id = '04d75037-5997-4304-9e0c-a6a0cc459945';

-- unpublish 19 Spider Hero products
UPDATE products SET is_active = false WHERE id IN (
  '9be29e99-4369-4ada-8ad4-6520e1a55491', -- cute-spider-hero-coloring-page-for-kids
  'e41b66fc-3275-481f-a561-c57b876de30e', -- cute-spider-hero-riding-scooter-with-flag-coloring-page
  '226bb113-f34a-4d20-9f1a-7ff0faf7345d', -- cute-spider-hero-riding-tricycle-with-ant-coloring-page
  'cc57f9a0-5a52-4eef-9679-c5c716eb2c04', -- cute-spider-hero-skateboarding-coloring-page
  '49fc3518-c1f2-4824-b7c7-64fd5dd0ff88', -- excited-spider-hero-jumping-with-web-coloring-page
  '540ed4e2-de7f-400a-9bee-a7805f19aaa2', -- funny-spider-hero-cleaning-coloring-page
  'ff5f36c4-c566-4275-8a55-ddd8e3212217', -- spider-hero-flying-cat-easter-coloring-page
  'fb0218e6-66e3-4bba-80d3-2ad9f2ee9e30', -- spider-hero-birthday-gift-coloring-page
  '360604c8-ccf7-4c1e-98e2-06514fe081aa', -- spider-hero-boxing-action-coloring-page
  '7b4e587b-2179-4cd2-a37d-1a6a404ff374', -- spider-hero-driving-toy-car-with-balloon-coloring-page
  'df47041f-c06e-44b6-97a8-b41d52735480', -- spider-hero-helping-kid-cross-street-coloring-page
  '1913a89e-4a54-45b0-98f1-1f107351dd25', -- spider-hero-ice-skating-with-penguin-coloring-page
  '06fbfefe-79ab-439a-a9d2-3d373613f150', -- spider-hero-jumping-in-rain-puddle-coloring-page
  'a705f7a3-7be9-49c8-b58b-c68d68a89f4d', -- spider-hero-playing-soccer-coloring-page
  '3ad693f3-5ef0-4608-a7dc-38514523ef3c', -- spider-hero-pool-float-summer-coloring-page
  '603d1dfe-054d-4d88-b55f-9d78c742986b', -- spider-hero-riding-motorcycle-coloring-page
  '7828889c-2f9f-49f7-ac6f-603f137f1afe', -- spider-hero-roller-skating-coloring-page
  'fa886f23-a520-4b8e-a551-8083ad9b5ef2', -- spider-hero-rowing-boat-with-octopus-coloring-page
  'd6e2e9f7-c599-4a30-86fb-1078a5c5a9f0'  -- spider-hero-vs-goblin-villain-coloring-page
);

-- unpublish the category
UPDATE categories SET is_active = false WHERE id = '63443cbc-a931-4111-a41c-37dc731241c8';

COMMIT;

-- Check: should return 0 active products in Spider Hero, 19 inactive, category inactive
SELECT (SELECT count(*) FROM products WHERE category_id = '63443cbc-a931-4111-a41c-37dc731241c8' AND is_active) AS active_left,
       (SELECT count(*) FROM products WHERE id IN ('9be29e99-4369-4ada-8ad4-6520e1a55491','e41b66fc-3275-481f-a561-c57b876de30e','226bb113-f34a-4d20-9f1a-7ff0faf7345d','cc57f9a0-5a52-4eef-9679-c5c716eb2c04','49fc3518-c1f2-4824-b7c7-64fd5dd0ff88','540ed4e2-de7f-400a-9bee-a7805f19aaa2','ff5f36c4-c566-4275-8a55-ddd8e3212217','fb0218e6-66e3-4bba-80d3-2ad9f2ee9e30','360604c8-ccf7-4c1e-98e2-06514fe081aa','7b4e587b-2179-4cd2-a37d-1a6a404ff374','df47041f-c06e-44b6-97a8-b41d52735480','1913a89e-4a54-45b0-98f1-1f107351dd25','06fbfefe-79ab-439a-a9d2-3d373613f150','a705f7a3-7be9-49c8-b58b-c68d68a89f4d','3ad693f3-5ef0-4608-a7dc-38514523ef3c','603d1dfe-054d-4d88-b55f-9d78c742986b','7828889c-2f9f-49f7-ac6f-603f137f1afe','fa886f23-a520-4b8e-a551-8083ad9b5ef2','d6e2e9f7-c599-4a30-86fb-1078a5c5a9f0') AND NOT is_active) AS unpublished,
       (SELECT is_active FROM categories WHERE id = '63443cbc-a931-4111-a41c-37dc731241c8') AS category_active;
