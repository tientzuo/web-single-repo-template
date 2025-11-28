# Authentication System Implementation Guide

This guide provides complete instructions for implementing a user authentication system in a Next.js project. The system includes Google OAuth authentication, admin user management, and user CRUD operations.

---

## 🔧 Prerequisites

Before proceeding with the implementation, the following prerequisites must be completed. Items are split into two categories: **User Verification** (things you need to set up) and **AI Verification** (things that will be automatically checked before implementation).

---

## 👤 User Verification

These items require manual setup and verification by you. Please check them off as you complete each step.

### 1. Google OAuth Credentials

**Setup Instructions:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Navigate to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Configure the OAuth consent screen if prompted
6. **Note on Redirect URIs**: This implementation uses the Google Sign-In JavaScript library (GSI), which handles authentication client-side and doesn't require traditional OAuth redirect URI configuration in Google Cloud Console. The Client ID is used directly in the frontend code. However, if you plan to use server-side OAuth flows in the future, you may want to configure authorized JavaScript origins:
   - For development: `http://localhost:PORT` (where PORT is your dev server port, typically 3000)
   - For production: `https://yourdomain.com`
7. Copy the Client ID and Client Secret

**User Verification Checklist:**
- ☐ You have a Google Cloud project with OAuth 2.0 credentials created
- ☐ You have both a Client ID and Client Secret
- ☐ Authorized JavaScript origins are configured (if needed for future server-side flows)
- ☐ The OAuth consent screen is configured (if required for your project)

### 2. Environment Variables

**Setup Instructions:**
Create or update the `.env.local` file in your project root directory with the following variables:

```bash
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=[Generate with: openssl rand -base64 32]

# Google OAuth (Public client ID for frontend)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=[your-google-client-id]

# Google OAuth (Server-side credentials)
GOOGLE_CLIENT_ID=[your-google-client-id]
GOOGLE_CLIENT_SECRET=[your-google-client-secret]

# Database
DATABASE_URL="file:./prisma/dev.db"

# JWT Token Expiration
# Format: number followed by unit (e.g., "30d" = 30 days, "7d" = 7 days, "24h" = 24 hours)
# Recommended: "30d" for development, "7d" or shorter for production
JWT_EXPIRES_IN=30d

# API URL (for frontend)
# Use full URL (e.g., "http://localhost:3000") for cross-origin requests
# Use empty string or relative path for same-origin requests
NEXT_PUBLIC_API_URL=http://localhost:3000

# Node Environment
NODE_ENV=development
```

**To generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

**User Verification Checklist:**
- ☐ `.env.local` file exists in your project root
- ☐ All required environment variables are set with actual values (not placeholders)
- ☐ `NEXTAUTH_SECRET` is a secure random string (32+ characters)
- ☐ `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` match your Google Cloud Console credentials
- ☐ `NEXT_PUBLIC_GOOGLE_CLIENT_ID` matches your `GOOGLE_CLIENT_ID`
- ☐ `DATABASE_URL` points to `./prisma/dev.db` (or your configured database location)
- ☐ `JWT_EXPIRES_IN` is set (defaults to "30d" if not specified)

---

## 🤖 AI Verification

These items will be automatically verified before implementation begins. They will be checked off as verification completes.

**AI Verification Checklist:**
- ☐ Next.js project is set up with App Router
- ☐ TypeScript is configured (`tsconfig.json` exists)
- ☐ `tsconfig.json` has path alias `@/*` configured to `./src/*`
- ☐ `src/lib/prisma.ts` exists and is properly configured
- ☐ `prisma/` directory exists for database schema
- ☐ `.env.local` file exists in project root
- ☐ Code references all required environment variables correctly (verification of actual values is in User Verification section)

---

## 🛠️ Pre-Implementation Setup

These actions will be automatically performed before implementation begins. No verification checkboxes are needed - these will simply be completed.

**Pre-Implementation Actions:**
- Create required directory structure:
  - `src/lib/middleware/` (for authentication middleware)
  - `src/hooks/` (for React hooks like `useAuth`)
  - `src/components/` (for React components like `AdminGuard`)
