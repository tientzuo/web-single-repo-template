import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '../auth-service';

/**
 * Extract and verify JWT token from request
 * Returns userId if valid, null otherwise
 */
export async function getUserIdFromRequest(request: NextRequest): Promise<string | null> {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7);
  
  try {
    const decoded = AuthService.verifySessionToken(token);
    return decoded.id;
  } catch (error) {
    return null;
  }
}

/**
 * Middleware helper to require authentication
 * Use in API route handlers
 */
export async function requireAuth(request: NextRequest): Promise<{ userId: string } | NextResponse> {
  const userId = await getUserIdFromRequest(request);
  
  if (!userId) {
    return NextResponse.json(
      { error: 'Authentication required', message: 'Invalid or expired token' },
      { status: 401 }
    );
  }

  return { userId };
}

/**
 * Middleware helper to require admin access
 * Use in API route handlers after requireAuth
 */
export async function requireAdmin(
  request: NextRequest,
  userId: string
): Promise<{ userId: string } | NextResponse> {
  const isAdmin = await AuthService.getAdminStatus(userId);
  
  if (!isAdmin) {
    return NextResponse.json(
      { error: 'Admin access required', message: 'This operation requires administrator privileges' },
      { status: 403 }
    );
  }

  return { userId };
}

