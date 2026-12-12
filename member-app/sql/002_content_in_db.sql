-- 002: Move sequences, templates and brand profiles into the database.
--
-- Run once against the WSM database after init.sql, for example:
--   psql "$DATABASE_URL" -f member-app/sql/002_content_in_db.sql
-- Safe to re-run: every statement is idempotent.

-- Sequences get an explicit display order.
ALTER TABLE "Sequence" ADD COLUMN IF NOT EXISTS position INTEGER NOT NULL DEFAULT 0;

-- Template ids from the review queue are "<slug>-<scraped video id>", which can
-- run past 50 characters.
ALTER TABLE "Template" ALTER COLUMN id TYPE TEXT;

-- Ordered list of templates (videos) inside each sequence.
CREATE TABLE IF NOT EXISTS "SequenceTemplate" (
  "sequenceId" VARCHAR(50) NOT NULL REFERENCES "Sequence"(id) ON DELETE CASCADE,
  "templateId" TEXT NOT NULL REFERENCES "Template"(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY ("sequenceId", "templateId")
);
CREATE INDEX IF NOT EXISTS "SequenceTemplate_templateId_idx" ON "SequenceTemplate"("templateId");

-- Seed data: the content that used to be hardcoded in lib/sequences.ts and
-- lib/templates.ts. ON CONFLICT DO NOTHING keeps any edits made since.
-- Sequences
INSERT INTO "Sequence" (id, title, goal, description, position) VALUES ('first-8-posts', 'Your First 9 Videos', 'Get started', 'A curated starter set to post your first week without overthinking it.', 0) ON CONFLICT (id) DO NOTHING;
INSERT INTO "Sequence" (id, title, goal, description, position) VALUES ('top-of-funnel', 'Top of Funnel', 'Reach new people', 'Hook-driven content built to get discovered by people who don''t know you yet.', 1) ON CONFLICT (id) DO NOTHING;
INSERT INTO "Sequence" (id, title, goal, description, position) VALUES ('middle-of-funnel', 'Middle of Funnel', 'Build trust', 'Nurture content that turns new followers into people who trust you.', 2) ON CONFLICT (id) DO NOTHING;
INSERT INTO "Sequence" (id, title, goal, description, position) VALUES ('bottom-of-funnel', 'Bottom of Funnel', 'Generate sales', 'Sales-focused content for followers who are ready to buy.', 3) ON CONFLICT (id) DO NOTHING;
INSERT INTO "Sequence" (id, title, goal, description, position) VALUES ('trial-reels', 'Trial Reels', 'Attract your ideal follower', 'Low-lift reels to test what resonates with your ideal audience.', 4) ON CONFLICT (id) DO NOTHING;

-- Templates
INSERT INTO "Template" (id, "trendNumber", title, date, format, pillar, description, "compositionGuide", "textOnScreen", "suggestedAudio", "nicheExamples", "captionVariants", "isTrending", "updatedAt") VALUES ('trend-30', 30, 'Trend #30', '2026-09-30', 'B-Roll', 'Nurturing', 'A slow-paced, aesthetic B-roll trend that pairs calm visuals with a relatable voiceover hook — works well for building trust with followers who already know you.', '3-5 short clips (2-3 sec each) of you in your natural work environment. Keep the pacing slow and intentional — no fast cuts. End on a close-up reaction shot.', 'pov: you''re a [describe your ideal follower] who wants to [achieve result] without [disliked thing]', ARRAY['Trending audio — "Soft Piano Loop" (instagram.com/reel/placeholder1)', 'Trending audio — "Calm Vlog Type Beat" (instagram.com/reel/placeholder2)', 'Trending audio — "Lo-fi Morning" (instagram.com/reel/placeholder3)']::TEXT[], ARRAY['https://www.instagram.com/reels/DdSfBtSzIMo/', 'instagram.com/reel/niche-example-2', 'instagram.com/reel/niche-example-3']::TEXT[], ARRAY['This is for the [ideal follower] who''s tired of [pain point]. Save this for later 📌', 'If you''ve ever felt [pain point], this one''s for you.', 'Not financial advice, just [your niche] advice 😉']::TEXT[], TRUE, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING;
INSERT INTO "Template" (id, "trendNumber", title, date, format, pillar, description, "compositionGuide", "textOnScreen", "suggestedAudio", "nicheExamples", "captionVariants", "isTrending", "updatedAt") VALUES ('trend-29', 29, 'Trend #29', '2026-09-29', 'Talking', 'Educational', 'A direct-to-camera breakdown trend — fast, punchy, and built to stop the scroll with a strong opening line before delivering value.', 'One continuous talking-head clip, 30-45 sec. Open with the hook line on screen within the first second. Use jump cuts every 3-4 sentences to keep pacing tight.', '3 things nobody tells you about [your topic]', ARRAY['Original audio (your voice) — recommended', 'Trending audio — "Talking Head Beat" (instagram.com/reel/placeholder4)']::TEXT[], ARRAY['instagram.com/reel/niche-example-4', 'instagram.com/reel/niche-example-5']::TEXT[], ARRAY['Number 2 is the one everyone gets wrong.', 'Save this before you make this mistake.', 'Which one surprised you most? 👇']::TEXT[], TRUE, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING;
INSERT INTO "Template" (id, "trendNumber", title, date, format, pillar, description, "compositionGuide", "textOnScreen", "suggestedAudio", "nicheExamples", "captionVariants", "isTrending", "updatedAt") VALUES ('trend-28', 28, 'Trend #28', '2026-09-28', 'Carousel', 'Storytelling', 'A swipe-through carousel trend for walking followers through a before/after story — strong for building connection and credibility.', '5-7 slides. Slide 1 = hook/before state. Middle slides = the turning point. Final slide = after state + soft CTA.', 'Before: [describe the struggle]. After: [describe the transformation].', ARRAY['N/A — carousel post, caption-driven']::TEXT[], ARRAY['instagram.com/p/niche-example-6', 'instagram.com/p/niche-example-7']::TEXT[], ARRAY['I never thought I''d get here. Swipe to see what changed →', 'This took me [timeframe] to figure out. Hope it saves you time.', 'Tag someone who needs to see this.']::TEXT[], FALSE, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING;
INSERT INTO "Template" (id, "trendNumber", title, date, format, pillar, description, "compositionGuide", "textOnScreen", "suggestedAudio", "nicheExamples", "captionVariants", "isTrending", "updatedAt") VALUES ('trend-27', 27, 'Trend #27', '2026-09-27', 'B-Roll', 'Entertaining', 'A quick-cut, high-energy trend built for reach — leans on a trending sound and relatable humor rather than direct teaching.', '4-6 quick clips synced to the beat drops of the trending audio. Keep it light and funny — this is a top-of-funnel discovery post, not a sales post.', 'me explaining [your niche] to anyone who''ll listen', ARRAY['Trending audio — "Upbeat Viral Sound" (instagram.com/reel/placeholder5)']::TEXT[], ARRAY['instagram.com/reel/niche-example-8', 'instagram.com/reel/niche-example-9', 'instagram.com/reel/niche-example-10']::TEXT[], ARRAY['No one asked but here we are 😂', 'Send this to your [ideal follower] friend', 'This is way too accurate']::TEXT[], FALSE, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING;

-- Starter links between sequences and templates, by content pillar. Curate
-- these as real weekly templates come in (new ones are linked from the admin
-- review screen when they are pushed live).
INSERT INTO "SequenceTemplate" ("sequenceId", "templateId", position) VALUES
  ('first-8-posts',    'trend-29', 0),
  ('first-8-posts',    'trend-30', 1),
  ('first-8-posts',    'trend-28', 2),
  ('first-8-posts',    'trend-27', 3),
  ('top-of-funnel',    'trend-29', 0),
  ('top-of-funnel',    'trend-27', 1),
  ('middle-of-funnel', 'trend-30', 0),
  ('middle-of-funnel', 'trend-28', 1),
  ('bottom-of-funnel', 'trend-28', 0),
  ('bottom-of-funnel', 'trend-29', 1),
  ('trial-reels',      'trend-27', 0),
  ('trial-reels',      'trend-30', 1)
ON CONFLICT DO NOTHING;
