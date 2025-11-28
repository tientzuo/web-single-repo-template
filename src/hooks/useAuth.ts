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
      router.push("/")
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

