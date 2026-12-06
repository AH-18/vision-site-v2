import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ isSuperAdmin: false }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    return NextResponse.json({
      isSuperAdmin: user?.isSuperAdmin || false,
    });
  } catch (error) {
    console.error("Error checking super admin status:", error);
    return NextResponse.json({ isSuperAdmin: false }, { status: 500 });
  }
}