- Install missing npm packages:
  - `jsonwebtoken` and `@types/jsonwebtoken`
  - `google-auth-library`
  - `zod`
  - `tsx` (if not already installed)
- Update `package.json`:
  - Add Prisma seed script configuration (if not present)
  - Ensure all required dependencies are listed

---

**Once all prerequisites are verified (both user and AI) and pre-implementation setup is complete, confirm one final time with the user before proceeding with the implementation steps below.**

---

## 📊 Database Schema

### Prisma Schema

Create or update your `prisma/schema.prisma` file:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

// Auth.js models for authentication
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  admin         Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Auth.js relations
  accounts Account[]
  sessions Session[]

  @@map("users")
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verification_tokens")
}
```

### Initialize Database

```bash
npx prisma generate
npx prisma migrate dev --name init_auth
```

---

## 🔐 Auth Service

Create the auth service file in your standard lib directory (e.g., `src/lib/auth-service.ts`):

```typescript
import * as jwt from "jsonwebtoken";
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
      { expiresIn }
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
```

### Prisma Client Setup

Create the Prisma client file at `src/lib/prisma.ts` (this path is assumed throughout the guide):

```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

---

## 🛡️ Authentication Middleware

Create the authentication middleware file in your standard lib/middleware directory:

```typescript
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
```

---

## 🚀 API Routes

### Sign In Route

Create the sign-in API route in your standard API directory structure:

```typescript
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
```

### Session Route

Create the session API route:

```typescript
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
```

### Sign Out Route

Create the sign-out API route:

```typescript
import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/auth/signout
 * Sign out the user (mainly for client-side cleanup)
 */
export async function POST(_request: NextRequest) {
  // Token is invalidated on the frontend by removing it from storage
  return NextResponse.json({ success: true });
}
```

### Admin Users Routes

Create the admin users API route:

```typescript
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
```

Create the individual user admin API route:

```typescript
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
  { params }: { params: { userId: string } }
) {
  const authResult = await requireAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  const adminResult = await requireAdmin(request, authResult.userId);
  if (adminResult instanceof NextResponse) return adminResult;

  try {
    const { userId } = params;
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
  { params }: { params: { userId: string } }
) {
  const authResult = await requireAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  const adminResult = await requireAdmin(request, authResult.userId);
  if (adminResult instanceof NextResponse) return adminResult;

  try {
    const { userId } = params;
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
```

---

## 🎨 Frontend Components

### Auth Client

Create the auth client file in your standard lib directory:

```typescript
/**
 * Frontend auth client
 * Communicates with backend auth API endpoints
 * Handles Google OAuth flow and session management
 */

// API URL can be a full URL (e.g., "http://localhost:3000") or relative (e.g., "")
// Adjust based on your deployment setup
const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
const SESSION_TOKEN_KEY = "auth_session_token";
const SESSION_USER_KEY = "auth_user";

export interface User {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  isAdmin: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
  isNewUser: boolean;
}

export interface SessionResponse {
  user: User;
}

class AuthClient {
  /**
   * Initialize Google Sign-In and get ID token
   * This should be called from the sign-in page
   */
  async getGoogleIdToken(idToken: string): Promise<AuthResponse> {
    // Use API_URL if it's a full URL, otherwise use relative path
    const signInUrl = API_URL ? `${API_URL}/api/auth/signin` : '/api/auth/signin';
    const response = await fetch(signInUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to sign in");
    }

    const data: AuthResponse = await response.json();

    // Store token and user in localStorage
    this.setSessionToken(data.token);
    this.setSessionUser(data.user);

    return data;
  }

  /**
   * Get current session user
   */
  async getSession(): Promise<SessionResponse | null> {
    const token = this.getSessionToken();

    if (!token) {
      return null;
    }

    try {
      const sessionUrl = API_URL ? `${API_URL}/api/auth/session` : '/api/auth/session';
      const response = await fetch(sessionUrl, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        // Token invalid, clear storage
        this.clearSession();
        return null;
      }

      const data: SessionResponse = await response.json();
      this.setSessionUser(data.user);
      return data;
    } catch (error) {
      console.error("Session check error:", error);
      this.clearSession();
      return null;
    }
  }

  /**
   * Sign out user
   */
  async signOut(): Promise<void> {
    try {
      const token = this.getSessionToken();
      if (token) {
        const signOutUrl = API_URL ? `${API_URL}/api/auth/signout` : '/api/auth/signout';
        await fetch(signOutUrl, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error("Signout error:", error);
    } finally {
      // Always clear local session
      this.clearSession();
    }
  }

  /**
   * Get stored session token
   */
  getSessionToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(SESSION_TOKEN_KEY);
  }

  /**
   * Get stored session user
   */
  getSessionUser(): User | null {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem(SESSION_USER_KEY);
    if (!stored) return null;

    const parsed = JSON.parse(stored);
    if (parsed && typeof parsed.isAdmin !== "boolean") {
      parsed.isAdmin = false;
    }

    return parsed;
  }

  /**
   * Store session token
   */
  private setSessionToken(token: string): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(SESSION_TOKEN_KEY, token);
    }
  }

  /**
   * Store session user
   */
  private setSessionUser(user: User): void {
    if (typeof window !== "undefined") {
      const normalizedUser = {
        ...user,
        isAdmin: user.isAdmin ?? false,
      };
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(normalizedUser));
    }
  }

  /**
   * Clear all session data
   */
  private clearSession(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem(SESSION_TOKEN_KEY);
      localStorage.removeItem(SESSION_USER_KEY);
    }
  }

  /**
   * Get authorization header for API requests
   */
  getAuthHeader(): HeadersInit {
    const token = this.getSessionToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.getSessionToken();
  }
}

// Export singleton instance
export const authClient = new AuthClient();
```

