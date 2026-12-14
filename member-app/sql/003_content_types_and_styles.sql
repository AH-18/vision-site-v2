-- 003: Library types become Carousel / Video / B-Roll, and the style
-- (stored in Template.pillar) becomes one of the 12 account styles.
--
-- Run once after 002, for example:
--   psql "$DATABASE_URL" -f member-app/sql/003_content_types_and_styles.sql
-- Safe to re-run. Only rewrites old values; no rows are deleted.

-- Types: every non-carousel, non-B-roll format is now a "Video".
UPDATE "Template"
SET format = 'Video', "updatedAt" = CURRENT_TIMESTAMP
WHERE format IN ('Talking', 'Voiceover', 'Green Screen', 'Vlog', 'No Face', 'Heavy Edit');

-- Styles: closest account style for each old content pillar.
-- Review these in the admin screen afterwards if a template fits another style better.
UPDATE "Template" SET pillar = 'Educator',    "updatedAt" = CURRENT_TIMESTAMP WHERE pillar = 'Educational';
UPDATE "Template" SET pillar = 'Storyteller', "updatedAt" = CURRENT_TIMESTAMP WHERE pillar = 'Storytelling';
UPDATE "Template" SET pillar = 'Entertainer', "updatedAt" = CURRENT_TIMESTAMP WHERE pillar = 'Entertaining';
UPDATE "Template" SET pillar = 'Vlogger',     "updatedAt" = CURRENT_TIMESTAMP WHERE pillar = 'Nurturing';
