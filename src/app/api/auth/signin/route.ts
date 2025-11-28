import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthService } from '@/lib/auth-service';

const signinSchema = z.object({
  idToken: z.string().min(1, "Google ID token is required"),
});

/**
 * POST /api/auth/signin
 * Exchange Google ID token for session token
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { idToken } = signinSchema.parse(body);

    // Verify Google token
    const googleData = await AuthService.verifyGoogleToken(idToken);

    // Find or create user
    const { user, isNewUser } = await AuthService.findOrCreateUser(googleData);

    // Generate session token
    const sessionToken = AuthService.generateSessionToken(user.id, user.email);

    // Return token and user info
    const { admin, ...publicUser } = user;

    return NextResponse.json({
      token: sessionToken,
      user: {
        ...publicUser,
        isAdmin: admin ?? false,
      },
      isNewUser,
    });
  } catch (error) {
    console.error("Signin error:", error);
    return NextResponse.json(
      {
        error: "Authentication failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 401 }
    );
  }
}

