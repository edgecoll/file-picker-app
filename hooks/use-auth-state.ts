"use client"

import { useState, useEffect } from "react"
import { mockAuthState, type AuthState } from "@/lib/auth"

export function useAuthState() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    accessToken: null,
    user: null,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for stored auth state
    const storedToken = localStorage.getItem("google_access_token")
    const storedUser = localStorage.getItem("google_user")

    if (storedToken && storedUser) {
      setAuthState({
        isAuthenticated: true,
        accessToken: storedToken,
        user: JSON.parse(storedUser),
      })
    } else {
      // Use mock state for demo purposes
      setAuthState(mockAuthState)
    }

    setIsLoading(false)
  }, [])

  const login = (accessToken: string, user: AuthState["user"]) => {
    localStorage.setItem("google_access_token", accessToken)
    localStorage.setItem("google_user", JSON.stringify(user))
    setAuthState({
      isAuthenticated: true,
      accessToken,
      user,
    })
  }

  const logout = () => {
    localStorage.removeItem("google_access_token")
    localStorage.removeItem("google_user")
    setAuthState({
      isAuthenticated: false,
      accessToken: null,
      user: null,
    })
  }

  return {
    authState,
    isLoading,
    login,
    logout,
  }
}
