"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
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

export default function Home() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading, login, logout } = useAuth()
  const [googleLoaded, setGoogleLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [googleClientId, setGoogleClientId] = useState<string>('')
  const googleButtonRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef<((response: GoogleResponse) => Promise<void>) | null>(null)

  const handleGoogleResponse = useCallback(async (response: GoogleResponse) => {
    try {
      setError(null)
      const idToken = response.credential
      await login(idToken)
      // Page will update automatically via useAuth hook
    } catch (err) {
      console.error("Sign in error:", err)
      setError(err instanceof Error ? err.message : "Failed to sign in")
    }
  }, [login])

  useEffect(() => {
    callbackRef.current = handleGoogleResponse
  }, [handleGoogleResponse])

  // Get Google Client ID (from env in dev, from API in production)
  useEffect(() => {
    if (googleClientId || isAuthenticated || isLoading) return
    
    // In development, use env variable directly
    if (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
      setGoogleClientId(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID)
      return
    }
    
    // In production, fetch from API
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.googleClientId) {
          setGoogleClientId(data.googleClientId)
        }
      })
      .catch(err => {
        console.error('Failed to fetch config:', err)
        setError('Failed to load authentication configuration')
      })
  }, [googleClientId, isAuthenticated, isLoading])

  // Load Google Sign-In script if not authenticated
  useEffect(() => {
    if (isAuthenticated || isLoading || !googleClientId) {
      setGoogleLoaded(false)
      return
    }

    const initializeGoogleSignIn = () => {
      if (!window.google?.accounts?.id) return false
      
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: callbackRef.current || (() => {}),
        })
        
        if (googleButtonRef.current) {
          // Clear any existing button first
          googleButtonRef.current.innerHTML = ''
          window.google.accounts.id.renderButton(googleButtonRef.current, {
            theme: "outline",
            size: "large",
          })
          setGoogleLoaded(true)
          return true
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err)
        setError(`Failed to initialize Google Sign-In: ${errorMsg}`)
      }
      return false
    }

    if (window.google?.accounts?.id) {
      // Google script already loaded, just initialize
      initializeGoogleSignIn()
    } else {
      // Need to load Google script first
      const script = document.createElement("script")
      script.src = "https://accounts.google.com/gsi/client"
      script.async = true
      script.defer = true
      
      script.onload = () => {
        const checkGoogle = setInterval(() => {
          if (initializeGoogleSignIn()) {
            clearInterval(checkGoogle)
          }
        }, 50)
        
        setTimeout(() => clearInterval(checkGoogle), 5000)
      }
      
      script.onerror = () => {
        setError("Failed to load Google Sign-In script. Please check your internet connection.")
      }
      
      document.head.appendChild(script)
    }
  }, [isAuthenticated, isLoading, googleClientId])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <h1 className="text-6xl font-bold mb-8">Hello World!</h1>
      
      {isAuthenticated && user ? (
        <div className="space-y-4 text-center">
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Welcome {user.name || user.email}
          </p>
          <button
            onClick={() => logout()}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Sign Out
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {error && (
            <div className="text-red-600 dark:text-red-400 text-sm" role="alert">
              {error}
            </div>
          )}
          <div ref={googleButtonRef} className="flex justify-center" />
          {!googleLoaded && (
            <button disabled className="px-4 py-2 bg-gray-200 rounded">
              Loading Google Sign-In...
            </button>
          )}
        </div>
      )}
    </div>
  )
}
