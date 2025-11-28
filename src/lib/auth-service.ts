import jwt, { SignOptions } from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "@/lib/prisma";

// Google OAuth client
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * Auth service handles all authentication logic
 * Centralizes Google OAuth, JWT token generation, and user management
 */
export class AuthService {
  /**
   * Verify Google OAuth token and get user info
   */
  static async verifyGoogleToken(idToken: string) {
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      if (!payload) throw new Error("Invalid token payload");
      
      // Validate required fields
      if (!payload.sub) throw new Error("Token missing user ID");
      if (!payload.email) throw new Error("Token missing email");

      return {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        image: payload.picture,
      };
    } catch (error) {
      throw new Error(`Google token verification failed: ${error}`);
    }
  }

  /**
   * Find or create user from Google OAuth info
   */
  static async findOrCreateUser(googleData: {
    id: string;
    email: string;
    name?: string;
    image?: string;
  }) {
    // Find existing user
    let user = await prisma.user.findUnique({
      where: { email: googleData.email },
    });

    let isNewUser = false;

    // Create new user if doesn't exist
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: googleData.email,
          name: googleData.name || null,
          image: googleData.image || null,
          accounts: {
            create: {
              type: "oauth",
              provider: "google",
              providerAccountId: googleData.id,
              access_token: null,
            },
          },
        },
      });
      isNewUser = true;
    } else {
      // Update or create account record
      await prisma.account.upsert({
        where: {
          provider_providerAccountId: {
            provider: "google",
            providerAccountId: googleData.id,
          },
        },
        update: {
          access_token: null,
        },
        create: {
          userId: user.id,
          type: "oauth",
          provider: "google",
          providerAccountId: googleData.id,
          access_token: null,
        },
      });
    }

    return { user, isNewUser };
  }

  /**
   * Generate JWT session token
   */
  static generateSessionToken(userId: string, userEmail: string) {
    const secret = process.env.NEXTAUTH_SECRET;
    if (!secret) throw new Error("NEXTAUTH_SECRET not configured");

    // Get expiration from environment variable, default to 30 days for development
    const expiresIn = process.env.JWT_EXPIRES_IN || "30d";

    const token = jwt.sign(
      {
        id: userId,
        email: userEmail,
        iat: Math.floor(Date.now() / 1000),
      },
      secret,
      { expiresIn } as SignOptions
    );

    return token;
  }

  /**
   * Verify JWT session token
   */
  static verifySessionToken(token: string) {
    const secret = process.env.NEXTAUTH_SECRET;
    if (!secret) throw new Error("NEXTAUTH_SECRET not configured");

    try {
      const decoded = jwt.verify(token, secret);
      
      // Type guard to validate decoded token structure
      if (typeof decoded !== 'object' || decoded === null) {
        throw new Error("Invalid token structure");
      }
      
      if (!('id' in decoded) || typeof decoded.id !== 'string') {
        throw new Error("Token missing or invalid user ID");
      }
      
      if (!('email' in decoded) || typeof decoded.email !== 'string') {
        throw new Error("Token missing or invalid email");
      }

      return {
        id: decoded.id,
        email: decoded.email,
      };
    } catch (error) {
      throw new Error(`Invalid session token: ${error}`);
    }
  }

  /**
   * Get user session info by token
   */
  static async getSessionUser(token: string) {
    const decoded = this.verifySessionToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        admin: true,
      },
    });

    if (!user) throw new Error("User not found");

    return user;
  }

  /**
   * Get admin status for a user
   */
  static async getAdminStatus(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { admin: true },
    });

    return !!user?.admin;
  }
}