### useAuth Hook

Create the useAuth hook in your standard hooks directory:

```typescript
"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { authClient, type User, type AuthResponse } from "@/lib/auth-client"

export interface AuthWithPlayer {
  user: User | null
  isAdmin: boolean
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null
  login: (idToken: string) => Promise<AuthResponse>
  logout: () => Promise<void>
  sessionToken: string | null
}

export function useAuth(): AuthWithPlayer {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Initialize session on mount
  useEffect(() => {
    const initSession = async () => {
      try {
        const session = await authClient.getSession()
        setUser(session?.user ?? null)
        setIsAdmin(session?.user?.isAdmin ?? false)
      } catch (err) {
        console.error("Auth init error:", err)
        setUser(null)
        setIsAdmin(false)
      } finally {
        setIsLoading(false)
      }
    }

    initSession()
  }, [])

  const login = useCallback(async (idToken: string) => {
    try {
      setError(null)
      const response = await authClient.getGoogleIdToken(idToken)
      setUser(response.user)
      setIsAdmin(response.user?.isAdmin ?? false)
      return response
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to sign in"
      setError(message)
      throw err
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await authClient.signOut()
      setUser(null)
      setIsAdmin(false)
      router.push("/auth/signin")
    } catch (err) {
      console.error("Logout error:", err)
    }
  }, [router])

  const isAuthenticated = !!user
  const sessionToken = authClient.getSessionToken()

  return {
    user,
    isAdmin,
    isLoading,
    isAuthenticated,
    error,
    login,
    logout,
    sessionToken,
  }
}
```

### Admin Guard Component

Create an AdminGuard component in your standard components directory. This example shows the logic structure - adapt the UI components to match your project's design system:

```typescript
"use client"

import { ReactNode } from "react"
import { useAuth } from "@/hooks/useAuth"
import Link from "next/link"

interface AdminGuardProps {
  children: ReactNode
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { isAuthenticated, isLoading, isAdmin } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          {/* Add your loading spinner component here */}
          <p>Checking access&hellip;</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div>
            <h1 className="text-2xl font-semibold">Sign in required</h1>
            <p className="text-sm mt-2">
              You must be signed in to access administrative tools.
            </p>
          </div>
          <Link href="/auth/signin">
            {/* Add your button component here */}
            <button>Sign In</button>
          </Link>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div>
            <h1 className="text-2xl font-semibold">Admin access required</h1>
            <p className="text-sm mt-2">
              This section is restricted to administrators. Contact an administrator if you believe this is an error.
            </p>
          </div>
          <Link href="/">
            {/* Add your button component here */}
            <button>Back to Home</button>
          </Link>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
```

