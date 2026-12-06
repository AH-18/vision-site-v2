import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const requester = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!requester?.isSuperAdmin) {
      return NextResponse.json(
        { error: "Only super admins can view admin users" },
        { status: 403 }
      );
    }

    const admins = await prisma.user.findMany({
      where: {
        OR: [{ isStaff: true }, { isSuperAdmin: true }],
      },
      select: {
        id: true,
        username: true,
        email: true,
        isStaff: true,
        isSuperAdmin: true,
        adminRoles: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ admins });
  } catch (error) {
    console.error("Error fetching admins:", error);
    return NextResponse.json({ error: "Failed to fetch admins" }, { status: 500 });
  }
}
