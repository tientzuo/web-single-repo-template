import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin } from '@/lib/middleware/auth';

const updateUserSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
  admin: z.boolean().optional(),
});

/**
 * PUT /api/admin/users/[userId]
 * Update a user (admin only)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const authResult = await requireAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  const adminResult = await requireAdmin(request, authResult.userId);
  if (adminResult instanceof NextResponse) return adminResult;

  try {
    const { userId } = await params;
    const body = await request.json();
    const data = updateUserSchema.parse(body);

    // Prevent self-admin removal
    if (data.admin === false && userId === authResult.userId) {
      return NextResponse.json(
        {
          error: "Cannot remove your own admin status",
          message: "You cannot remove administrator privileges from yourself",
        },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.admin !== undefined && { admin: data.admin }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        admin: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      data: {
        ...updated,
        isAdmin: updated.admin,
      },
    });
  } catch (error) {
    console.error("[ADMIN-USERS] Failed to update user:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Invalid request data",
          details: error.errors,
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error: "Failed to update user",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/users/[userId]
 * Delete a user (admin only)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const authResult = await requireAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  const adminResult = await requireAdmin(request, authResult.userId);
  if (adminResult instanceof NextResponse) return adminResult;

  try {
    const { userId } = await params;
    const currentUserId = authResult.userId;

    // Prevent self-deletion
    if (userId === currentUserId) {
      return NextResponse.json(
        {
          error: "Cannot delete yourself",
          message: "You cannot delete your own account",
        },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });

    if (!user) {
      return NextResponse.json(
        {
          error: "User not found",
          message: "The user does not exist",
        },
        { status: 404 }
      );
    }

    // Delete the user (cascades to accounts and sessions)
    await prisma.user.delete({
      where: { id: userId },
    });

    return NextResponse.json({
      success: true,
      message: `User ${user.email} deleted successfully`,
    });
  } catch (error) {
    console.error("[ADMIN-USERS] Failed to delete user:", error);
    return NextResponse.json(
      {
        error: "Failed to delete user",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

