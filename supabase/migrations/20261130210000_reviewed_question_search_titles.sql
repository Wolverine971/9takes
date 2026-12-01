-- supabase/migrations/20261130210000_reviewed_question_search_titles.sql
-- Short search and share titles for reviewed questions. The author’s full prompt
-- stays in question / question_formatted. The page adds the site-name suffix.
WITH reviewed (slug, headline) AS (
	VALUES
		('wh-why-no-benefits-type-6-type-benefits-society-people-does-benefit-when-6', 'What are the upsides of being an Enneagram Type 6?'),
		('if-you-could-truly-disappear-from-everything-and-everyone-you', 'If you could disappear, what would you leave behind and seek?'),
		('when-you-have-to-choose-between-going-along-with-the', 'When do you stand your ground instead of going along?'),
		('why-people-2-phones-trying-find-answer-without-assuming-bf-anything-negative-people', 'Why do some people have two phones?'),
		('advice-18-year-old-wants-go-college-doesnt-know-wants', 'Want to go to college but don’t know what to study?'),
		('parents-encourage-toddler-boys-poo-grass-garden', 'Do you let your toddler poo in the garden?'),
		('whats-something-every-day-seem-fine-nobody-knows-costing-effort', 'What do you do to seem fine that quietly wears you out?'),
		('partner-says-m-fine-goes-quiet-rest-night', 'Your partner says “I’m fine” and goes quiet. What do you do?'),
		('tips-recent-highschool-grad-wants-become-politician', 'How can a high school graduate get started in politics?'),
		('which-apology-have-you-received-that-sounded-fine-on-paper', 'What apology sounded right but didn’t help?'),
		('what-s-your-go-to-line-when-someone-asks-what', 'How do you answer “What’s wrong?” when you’re not ready?'),
		('tell-parents-knew-wouldnt-angry-upset', 'What would you tell your parents if they wouldn’t get upset?'),
		('ideal-morning-routine-not-real-one-ideal-one', 'What would your ideal morning routine look like?'),
		('something-going-change-yourself', 'What about you will never change?')
)
UPDATE public.questions AS q
SET data = coalesce(q.data, '{}'::jsonb) || jsonb_build_object('seo_title', reviewed.headline)
FROM reviewed
WHERE q.url = reviewed.slug
	AND (q.data IS NULL OR jsonb_typeof(q.data) = 'object')
	AND q.data ->> 'seo_title' IS DISTINCT FROM reviewed.headline;
