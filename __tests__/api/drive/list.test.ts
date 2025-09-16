import { GET } from "@/app/api/drive/list/route"
import { createClient } from "@/lib/supabase-client"
import jest from "jest"

// Mock Supabase client
jest.mock("@/lib/supabase-client")
const mockCreateClient = createClient as jest.MockedFunction<typeof createClient>

// Mock fetch
global.fetch = jest.fn()
const mockFetch = fetch as jest.MockedFunction<typeof fetch>

describe("/api/drive/list", () => {
  const mockSupabase = {
    auth: {
      getSession: jest.fn(),
    },
  }

  const mockSession = {
    access_token: "mock-access-token",
    user: { id: "user-1" },
  }

  const mockConnections = [
    {
      connection_id: "conn-1",
      connection_provider: "gdrive",
    },
  ]

  const mockFiles = [
    {
      id: "file-1",
      name: "document.pdf",
      mimeType: "application/pdf",
      size: 1024000,
    },
    {
      id: "folder-1",
      name: "Images",
      mimeType: "application/vnd.google-apps.folder",
      size: 0,
    },
  ]

  beforeEach(() => {
    mockCreateClient.mockResolvedValue(mockSupabase as any)
    jest.clearAllMocks()

    // Set up environment variable
    process.env.NEXT_PUBLIC_BACKEND_URL = "https://api.example.com"
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "mock-anon-key"
  })

  it("successfully returns drive files", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: mockSession },
      error: null,
    })

    mockFetch
      .mockResolvedValueOnce({
        json: () => Promise.resolve(mockConnections),
      } as Response)
      .mockResolvedValueOnce({
        json: () => Promise.resolve({ data: mockFiles }),
      } as Response)

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.files).toEqual(mockFiles)

    expect(mockFetch).toHaveBeenCalledTimes(2)
    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      "https://api.example.com/connections?connection_provider=gdrive&limit=1",
      {
        headers: {
          Authorization: "Bearer mock-access-token",
          apikey: "mock-anon-key",
        },
      },
    )
  })

  it("returns 401 when session is invalid", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: { message: "Invalid session" },
    })

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe("Invalid session")
  })

  it("returns 404 when no Google Drive connection found", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: mockSession },
      error: null,
    })

    mockFetch.mockResolvedValueOnce({
      json: () => Promise.resolve([]), // No connections
    } as Response)

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(404)
    expect(data.error).toBe("No Google Drive connection found")
  })

  it("handles backend API errors", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: mockSession },
      error: null,
    })

    mockFetch.mockRejectedValueOnce(new Error("Backend API error"))

    const response = await GET()

    // Should handle the error gracefully
    expect(response.status).not.toBe(200)
  })
})