**Note**: Replace the placeholder UI elements (loading spinner, buttons, etc.) with your project's actual UI components.

### Sign In Page

Create the sign-in page in your standard app directory structure. This example shows the logic structure - adapt the UI components to match your project's design system:

```typescript
"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useAuth } from "@/hooks/useAuth"

interface GoogleResponse {
  credential: string
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: { client_id: string; callback: (response: GoogleResponse) => void }) => void
          renderButton: (element: HTMLElement, config: { theme: string; size: string }) => void
        }
      }
    }
  }
}

export default function SignInPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { login } = useAuth()
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [googleLoaded, setGoogleLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const googleButtonRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef<((response: GoogleResponse) => Promise<void>) | null>(null)
  
  const callbackError = searchParams.get("error")

  const handleGoogleResponse = useCallback(async (response: GoogleResponse) => {
    try {
      setIsSigningIn(true)
      setError(null)
      
      // Get the ID token from Google's response
      const idToken = response.credential

      // Send to backend auth API
      await login(idToken)

      // Redirect to home or callback URL
      const callbackUrl = searchParams.get("callbackUrl") || "/"
      router.push(callbackUrl)
    } catch (err) {
      console.error("Sign in error:", err)
      setError(err instanceof Error ? err.message : "Failed to sign in")
      setIsSigningIn(false)
    }
  }, [login, router, searchParams])

  // Store callback in ref for use in script onload
  useEffect(() => {
    callbackRef.current = handleGoogleResponse
  }, [handleGoogleResponse])

  // Load Google Sign-In script
  useEffect(() => {
    const loadGoogleScript = () => {
      const script = document.createElement("script")
      script.src = "https://accounts.google.com/gsi/client"
      script.async = true
      script.defer = true
      
      script.onload = () => {
        const checkGoogle = setInterval(() => {
          if (window.google?.accounts?.id) {
            clearInterval(checkGoogle)
            try {
              window.google.accounts.id.initialize({
                client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
                callback: callbackRef.current || (() => {}),
              })
              
              // Render the button
              if (googleButtonRef.current) {
                window.google.accounts.id.renderButton(googleButtonRef.current, {
                  theme: "outline",
                  size: "large",
                })
                setGoogleLoaded(true)
              }
            } catch (err) {
              const errorMsg = err instanceof Error ? err.message : String(err)
              setError(`Failed to initialize Google Sign-In: ${errorMsg}`)
            }
          }
        }, 50)
        
        // Timeout after 5 seconds
        setTimeout(() => clearInterval(checkGoogle), 5000)
      }
      
      script.onerror = () => {
        setError("Failed to load Google Sign-In script. Please check your internet connection.")
      }
      
      document.head.appendChild(script)
    }

    if (!window.google) {
      loadGoogleScript()
    } else {
      setGoogleLoaded(true)
    }
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Replace with your card/container component */}
      <div className="w-full max-w-md">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Welcome Back</h1>
          <p className="text-sm">
            Sign in to your account using Google
          </p>
        </div>
        <div className="space-y-4">
          {(error || callbackError) && (
            // Replace with your alert/error component
            <div role="alert">
              {error || "An error occurred during sign in. Please try again."}
            </div>
          )}
          
          <div className="relative w-full">
            <div ref={googleButtonRef} className="w-full flex justify-center" />
            
            {!googleLoaded && (
              // Replace with your button component
              <button disabled className="w-full">
                Loading Google Sign-In...
              </button>
            )}
          </div>
          
          {isSigningIn && (
            <div className="flex items-center justify-center gap-2 text-sm">
              {/* Add your loading spinner component here */}
              Signing you in...
            </div>
          )}
          
          <div className="text-center text-sm">
            By signing in, you agree to our terms of service and privacy policy.
          </div>
        </div>
      </div>
    </div>
  )
}
```

**Note**: Replace the placeholder UI elements (card, buttons, alerts, loading spinners, etc.) with your project's actual UI components.

---

## 🌱 Seed Data

