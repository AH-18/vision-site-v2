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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await requireSubmissionsAdmin();
    if (error) return error;

    const { id } = await params;
    const { status, rejectionReason } = await request.json();

    if (!["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "Status must be 'approved' or 'rejected'" },
        { status: 400 }
      );
    }

    const submission = await prisma.userPost.findUnique({ where: { id } });
    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    const updated = await prisma.userPost.update({
      where: { id },
      data: {
        status,
        rejectionReason: status === "rejected" ? rejectionReason || null : null,
      },
    });

    // Only bump the user's post count the first time a submission is approved
    if (status === "approved" && submission.status !== "approved") {
      await prisma.user.update({
        where: { id: submission.userId },
        data: { postsMade: { increment: 1 } },
      });
    }

    // Reverse the count if a previously approved submission gets rejected
    if (status === "rejected" && submission.status === "approved") {
      await prisma.user.update({
        where: { id: submission.userId },
        data: { postsMade: { decrement: 1 } },
      });
    }

    return NextResponse.json({ submission: updated });
  } catch (err) {
    console.error("Error updating submission:", err);
    return NextResponse.json({ error: "Failed to update submission" }, { status: 500 });
  }
}
