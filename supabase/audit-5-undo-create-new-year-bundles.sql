-- UNDO for audit-5-create-new-year-bundles.sql: removes the 4 bundles and their product lists (the products themselves are untouched).
BEGIN;

DELETE FROM bundle_items WHERE bundle_id IN (SELECT id FROM bundles WHERE slug IN ('new-year-family-party-and-fresh-start-bundle', '2027-family-fresh-start-bundle', 'complete-holiday-and-new-year-library-bundle', 'kids-reward-pack-bundle'));
DELETE FROM bundles WHERE slug IN ('new-year-family-party-and-fresh-start-bundle', '2027-family-fresh-start-bundle', 'complete-holiday-and-new-year-library-bundle', 'kids-reward-pack-bundle');

COMMIT;
