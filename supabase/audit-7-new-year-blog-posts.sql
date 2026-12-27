-- Two new blog posts from the audit's content plan: a New Year's Eve party plan for families, and the free 2027 printable calendars.
-- Both link to the New Year bundles, so run audit-5-create-new-year-bundles.sql first (or the bundle links will not work yet).
-- Run once in the Supabase SQL editor; running it again does nothing (the slug is unique). The posts appear within 24 hours,
-- or at once if you open /api/admin/refresh-pages while logged in as admin and then visit the blog.
BEGIN;

INSERT INTO blog_posts (id, title, slug, meta_title, description, cover_emoji, tags, read_time, sections, faqs, related_category_name, related_category_slug, is_published, published_at, html_content)
VALUES ('bff85ea5-7c54-4449-a439-49b1193c1f31', $ccp$New Year's Eve at Home With Kids: A Simple Party Plan and Printables$ccp$, 'new-years-eve-at-home-with-kids-simple-party-plan-and-printables', $ccp$New Year's Eve at Home With Kids: Party Plan and Printables$ccp$, $ccp$A simple New Year's Eve party plan for families with kids: pick a countdown time, follow a 4-hour schedule and print the decorations that save you prep.$ccp$, '🎉', ARRAY[$ccp$new year's eve with kids$ccp$, $ccp$new year's eve party at home$ccp$, $ccp$kids new year party ideas$ccp$, $ccp$noon year's eve$ccp$, $ccp$new year party printables$ccp$, $ccp$family new year 2027$ccp$, $ccp$countdown ideas for kids$ccp$]::text[], '5 min read', '[]'::jsonb, $ccp$[{"q":"What time should kids' New Year's Eve countdown start?","a":"Choose the time your kids can really stay awake for. Noon suits toddlers and preschoolers, early evening suits ages 5 to 9, and midnight is for older children and teens."},{"q":"How long should a kids’ New Year’s Eve party last?","a":"Plan about three to four hours with a clear start, a countdown and an end. Short parties finish happy; long ones end in tears."},{"q":"Can I print the party printables on A4 paper?","a":"Yes. The New Year's Eve Party Printables Bundle and the Party Decorations kit are both made in US Letter and A4."}]$ccp$::jsonb, $ccp$Party Decorations$ccp$, 'party-decorations', true, '2026-12-28T09:00:00Z', $ccp$<style>
.ccp-post{max-width:760px;margin:0 auto;padding:8px 20px 40px;font:17px/1.7 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#374151}
.ccp-post h2,.ccp-post h3{color:#1f2937;line-height:1.25;font-weight:800;text-wrap:balance}
.ccp-post h2{font-size:clamp(24px,4.4vw,30px);margin:46px 0 12px;scroll-margin-top:100px}.ccp-post h3{font-size:20px;margin:28px 0 8px}
.ccp-post a{color:#7e22ce}.ccp-post ul,.ccp-post ol{padding-left:26px}.ccp-post ul{list-style:disc}.ccp-post ol{list-style:decimal}.ccp-post li{margin:6px 0}.ccp-post p{margin:14px 0}
.ccp-post .quick-answer{background:#faf5ff;border:2px solid #e9d5ff;padding:18px 20px;border-radius:18px;font-size:18px}
.ccp-post .toc{background:#fff;border:2px solid #fbcfe8;border-radius:18px;padding:16px 20px}
.ccp-post .scroll{overflow-x:auto}.ccp-post table{width:100%;border-collapse:collapse;font-size:16px;background:#fff}
.ccp-post th{background:#7e22ce;color:#fff;text-align:left}.ccp-post th,.ccp-post td{padding:10px 12px;vertical-align:top}.ccp-post td{border-bottom:1px solid #e9d5ff}
.ccp-post .ladder{display:flex;flex-direction:column-reverse;list-style-position:inside;padding:0}.ccp-post .ladder li{margin:4px 0;padding:11px 16px;border-radius:12px;color:#1f2937}
.ccp-post .ladder li:nth-child(1){background:#dcfce7}.ccp-post .ladder li:nth-child(2){background:#dbeafe}.ccp-post .ladder li:nth-child(3){background:#fef3c7}.ccp-post .ladder li:nth-child(4){background:#ffedd5}.ccp-post .ladder li:nth-child(5){background:#fce7f3}
.ccp-post .cta{background:linear-gradient(135deg,#9333ea,#db2777);color:#fff;border-radius:22px;padding:22px 24px;margin:36px 0}.ccp-post .cta p{margin:0 0 16px;color:#fff}
.ccp-post .btn{display:inline-block;background:#fff;color:#7e22ce;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px}
.ccp-post a:focus-visible{outline:3px solid #facc15;outline-offset:2px}
</style>
<article class="ccp-post">
<div class="quick-answer"><strong>Quick answer:</strong> A good New Year’s Eve at home with kids is short, starts early and gives everyone a job. Pick a countdown time your kids can really stay up for (noon and early evening both work), plan three or four simple activities, print the decorations the day before, and finish with one family resolution each.</div>
<p>Midnight is a lot to ask of a seven-year-old. The good news is that the countdown, the cheering and the “Happy New Year!” are the fun part, and they work at any time of day. Here is a simple plan you can set up in an evening.</p>
<nav class="toc"><strong>On this page</strong><ol><li><a href="#time">Pick a countdown time</a></li><li><a href="#schedule">A four-hour schedule</a></li><li><a href="#print">What to print</a></li><li><a href="#fresh">End with a fresh start</a></li><li><a href="#faq">FAQ</a></li></ol></nav>
<h2 id="time">Pick a countdown time that fits your kids</h2>
<div class="scroll"><table><thead><tr><th>Countdown</th><th>Best for</th><th>Tip</th></tr></thead><tbody>
<tr><td>Noon (“Noon Year’s Eve”)</td><td>Toddlers, preschoolers, classrooms</td><td>Party over by lunch, quiet time after</td></tr>
<tr><td>Early evening</td><td>Ages 5 to 9</td><td>Count down to midnight in London, which is 7 pm in New York and 4 pm in Los Angeles in winter</td></tr>
<tr><td>Midnight</td><td>Older children and teens</td><td>Plan a late snack and a lazy morning</td></tr>
</tbody></table></div>
<h2 id="schedule">A four-hour schedule that works</h2>
<ol><li><strong>Hour 1, make it:</strong> kids colour and cut out photo props and put up the banner. A job at the start means no one hovers by the door.</li><li><strong>Hour 2, eat:</strong> a simple menu on the table, with cupcake toppers and name cards so everyone has a seat.</li><li><strong>Hour 3, play:</strong> two or three games, a photo booth corner and a “wishes” card for each guest to fill in.</li><li><strong>Hour 4, count down:</strong> hand out the hats, start the timer on screen and finish with the countdown. Then it is bedtime for the little ones.</li></ol>
<h2 id="print">What to print so the prep is done</h2>
<p>Two printable packs cover the whole table. They overlap on the invitation, the cupcake toppers and the photo props, so you only need one of them for those.</p>
<h3>New Year’s Eve Party Printables Bundle</h3>
<ul><li>17 navy-and-gold designs with no year printed, so you can reuse them every New Year’s Eve</li><li>Invitation (a fillable PDF for host, date, venue and RSVP), countdown schedule, dinner and cocktail menus</li><li>Welcome, Happy New Year and Champagne Bar signs, favor tags, place cards, table numbers and 14 photo booth props</li><li>US Letter and A4, plus files you can edit in Canva</li></ul>
<h3>New Year’s Eve Party Decorations kit</h3>
<ul><li>31 pages in a 2027 edition and a year-free “Timeless” edition</li><li>A 20-flag “Happy New Year 2027” banner, 8 bunting flags and 4 party hats</li><li>12 cupcake toppers, 30 mini stickers, food and drink tent cards and 6 countdown bag tags</li><li>US Letter and A4, and a how-to page with print tips</li></ul>
<div class="cta"><p><strong>Want both packs, plus a fresh start for the kids?</strong> The New Year Family Party and Fresh Start bundle has the two party packs, the Kids Goal Planner, the Bedtime Routine Checklist and a free 2027 calendar. $29, available until January 31, 2027.</p><a class="btn" href="https://www.creativecoloringpages.online/bundle/new-year-family-party-and-fresh-start-bundle">See the bundle</a></div>
<h2 id="fresh">End with a fresh start</h2>
<p>Just before the countdown, give everyone a pen and one small wish for the year. Keep it to a single sentence each and read them out. Kids remember a wish they said aloud.</p>
<p>If you want to turn wishes into habits, our <a href="https://www.creativecoloringpages.online/blog/new-years-resolutions-for-kids-2027-45-ideas-by-age">45 resolution ideas for kids</a> are sorted by age. The <a href="https://www.creativecoloringpages.online/product/kids-goal-planner-printable-22-pages-ages-5-10-letter-a4">Kids Goal Planner</a> gives each child a chart to track one goal, and the <a href="https://www.creativecoloringpages.online/product/free-january-2027-calendar-printable-new-year-goals-planner">free January 2027 calendar</a> with a goals planner is ready to print tonight.</p>
<h2 id="faq">Frequently asked questions</h2>
<h3>What time should kids' New Year's Eve countdown start?</h3>
<p>Choose the time your kids can really stay awake for. Noon suits toddlers and preschoolers, early evening suits ages 5 to 9, and midnight is for older children and teens.</p>
<h3>How long should a kids’ New Year’s Eve party last?</h3>
<p>Plan about three to four hours with a clear start, a countdown and an end. Short parties finish happy; long ones end in tears.</p>
<h3>Can I print the party printables on A4 paper?</h3>
<p>Yes. The New Year's Eve Party Printables Bundle and the Party Decorations kit are both made in US Letter and A4.</p>
</article>$ccp$)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO blog_posts (id, title, slug, meta_title, description, cover_emoji, tags, read_time, sections, faqs, related_category_name, related_category_slug, is_published, published_at, html_content)
VALUES ('cfa9447e-d54e-44cc-941a-3164af4e7e35', $ccp$Free 2027 Printable Calendars: 4 Yearly Designs and 12 Monthly Planners$ccp$, 'free-2027-printable-calendars-4-yearly-designs-and-12-monthly-planners', $ccp$Free 2027 Printable Calendars: Yearly and Monthly$ccp$, $ccp$Free printable 2027 calendars: four whole-year designs and twelve monthly planners with goals, party planners and Halloween pages. Print at home.$ccp$, '📅', ARRAY[$ccp$free 2027 calendar$ccp$, $ccp$2027 printable calendar$ccp$, $ccp$free printable calendar 2027$ccp$, $ccp$monthly planner 2027$ccp$, $ccp$yearly calendar 2027 printable$ccp$, $ccp$2027 calendar letter a4$ccp$, $ccp$family calendar 2027$ccp$]::text[], '4 min read', '[]'::jsonb, $ccp$[{"q":"Are the 2027 calendars really free?","a":"Yes. All four yearly calendars and all twelve monthly planners are free to download and print, with no sign-up."},{"q":"Do the yearly calendars come in A4?","a":"Yes. The four yearly designs include A4 editions as well as US Letter, and several offer Sunday or Monday starts."},{"q":"Which calendar uses the least ink?","a":"The Clean Classic and Black & Red designs are made to be ink-friendly, and the January planner has a low-ink version."}]$ccp$::jsonb, $ccp$Monthly Calendars$ccp$, 'monthly-calendars', true, '2026-12-28T09:00:00Z', $ccp$<style>
.ccp-post{max-width:760px;margin:0 auto;padding:8px 20px 40px;font:17px/1.7 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#374151}
.ccp-post h2,.ccp-post h3{color:#1f2937;line-height:1.25;font-weight:800;text-wrap:balance}
.ccp-post h2{font-size:clamp(24px,4.4vw,30px);margin:46px 0 12px;scroll-margin-top:100px}.ccp-post h3{font-size:20px;margin:28px 0 8px}
.ccp-post a{color:#7e22ce}.ccp-post ul,.ccp-post ol{padding-left:26px}.ccp-post ul{list-style:disc}.ccp-post ol{list-style:decimal}.ccp-post li{margin:6px 0}.ccp-post p{margin:14px 0}
.ccp-post .quick-answer{background:#faf5ff;border:2px solid #e9d5ff;padding:18px 20px;border-radius:18px;font-size:18px}
.ccp-post .toc{background:#fff;border:2px solid #fbcfe8;border-radius:18px;padding:16px 20px}
.ccp-post .scroll{overflow-x:auto}.ccp-post table{width:100%;border-collapse:collapse;font-size:16px;background:#fff}
.ccp-post th{background:#7e22ce;color:#fff;text-align:left}.ccp-post th,.ccp-post td{padding:10px 12px;vertical-align:top}.ccp-post td{border-bottom:1px solid #e9d5ff}
.ccp-post .ladder{display:flex;flex-direction:column-reverse;list-style-position:inside;padding:0}.ccp-post .ladder li{margin:4px 0;padding:11px 16px;border-radius:12px;color:#1f2937}
.ccp-post .ladder li:nth-child(1){background:#dcfce7}.ccp-post .ladder li:nth-child(2){background:#dbeafe}.ccp-post .ladder li:nth-child(3){background:#fef3c7}.ccp-post .ladder li:nth-child(4){background:#ffedd5}.ccp-post .ladder li:nth-child(5){background:#fce7f3}
.ccp-post .cta{background:linear-gradient(135deg,#9333ea,#db2777);color:#fff;border-radius:22px;padding:22px 24px;margin:36px 0}.ccp-post .cta p{margin:0 0 16px;color:#fff}
.ccp-post .btn{display:inline-block;background:#fff;color:#7e22ce;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px}
.ccp-post a:focus-visible{outline:3px solid #facc15;outline-offset:2px}
</style>
<article class="ccp-post">
<div class="quick-answer"><strong>Quick answer:</strong> We have four free whole-year 2027 calendars (Black &amp; Red, Clean Classic, Pastel and Seasonal) and twelve free monthly planners, one for each month, each with its own extras. Everything is a PDF you print at home. The yearly calendars come in US Letter and A4.</div>
<p>A paper calendar by the door is still the easiest way to keep a family on the same page. Pick one yearly design, then add the monthly planners when a month needs extra room, such as a birthday party in July or the school run in August.</p>
<nav class="toc"><strong>On this page</strong><ol><li><a href="#yearly">The four yearly calendars</a></li><li><a href="#monthly">The twelve monthly planners</a></li><li><a href="#tips">Printing tips</a></li><li><a href="#faq">FAQ</a></li></ol></nav>
<h2 id="yearly">The four yearly calendars</h2>
<div class="scroll"><table><thead><tr><th>Design</th><th>What you get</th><th>Editions</th></tr></thead><tbody>
<tr><td><a href="https://www.creativecoloringpages.online/product/free-black-red-2027-calendar-printable-12-months-letter-a4">Black &amp; Red</a></td><td>17 landscape pages: 12 monthly pages with notes lines and mini calendars, year at a glance, bonus January 2028, birthdays page</td><td>US Letter (US holidays or blank), A4 blank, Sunday or Monday start</td></tr>
<tr><td><a href="https://www.creativecoloringpages.online/product/free-clean-classic-2027-calendar-printable-12-months-letter-a4">Clean Classic</a></td><td>The same 17-page layout in a light, ink-friendly design</td><td>US Letter (US holidays or blank), A4 blank, Sunday or Monday start</td></tr>
<tr><td><a href="https://www.creativecoloringpages.online/product/pastel-2027-calendar-printable-free-yearly-calendar-us-letter-a4">Pastel</a></td><td>16 pastel pages: year at a glance, 12 months, January 2028, birthdays and dates page, color-coded weekdays</td><td>US Letter with US holidays or blank, A4, Sunday or Monday start</td></tr>
<tr><td><a href="https://www.creativecoloringpages.online/product/seasonal-2027-calendar-printable-free-holiday-themes-letter-a4">Seasonal</a></td><td>17 landscape pages: cover, 12 holiday-themed months with photo backgrounds, year at a glance, bonus January 2028, birthdays page</td><td>US Letter Sunday start, A4 Sunday start (US holidays), A4 Monday start</td></tr>
</tbody></table></div>
<h2 id="monthly">The twelve monthly planners</h2>
<p>Each monthly planner has a calendar page plus something useful for that month:</p>
<ul>
<li><strong>January:</strong> <a href="https://www.creativecoloringpages.online/product/free-january-2027-calendar-printable-new-year-goals-planner">a New Year goals planner</a>, wishes page and a low-ink version</li>
<li><strong>February:</strong> <a href="https://www.creativecoloringpages.online/product/free-february-2027-calendar-printable-valentine-s-day-planner">Valentine’s Day extras</a></li>
<li><strong>March:</strong> <a href="https://www.creativecoloringpages.online/product/free-march-2027-calendar-printable-st-patrick-s-day-easter">St. Patrick’s Day and Easter planners</a></li>
<li><strong>April:</strong> <a href="https://www.creativecoloringpages.online/product/free-april-2027-calendar-printable-april-fools-prank-planner">an April Fools’ prank planner</a> with a prank log and an Earth Day kids page</li>
<li><strong>May:</strong> <a href="https://www.creativecoloringpages.online/product/free-may-2027-calendar-printable-mother-s-day-planner-keepsake">Mother’s Day extras</a></li>
<li><strong>June:</strong> <a href="https://www.creativecoloringpages.online/product/free-june-2027-calendar-printable-father-s-day-planner-keepsake">Father’s Day extras</a></li>
<li><strong>July:</strong> <a href="https://www.creativecoloringpages.online/product/free-july-2027-calendar-printable-4th-of-july-party-planner">a 4th of July party planner</a></li>
<li><strong>August:</strong> <a href="https://www.creativecoloringpages.online/product/free-august-2027-calendar-printable-back-to-school-checklist">a back-to-school checklist</a></li>
<li><strong>September:</strong> <a href="https://www.creativecoloringpages.online/product/free-september-2027-calendar-printable-school-week-fall-list">a school-week and fall list</a></li>
<li><strong>October:</strong> <a href="https://www.creativecoloringpages.online/product/free-october-2027-calendar-printable-halloween-planner-bingo">a spooky Halloween page</a> with large blank date boxes</li>
<li><strong>November:</strong> <a href="https://www.creativecoloringpages.online/product/free-november-2027-calendar-printable-thanksgiving-planner-leaves">a Thanksgiving planner</a></li>
<li><strong>December:</strong> <a href="https://www.creativecoloringpages.online/product/free-december-2027-calendar-printable-christmas-countdown-planner">a Christmas countdown planner</a></li>
</ul>
<h2 id="tips">Printing tips</h2>
<ul><li>Print at 100% (“actual size”) so the pages are not shrunk, and choose landscape for the yearly designs.</li><li>Pick the edition that matches your paper: US Letter or A4, Sunday or Monday start, US holidays or blank.</li><li>For a wall calendar, print the twelve months single-sided and punch the top. For a desk, print double-sided and fold.</li></ul>
<div class="cta"><p><strong>Want planners to go with your calendar?</strong> The 2027 Family Fresh Start bundle has a 60-page Goal Planner, a Meal Planner Binder, the Kids Goal Planner, a Bedtime Routine Checklist, the New Year’s Eve party printables and a free 2027 calendar. $49, available until January 31, 2027.</p><a class="btn" href="https://www.creativecoloringpages.online/bundle/2027-family-fresh-start-bundle">See the bundle</a></div>
<h2 id="faq">Frequently asked questions</h2>
<h3>Are the 2027 calendars really free?</h3>
<p>Yes. All four yearly calendars and all twelve monthly planners are free to download and print, with no sign-up.</p>
<h3>Do the yearly calendars come in A4?</h3>
<p>Yes. The four yearly designs include A4 editions as well as US Letter, and several offer Sunday or Monday starts.</p>
<h3>Which calendar uses the least ink?</h3>
<p>The Clean Classic and Black & Red designs are made to be ink-friendly, and the January planner has a low-ink version.</p>
</article>$ccp$)
ON CONFLICT (slug) DO NOTHING;

COMMIT;

-- Check: should return 2
SELECT count(*) AS new_posts FROM blog_posts WHERE slug IN ('new-years-eve-at-home-with-kids-simple-party-plan-and-printables', 'free-2027-printable-calendars-4-yearly-designs-and-12-monthly-planners');
