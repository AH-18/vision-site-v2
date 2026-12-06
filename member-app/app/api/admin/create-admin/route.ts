import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is super admin
    const superAdmin = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!superAdmin?.isSuperAdmin) {
      return NextResponse.json(
        { error: "Only super admins can create new admins" },
        { status: 403 }
      );
    }

    // Parse request body
    const { username, email, password, roles } = await request.json();

    // Validate input
    if (!username || !email || !password) {
      return NextResponse.json(
        { error: "Username, email, and password are required" },
        { status: 400 }
      );
    }

    if (!Array.isArray(roles) || roles.length === 0) {
      return NextResponse.json(
        { error: "At least one role must be selected" },
        { status: 400 }
      );
    }

    // Validate roles
    const validRoles = ["SUBMISSIONS", "VIDEOS"];
    if (!roles.every((role) => validRoles.includes(role))) {
      return NextResponse.json(
        { error: "Invalid role selected" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Username or email already exists" },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create admin user
    const newAdmin = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        isStaff: true, // Mark as staff
        adminRoles: roles as any[], // Store the roles
      },
    });

    return NextResponse.json(
      {
        message: "Admin created successfully",
        admin: {
          id: newAdmin.id,
          username: newAdmin.username,
          email: newAdmin.email,
          roles: newAdmin.adminRoles,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating admin:", error);
    return NextResponse.json(
      { error: "Failed to create admin user" },
      { status: 500 }
    );
  }
}
