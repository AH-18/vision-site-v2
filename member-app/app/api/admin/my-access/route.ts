import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { isSuperAdmin: false, isStaff: false, adminRoles: [] },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isSuperAdmin: true, isStaff: true, adminRoles: true },
    });

    return NextResponse.json({
      isSuperAdmin: user?.isSuperAdmin || false,
      isStaff: user?.isStaff || false,
      adminRoles: user?.adminRoles || [],
    });
  } catch (error) {
    console.error("Error checking admin access:", error);
    return NextResponse.json(
      { isSuperAdmin: false, isStaff: false, adminRoles: [] },
      { status: 500 }
    );
  }
}
