-- UNDO for audit-1-unpublish-spider-hero.sql
-- Re-publishes the Spider Hero category and its products and moves the 2 pages back.
BEGIN;

UPDATE categories SET is_active = true WHERE id = '63443cbc-a931-4111-a41c-37dc731241c8';
UPDATE products SET is_active = true WHERE id IN ('9be29e99-4369-4ada-8ad4-6520e1a55491','e41b66fc-3275-481f-a561-c57b876de30e','226bb113-f34a-4d20-9f1a-7ff0faf7345d','cc57f9a0-5a52-4eef-9679-c5c716eb2c04','49fc3518-c1f2-4824-b7c7-64fd5dd0ff88','540ed4e2-de7f-400a-9bee-a7805f19aaa2','ff5f36c4-c566-4275-8a55-ddd8e3212217','fb0218e6-66e3-4bba-80d3-2ad9f2ee9e30','360604c8-ccf7-4c1e-98e2-06514fe081aa','7b4e587b-2179-4cd2-a37d-1a6a404ff374','df47041f-c06e-44b6-97a8-b41d52735480','1913a89e-4a54-45b0-98f1-1f107351dd25','06fbfefe-79ab-439a-a9d2-3d373613f150','a705f7a3-7be9-49c8-b58b-c68d68a89f4d','3ad693f3-5ef0-4608-a7dc-38514523ef3c','603d1dfe-054d-4d88-b55f-9d78c742986b','7828889c-2f9f-49f7-ac6f-603f137f1afe','fa886f23-a520-4b8e-a551-8083ad9b5ef2','d6e2e9f7-c599-4a30-86fb-1078a5c5a9f0');
UPDATE products SET category_id = '63443cbc-a931-4111-a41c-37dc731241c8' WHERE id = 'bbcf9193-ef25-4ac0-a582-59575a16c68b';
UPDATE products SET category_id = '63443cbc-a931-4111-a41c-37dc731241c8' WHERE id = '04d75037-5997-4304-9e0c-a6a0cc459945';

COMMIT;
