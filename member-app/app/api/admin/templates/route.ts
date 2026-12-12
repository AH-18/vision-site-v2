import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { toTemplate } from "@/lib/content";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const FORMATS = ["B-Roll", "Talking", "Carousel", "Voiceover", "Green Screen", "Vlog", "No Face", "Heavy Edit"];
const PILLARS = ["Educational", "Nurturing", "Storytelling", "Entertaining"];

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function stringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string" && v.trim() !== "").map((v) => v.trim())
    : [];
}

async function requireVideosAdmin() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  const requester = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!(requester?.isSuperAdmin || requester?.adminRoles.includes("VIDEOS"))) {
    return {
      error: NextResponse.json(
        { error: "You don't have permission to publish videos" },
        { status: 403 }
      ),
    };
  }
  return { requester };
}

/**
 * Publishes a reviewed template to the library and appends it to the chosen
 * sequences. The trend number and id are assigned here so two reviewers
 * can't push the same number.
 */
export async function POST(req: Request) {
  const { error } = await requireVideosAdmin();
  if (error) return error;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const format = String(body.format ?? "");
  const pillar = String(body.pillar ?? "");
  const description = String(body.description ?? "").trim();
  const compositionGuide = String(body.compositionGuide ?? "").trim();
  const textOnScreen = String(body.textOnScreen ?? "").trim();
  const sourceId = slugify(String(body.sourceId ?? "manual")) || "manual";
  const date = body.date ? new Date(String(body.date)) : new Date();
  const sequenceIds = stringList(body.sequenceIds);

  if (!FORMATS.includes(format) || !PILLARS.includes(pillar)) {
    return NextResponse.json({ error: "Unknown format or pillar" }, { status: 400 });
  }
  if (!description || !compositionGuide || !textOnScreen) {
    return NextResponse.json(
      { error: "Description, composition guide and text on screen are required" },
      { status: 400 }
    );
  }

  try {
    const template = await prisma.$transaction(async (tx) => {
      const last = await tx.template.aggregate({ _max: { trendNumber: true } });
      const trendNumber = (last._max.trendNumber ?? 0) + 1;
      const title = `Trend #${trendNumber}`;

      const created = await tx.template.create({
        data: {
          id: `${slugify(title)}-${sourceId}`,
          trendNumber,
          title,
          date: isNaN(date.getTime()) ? new Date() : date,
          format,
          pillar,
          description,
          compositionGuide,
          textOnScreen,
          suggestedAudio: stringList(body.suggestedAudio),
          nicheExamples: stringList(body.nicheExamples),
          captionVariants: stringList(body.captionVariants),
          isTrending: body.trending === true,
        },
      });

      for (const sequenceId of sequenceIds) {
        const lastInSequence = await tx.sequenceTemplate.aggregate({
          where: { sequenceId },
          _max: { position: true },
        });
        await tx.sequenceTemplate.create({
          data: {
            sequenceId,
            templateId: created.id,
            position: (lastInSequence._max.position ?? -1) + 1,
          },
        });
      }

      return created;
    });

    return NextResponse.json(toTemplate(template), { status: 201 });
  } catch (err) {
    console.error("Error publishing template:", err);
    return NextResponse.json({ error: "Could not publish template" }, { status: 500 });
  }
}
