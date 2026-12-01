-- Stops the public (anon) and logged-in Supabase keys from reading reviewer email addresses.
-- Run in Supabase -> SQL Editor ONLY AFTER the matching code is live on Production
-- (the old code selects every column and would stop showing reviews).
-- Changes permissions only: no data or table structure is touched.
BEGIN;
REVOKE SELECT ON public.reviews FROM anon, authenticated;
GRANT SELECT (id, product_id, rating, title, comment, author_name, is_verified, is_approved, created_at, updated_at)
  ON public.reviews TO anon, authenticated;
COMMIT;

-- Undo:
-- GRANT SELECT ON public.reviews TO anon, authenticated;
