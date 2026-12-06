import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

async function requireSuperAdmin() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const requester = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!requester?.isSuperAdmin) {
    return {
      error: NextResponse.json(
        { error: "Only super admins can manage admin users" },
        { status: 403 }
      ),
    };
  }

  return { requester };
}

// Update an admin's roles
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await requireSuperAdmin();
    if (error) return error;

    const { id } = await params;
    const { roles } = await request.json();

    if (!Array.isArray(roles) || roles.length === 0) {
      return NextResponse.json(
        { error: "At least one role must be selected" },
        { status: 400 }
      );
    }

    const validRoles = ["SUBMISSIONS", "VIDEOS"];
    if (!roles.every((role) => validRoles.includes(role))) {
      return NextResponse.json({ error: "Invalid role selected" }, { status: 400 });
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { adminRoles: roles, isStaff: true },
      select: {
        id: true,
        username: true,
        email: true,
        isStaff: true,
        isSuperAdmin: true,
        adminRoles: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ admin: updated });
  } catch (err) {
    console.error("Error updating admin:", err);
    return NextResponse.json({ error: "Failed to update admin" }, { status: 500 });
  }
}

// Remove admin privileges / delete the admin user
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error, requester } = await requireSuperAdmin();
    if (error) return error;

    const { id } = await params;

    if (id === requester!.id) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    if (target.isSuperAdmin) {
      return NextResponse.json(
        { error: "Cannot delete another super admin" },
        { status: 403 }
      );
    }

    await prisma.user.delete({ where: { id } });

    return NextResponse.json({ message: "Admin deleted successfully" });
  } catch (err) {
    console.error("Error deleting admin:", err);
    return NextResponse.json({ error: "Failed to delete admin" }, { status: 500 });
  }
}
