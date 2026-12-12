import { auth } from "@/auth";
import { getBrandProfile, saveBrandProfile } from "@/lib/content";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/** The signed-in user's "My Identity" answers. */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getBrandProfile(session.user.id));
}

/** Replaces the signed-in user's answers. Blank answers are stored as empty. */
export async function PUT(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    return NextResponse.json(await saveBrandProfile(session.user.id, body));
  } catch (error) {
    console.error("Error saving brand profile:", error);
    return NextResponse.json({ error: "Could not save profile" }, { status: 500 });
  }
}
