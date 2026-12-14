// Single source of truth for content templates (the "videos" in Library).
// Structure mirrors the template-detail breakdown from the DFY Reels
// competitor analysis (claude/competitor-analysis-dfy-reels.md): Description,
// Composition Guide, suggested audios, Text-on-screen with [placeholders],
// Niche Examples, and Caption Outline variants.

// Content types shown in the Library "Type" filter. The value is what is
// stored in Template.format; the label is what members see.
export const TEMPLATE_FORMATS = [
  { value: "Carousel", label: "Carousels" },
  { value: "Video", label: "Videos" },
  { value: "B-Roll", label: "B-rolls" },
] as const;
export type TemplateFormat = (typeof TEMPLATE_FORMATS)[number]["value"];

// The 12 account styles from the Account styles playbook. Stored in the
// Template.pillar column and shown as the Library "Style" filter.
export const TEMPLATE_STYLES = [
  "Storyteller",
  "Live host",
  "Builder",
  "Commentator",
  "Educator",
  "Vlogger",
  "Transformation",
  "Entertainer",
  "Reviewer",
  "Maker",
  "Cinematic",
  "Faceless",
] as const;
export type TemplatePillar = (typeof TEMPLATE_STYLES)[number];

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
