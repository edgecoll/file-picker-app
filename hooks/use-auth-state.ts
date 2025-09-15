export interface User {
  name: string;
  email: string;
  picture: string;
}

export function useAuthState() {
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

    const { success, error } = await loginResponse.json();

    return success ? { success: true, error: null } : { success: false, error };
  };

  const logout = async () => {
    const logoutResponse = await fetch("/api/auth/logout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const { success } = await logoutResponse.json();

    if (success) window.location.reload();
  };

  return {
    // authState,
    // isLoading,
    login,
    logout,
  };
}
