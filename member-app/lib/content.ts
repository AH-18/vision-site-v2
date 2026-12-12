// Server-only data access for WSM content: sequences, templates and brand
// profiles. Import from server components and API routes, never from a
// "use client" file (it pulls in Prisma).

import type { Template as TemplateRow } from "@prisma/client";
import { prisma } from "./prisma";
import type { Sequence } from "./sequences";
import type { Template, TemplateFormat, TemplatePillar } from "./templates";
import {
  BRAND_QUESTION_IDS,
  type BrandProfileAnswers,
  type BrandQuestionId,
} from "./brandProfile";

// --- Templates ---------------------------------------------------------------

function formatTemplateDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export function toTemplate(row: TemplateRow): Template {
  return {
    id: row.id,
    trendNumber: row.trendNumber,
    title: row.title,
    date: formatTemplateDate(row.date),
    format: row.format as TemplateFormat,
    pillar: row.pillar as TemplatePillar,
    description: row.description ?? "",
    compositionGuide: row.compositionGuide ?? "",
    suggestedAudio: row.suggestedAudio,
    textOnScreen: row.textOnScreen ?? "",
    nicheExamples: row.nicheExamples,
    captionVariants: row.captionVariants,
    trending: row.isTrending,
  };
}

/** All templates, newest drop first. */
export async function getTemplates(): Promise<Template[]> {
  const rows = await prisma.template.findMany({
    orderBy: [{ date: "desc" }, { trendNumber: "desc" }],
  });
  return rows.map(toTemplate);
}

export async function getTemplateById(id: string): Promise<Template | null> {
  const row = await prisma.template.findUnique({ where: { id } });
  return row ? toTemplate(row) : null;
}

/** Templates flagged for Home's "This Week's Viral Videos" rail. */
export async function getTrendingTemplates(limit = 6): Promise<Template[]> {
  const rows = await prisma.template.findMany({
    where: { isTrending: true },
    orderBy: [{ date: "desc" }, { trendNumber: "desc" }],
    take: limit,
  });
  return rows.map(toTemplate);
}

// --- Sequences ---------------------------------------------------------------

function toSequence(row: {
  id: string;
  title: string;
  goal: string | null;
  description: string | null;
}): Sequence {
  return {
    id: row.id,
    title: row.title,
    goal: row.goal ?? "",
    description: row.description ?? "",
  };
}

export async function getSequences(): Promise<Sequence[]> {
  const rows = await prisma.sequence.findMany({ orderBy: [{ position: "asc" }, { title: "asc" }] });
  return rows.map(toSequence);
}

export async function getSequenceById(id: string): Promise<Sequence | null> {
  const row = await prisma.sequence.findUnique({ where: { id } });
  return row ? toSequence(row) : null;
}

/** The templates in a sequence, in the order the member should post them. */
export async function getTemplatesForSequence(sequenceId: string): Promise<Template[]> {
  const links = await prisma.sequenceTemplate.findMany({
    where: { sequenceId },
    orderBy: { position: "asc" },
    include: { template: true },
  });
  return links.map((l) => toTemplate(l.template));
}

// --- Brand profiles ------------------------------------------------------------

export async function getBrandProfile(userId: string): Promise<BrandProfileAnswers> {
  const row = await prisma.brandProfile.findUnique({ where: { userId } });
  if (!row) return {};
  const answers: BrandProfileAnswers = {};
  for (const id of BRAND_QUESTION_IDS) {
    const value = row[id];
    if (value) answers[id] = value;
  }
  return answers;
}

/** Keeps only known question ids with string values, trimmed to a sane length. */
export function sanitizeBrandAnswers(input: unknown): Record<BrandQuestionId, string | null> {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const clean = {} as Record<BrandQuestionId, string | null>;
  for (const id of BRAND_QUESTION_IDS) {
    const value = source[id];
    clean[id] = typeof value === "string" && value.trim() ? value.slice(0, 5000) : null;
  }
  return clean;
}

export async function saveBrandProfile(userId: string, input: unknown): Promise<BrandProfileAnswers> {
  const data = sanitizeBrandAnswers(input);
  await prisma.brandProfile.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
  return getBrandProfile(userId);
}
