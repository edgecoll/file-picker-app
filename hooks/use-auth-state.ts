"use client";

import { useState, useEffect } from "react";

interface AuthState {
  isAuthenticated: boolean;
  user: {
    name: string;
    email: string;
    picture: string;
  } | null;
}

export function useAuthState() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored auth state
    const storedUser = sessionStorage.getItem("filepicker_user");

    if (storedUser) {
      setAuthState({
        isAuthenticated: true,
        user: JSON.parse(storedUser),
      });
    }

    setIsLoading(false);
  }, []);

  const login = async ({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) => {
    const loginResponse = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const { user, success, error } = await loginResponse.json();

    if (success) {
      sessionStorage.setItem(
        "filepicker_user",
        JSON.stringify(user.user_metadata)
      );
      setAuthState({
        isAuthenticated: true,
        user: user.user_metadata,
      });
      return { success: true, error: null };
    }
    return { success: false, error };
  };

  const logout = () => {
    sessionStorage.removeItem("filepicker_user");
    setAuthState({
      isAuthenticated: false,
      user: null,
    });
  };

  return {
    authState,
    isLoading,
    login,
    logout,
  };
}
