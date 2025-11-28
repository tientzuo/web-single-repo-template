import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, requireAdmin } from '@/lib/middleware/auth';

/**
 * GET /api/admin/users
 * List all users (admin only)
 */
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  const adminResult = await requireAdmin(request, authResult.userId);
  if (adminResult instanceof NextResponse) return adminResult;

  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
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
      data: users.map((user) => ({
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        isAdmin: user.admin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })),
    });
  } catch (error) {
    console.error("[ADMIN-USERS] Failed to list users:", error);
    return NextResponse.json(
      {
        error: "Failed to load users",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