Create a seed file in your `prisma/` directory to create an initial admin user:

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create an admin user
  // Replace with your actual email
  const adminEmail = 'admin@example.com';
  
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { admin: true }, // Ensure admin status
    create: {
      email: adminEmail,
      name: 'Admin User',
      admin: true,
    },
  });

  console.log(`✅ Created/updated admin user: ${adminUser.email}`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Add to `package.json`:

```json
{
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

**Note**: `tsx` handles both ESM and CommonJS modules automatically, making it ideal for Next.js projects that use ESM by default.

Run seed:
```bash
npx prisma db seed
```

**Note**: After seeding, you'll need to sign in with Google using the admin email address. The first time you sign in, the system will create the Account record linking your Google account to the User record.

---

## 📝 Environment Variables Summary

For a complete list of required environment variables and setup instructions, see the [Prerequisites](#-prerequisites) section above.

**Quick Reference:**
- `NEXTAUTH_URL` - Your application URL (e.g., `http://localhost:3000`)
- `NEXTAUTH_SECRET` - Secure random string (generate with `openssl rand -base64 32`)
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` - Google OAuth Client ID (public, for frontend)
- `GOOGLE_CLIENT_ID` - Google OAuth Client ID (server-side)
- `GOOGLE_CLIENT_SECRET` - Google OAuth Client Secret (server-side)
- `DATABASE_URL` - Prisma database connection string
- `JWT_EXPIRES_IN` - JWT token expiration (e.g., "30d", "7d", "24h") - defaults to "30d" if not set
- `NEXT_PUBLIC_API_URL` - API base URL (use full URL for cross-origin, empty/relative for same-origin)
- `NODE_ENV` - Environment mode (`development` or `production`)

---

## 🔄 Usage Examples

### Protecting an Admin Page

```typescript
// Example: Admin page in your standard app directory structure
import { AdminGuard } from "@/components/AdminGuard"

export default function AdminPage() {
  return (
    <AdminGuard>
      <div>
        <h1>Admin Panel</h1>
        {/* Admin-only content */}
      </div>
    </AdminGuard>
  )
}
```

### Using Auth in Components

```typescript
"use client"

import { useAuth } from "@/hooks/useAuth"

export function UserProfile() {
  const { user, isAdmin, logout } = useAuth()

  if (!user) return <div>Not signed in</div>

  return (
    <div>
      <p>Email: {user.email}</p>
      <p>Name: {user.name}</p>
      {isAdmin && <p>Admin User</p>}
      <button onClick={logout}>Sign Out</button>
    </div>
  )
}
```

### Making Authenticated API Calls

```typescript
import { authClient } from "@/lib/auth-client"

async function fetchUserData() {
  const response = await fetch('/api/some-endpoint', {
    headers: {
      ...authClient.getAuthHeader(),
      'Content-Type': 'application/json',
    },
  })
  
  return response.json()
}
```

---

## ✅ Testing Checklist

1. ✅ Database schema created and migrated
2. ✅ Seed data creates admin user
3. ✅ Google OAuth sign-in works
4. ✅ Session token stored and retrieved
5. ✅ Admin guard blocks non-admin users
6. ✅ Admin can view all users
7. ✅ Admin can update user details
8. ✅ Admin can delete users (except themselves)
9. ✅ Non-admin cannot access admin routes
10. ✅ Sign out clears session

---

## 🚨 Important Notes

1. **Admin Status**: Admin status is stored in the `admin` boolean field on the User model. Set this to `true` for users who should have admin access.

2. **Self-Protection**: The system prevents:
   - Admins from removing their own admin status
   - Admins from deleting themselves

3. **Token Expiration**: JWT token expiration is configurable via the `JWT_EXPIRES_IN` environment variable (defaults to "30d" if not set). For production, consider using a shorter expiration (e.g., "7d" or "24h") and implement a refresh token mechanism for better security.

4. **Google OAuth**: Users must sign in with Google. The system automatically creates User and Account records on first sign-in.

5. **Cascade Deletes**: Deleting a user will cascade delete their associated Account and Session records.

6. **Environment Variables**: Make sure `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set for the frontend, and `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set for the backend.

---

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [JWT.io](https://jwt.io/) - For debugging JWT tokens

