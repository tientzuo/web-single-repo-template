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

