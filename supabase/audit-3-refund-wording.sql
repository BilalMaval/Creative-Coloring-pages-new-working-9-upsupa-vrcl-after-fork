-- One refund wording on every paid product (audit issue 5)
-- The Terms of Service say refunds are possible within 7 days; 45 product descriptions said "All sales are final" in 11 different wordings.
-- Each of those sentences is replaced by one standard sentence that matches the Refund Policy page. Nothing else in the descriptions changes.
-- 48 products. Run the whole file once.
BEGIN;

UPDATE products SET description = replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(description,
  $ccp$All sales are final once downloaded.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Because this is an instant digital file, all sales are final and no refunds can be issued once the download link has been delivered.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$All sales are final once the file has been downloaded.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Because the file is delivered the instant checkout completes, the order counts as fulfilled at that point, so no refunds are issued once the download has been accessed.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Since delivery happens the instant payment is confirmed, the order is treated as fulfilled at that point, so no refunds can be issued once the download has been accessed.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Files unlock instantly after checkout on your order confirmation and account download page, and because this is instant digital content, all sales are final once the files have been accessed.$ccp$,
  $ccp$Files unlock instantly after checkout on your order confirmation and account download page. Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Because the file releases the moment payment is confirmed, it’s treated as delivered immediately, so all sales are final and no refunds are offered after the download link has been accessed.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Because the file is delivered digitally and available the moment payment clears, all sales are final and refunds cannot be issued once the download has been accessed.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Because this is an instant digital file, all sales are final and no refunds are issued once the download link has been delivered.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Delivery happens the moment checkout is completed, which means the product is treated as received at that point, so refunds cannot be issued after the download has been accessed.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Because the file is delivered the moment checkout completes, the order is considered fulfilled at that point, so refunds cannot be issued once the download has been accessed.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Because the file is delivered the instant checkout finishes, the order is considered fulfilled at that point, so refunds cannot be issued once the download has been accessed.$ccp$,
  $ccp$Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$- **All sales are final:** the order is fulfilled the moment checkout completes, so refunds cannot be issued once the download has been accessed.$ccp$,
  $ccp$- **Refunds:** if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$),
  $ccp$Your PDF unlocks instantly after checkout on your order confirmation and account download page, and because this is instant digital content, all sales are final once the file has been accessed.$ccp$,
  $ccp$Your PDF unlocks instantly after checkout on your order confirmation and account download page. Refunds: if the files are faulty or not as described, contact us within 7 days (see our Refund Policy page).$ccp$)
WHERE description ~* 'sales are final|no refunds?|refunds? (can|cannot|are)';

COMMIT;

-- Check: should return 0 (no description still says sales are final / no refunds)
SELECT count(*) AS still_old_wording FROM products WHERE description ~* 'sales are final|no refunds?|refunds? (can|cannot|are)';
