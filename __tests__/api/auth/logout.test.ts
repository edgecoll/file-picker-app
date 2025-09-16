import { POST } from "@/app/api/auth/logout/route"
import { createClient } from "@/lib/supabase-client"
import jest from "jest"

// Mock Supabase client
jest.mock("@/lib/supabase-client")
const mockCreateClient = createClient as jest.MockedFunction<typeof createClient>

describe("/api/auth/logout", () => {
  const mockSupabase = {
    auth: {
      signOut: jest.fn(),
    },
  }

  beforeEach(() => {
    mockCreateClient.mockResolvedValue(mockSupabase as any)
    jest.clearAllMocks()
  })

  it("successfully logs out user", async () => {
    mockSupabase.auth.signOut.mockResolvedValue({
      error: null,
    })

    const response = await POST()
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(mockSupabase.auth.signOut).toHaveBeenCalled()
  })

  it("handles logout error", async () => {
    mockSupabase.auth.signOut.mockResolvedValue({
      error: { message: "Logout failed" },
    })

    const response = await POST()
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe("Logout failed")
  })
})
