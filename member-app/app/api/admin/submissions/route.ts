import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

async function requireSubmissionsAdmin() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const requester = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  const hasAccess =
    requester?.isSuperAdmin || requester?.adminRoles.includes("SUBMISSIONS");

  if (!hasAccess) {
    return {
      error: NextResponse.json(
        { error: "You don't have permission to review submissions" },
        { status: 403 }
      ),
    };
  }

  return { requester };
}

export async function GET(request: Request) {
  try {
    const { error } = await requireSubmissionsAdmin();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const submissions = await prisma.userPost.findMany({
      where: status ? { status } : undefined,
      include: {
        user: {
          select: { id: true, username: true, email: true },
        },
      },
      orderBy: { postedAt: "desc" },
    });

    return NextResponse.json({ submissions });
  } catch (err) {
    console.error("Error fetching submissions:", err);
    return NextResponse.json({ error: "Failed to fetch submissions" }, { status: 500 });
  }
}
