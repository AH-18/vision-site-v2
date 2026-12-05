import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const users = await prisma.user.findMany();
    return Response.json({
      success: true,
      message: "✓ Database connected!",
      userCount: users.length,
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: "✗ Database connection failed",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
