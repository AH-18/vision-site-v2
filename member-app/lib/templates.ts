// Single source of truth for content templates (the "videos" in Library).
// Structure mirrors the template-detail breakdown from the DFY Reels
// competitor analysis (claude/competitor-analysis-dfy-reels.md): Description,
// Composition Guide, suggested audios, Text-on-screen with [placeholders],
// Niche Examples, and Caption Outline variants.

export type TemplateFormat =
  | "B-Roll"
  | "Talking"
  | "Carousel"
  | "Voiceover"
  | "Green Screen"
  | "Vlog"
  | "No Face"
  | "Heavy Edit";
export type TemplatePillar = "Educational" | "Nurturing" | "Storytelling" | "Entertaining";

export interface Template {
  id: string;
  trendNumber: number;
  title: string;
  date: string;
  format: TemplateFormat;
  pillar: TemplatePillar;
  description: string;
  compositionGuide: string;
  suggestedAudio: string[];
  textOnScreen: string;
  nicheExamples: string[];
  captionVariants: string[];
  /** Surfaced in Home's "This Week's Viral Videos" rail. */
  trending?: boolean;
}

// Templates live in the "Template" table now (seeded by
// sql/002_content_in_db.sql). Read them on the server with lib/content.ts.
