-- Take the three New Year bundles off sale (their pages say "Available until January 31, 2027").
-- Run this at the END of January 31, 2027 (midnight Eastern, which is 00:00 on February 1), then open /api/admin/refresh-pages while logged in as admin so the pages update at once.
-- The products stay on sale on their own. To put the bundles back on sale: change false to true and run again.
BEGIN;

UPDATE bundles SET is_active = false, updated_at = now()
WHERE slug IN ('new-year-family-party-and-fresh-start-bundle', '2027-family-fresh-start-bundle', 'complete-holiday-and-new-year-library-bundle');

COMMIT;
