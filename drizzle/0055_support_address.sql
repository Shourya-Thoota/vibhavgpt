-- The support address moved to support@vibhavgpt.com (2026-12-18). 0010 stored the pricing post's refund text with the old address;
-- applied migrations are never edited, so the stored text is updated here. Only that one post's content changes. A database without
-- the blog table (a partial schema in a test) has nothing to update.
DO $$
BEGIN
  IF to_regclass('public.blog_posts') IS NOT NULL THEN
    UPDATE "blog_posts"
    SET "content" = replace("content", 'support@pansophy.com', 'support@vibhavgpt.com')
    WHERE "slug" = 'what-vibhavgpt-offers-and-how-pricing-works'
      AND "content" LIKE '%support@pansophy.com%';
  END IF;
END $$;
