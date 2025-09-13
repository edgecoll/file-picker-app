export interface AuthState {
  isAuthenticated: boolean
  accessToken: string | null
  user: {
    name: string
    email: string
    picture: string
  } | null
}

export class GoogleAuth {
  private clientId: string
  private redirectUri: string
  private scope: string

  constructor() {
    this.clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ""
    this.redirectUri = process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI || `${window.location.origin}/auth/callback`
    this.scope =
      "https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email"
  }

  getAuthUrl(): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: this.scope,
      response_type: "code",
      access_type: "offline",
      prompt: "consent",
    })

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  }

  async exchangeCodeForToken(code: string): Promise<string> {
    const response = await fetch("/api/auth/google", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code }),
    })

    if (!response.ok) {
      throw new Error("Failed to exchange code for token")
    }

    const data = await response.json()
    return data.access_token
  }

  async getUserInfo(accessToken: string) {
    const response = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      throw new Error("Failed to get user info")
    }

    return response.json()
  }
}

// Mock auth state for development
export const mockAuthState: AuthState = {
  isAuthenticated: true,
  accessToken: "mock_token",
  user: {
    name: "John Doe",
    email: "john.doe@example.com",
    picture: "/diverse-user-avatars.png",
  },
}
