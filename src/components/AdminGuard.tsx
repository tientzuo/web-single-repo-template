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
          <Link href="/">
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

