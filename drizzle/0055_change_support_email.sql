-- The pricing post stored the previous support address in its body; point it at the current one.
UPDATE "blog_posts"
SET "content" = replace("content", 'support@pansophy.com', 'support@vibhavgpt.com')
WHERE "slug" = 'what-vibhavgpt-offers-and-how-pricing-works'
  AND "content" LIKE '%support@pansophy.com%';
