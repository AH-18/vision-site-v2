import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { link, templateId } = await request.json();

    if (!link || typeof link !== "string") {
      return NextResponse.json({ error: "Post link is required" }, { status: 400 });
    }

    let platform = "instagram";
    if (link.includes("tiktok.com")) platform = "tiktok";
    else if (link.includes("youtube.com") || link.includes("youtu.be")) platform = "youtube";
    else if (link.includes("instagram.com")) platform = "instagram";

    const post = await prisma.userPost.create({
      data: {
        userId: session.user.id,
        postedAt: new Date(),
        platform,
        externalPostId: link,
        status: "pending",
      },
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error("Error submitting post:", error);
    return NextResponse.json({ error: "Failed to submit post" }, { status: 500 });
  }
}
