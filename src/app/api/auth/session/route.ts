import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/auth-service';
import { requireAuth } from '@/lib/middleware/auth';

/**
 * POST /api/auth/session
 * Get current session user info
 */
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request);
  
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  try {
    const { userId } = authResult;
    const authHeader = request.headers.get('authorization');
    const token = authHeader!.slice(7); // Remove "Bearer " prefix

    // Get user from token
    const user = await AuthService.getSessionUser(token);
    const { admin, ...publicUser } = user;

    return NextResponse.json({
      user: {
        ...publicUser,
        isAdmin: admin ?? false,
      },
    });
  } catch (error) {
    console.error("Session error:", error);
    return NextResponse.json(
      {
        error: "Session invalid",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 401 }
    );
  }
}

