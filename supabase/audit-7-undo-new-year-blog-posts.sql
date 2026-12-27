-- UNDO for audit-7-new-year-blog-posts.sql: removes the two posts
BEGIN;

DELETE FROM blog_posts WHERE slug IN ('new-years-eve-at-home-with-kids-simple-party-plan-and-printables', 'free-2027-printable-calendars-4-yearly-designs-and-12-monthly-planners');

COMMIT;
