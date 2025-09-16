import { GET } from "@/app/api/drive/file/[fileId]/route"
import { createClient } from "@/lib/supabase-client"
import jest from "jest"

// Mock Supabase client
jest.mock("@/lib/supabase-client")
const mockCreateClient = createClient as jest.MockedFunction<typeof createClient>

// Mock fetch
global.fetch = jest.fn()
const mockFetch = fetch as jest.MockedFunction<typeof fetch>

describe("/api/drive/file/[fileId]", () => {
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

  const mockFileDetails = {
    id: "file-1",
    name: "document.pdf",
    mimeType: "application/pdf",
    size: 1024000,
    modifiedTime: "2024-01-15T10:30:00Z",
    webViewLink: "https://drive.google.com/file/d/file-1/view",
    parents: ["parent-folder-id"],
  }

  beforeEach(() => {
    mockCreateClient.mockResolvedValue(mockSupabase as any)
    jest.clearAllMocks()

    process.env.NEXT_PUBLIC_BACKEND_URL = "https://api.example.com"
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "mock-anon-key"
  })

  it("successfully returns file details", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: mockSession },
      error: null,
    })

    mockFetch
      .mockResolvedValueOnce({
        json: () => Promise.resolve(mockConnections),
      } as Response)
      .mockResolvedValueOnce({
        json: () => Promise.resolve({ data: mockFileDetails }),
      } as Response)

    const response = await GET(new Request("http://localhost:3000/api/drive/file/file-1"), {
      params: { fileId: "file-1" },
    })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.file).toEqual(mockFileDetails)

    expect(mockFetch).toHaveBeenNthCalledWith(2, "https://api.example.com/connections/conn-1/resources/file-1", {
      headers: {
        Authorization: "Bearer mock-access-token",
        apikey: "mock-anon-key",
      },
    })
  })

  it("returns 401 when session is invalid", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: { message: "Invalid session" },
    })

    const response = await GET(new Request("http://localhost:3000/api/drive/file/file-1"), {
      params: { fileId: "file-1" },
    })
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

    const response = await GET(new Request("http://localhost:3000/api/drive/file/file-1"), {
      params: { fileId: "file-1" },
    })
    const data = await response.json()

    expect(response.status).toBe(404)
    expect(data.error).toBe("No Google Drive connection found")
  })

  it("handles file not found", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: mockSession },
      error: null,
    })

    mockFetch
      .mockResolvedValueOnce({
        json: () => Promise.resolve(mockConnections),
      } as Response)
      .mockResolvedValueOnce({
        json: () => Promise.resolve({ error: "File not found" }),
        ok: false,
        status: 404,
      } as Response)

    const response = await GET(new Request("http://localhost:3000/api/drive/file/nonexistent"), {
      params: { fileId: "nonexistent" },
    })
    const data = await response.json()

    expect(response.status).toBe(404)
    expect(data.error).toBe("File not found")
  })
})
