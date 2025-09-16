import { POST } from "@/app/api/knowledge-bases/create/route"
import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase-client"
import jest from "jest"

// Mock Supabase client
jest.mock("@/lib/supabase-client")
const mockCreateClient = createClient as jest.MockedFunction<typeof createClient>

// Mock fetch
global.fetch = jest.fn()
const mockFetch = fetch as jest.MockedFunction<typeof fetch>

describe("/api/knowledge-bases/create", () => {
  const mockSupabase = {
    auth: {
      getSession: jest.fn(),
    },
  }

  const mockSession = {
    access_token: "mock-access-token",
    user: { id: "user-1" },
  }

  beforeEach(() => {
    mockCreateClient.mockResolvedValue(mockSupabase as any)
    jest.clearAllMocks()

    process.env.NEXT_PUBLIC_BACKEND_URL = "https://api.example.com"
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "mock-anon-key"
  })

  it("successfully creates knowledge base", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: mockSession },
      error: null,
    })

    const mockKnowledgeBase = {
      knowledge_base_id: "kb-1",
      name: "Test Knowledge Base",
      created_at: "2024-01-15T10:30:00Z",
    }

    mockFetch.mockResolvedValueOnce({
      json: () => Promise.resolve({ data: mockKnowledgeBase }),
      ok: true,
    } as Response)

    const request = new NextRequest("http://localhost:3000/api/knowledge-bases/create", {
      method: "POST",
      body: JSON.stringify({
        name: "Test Knowledge Base",
        description: "A test knowledge base",
        selectedFiles: ["file-1", "file-2"],
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data).toEqual(mockKnowledgeBase)
  })

  it("returns 401 when session is invalid", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: { message: "Invalid session" },
    })

    const request = new NextRequest("http://localhost:3000/api/knowledge-bases/create", {
      method: "POST",
      body: JSON.stringify({
        name: "Test Knowledge Base",
        selectedFiles: ["file-1"],
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe("Invalid session")
  })

  it("validates required fields", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: mockSession },
      error: null,
    })

    const request = new NextRequest("http://localhost:3000/api/knowledge-bases/create", {
      method: "POST",
      body: JSON.stringify({
        // Missing name and selectedFiles
        description: "A test knowledge base",
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toContain("required")
  })

  it("handles backend API errors", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: mockSession },
      error: null,
    })

    mockFetch.mockResolvedValueOnce({
      json: () => Promise.resolve({ error: "Backend error" }),
      ok: false,
      status: 500,
    } as Response)

    const request = new NextRequest("http://localhost:3000/api/knowledge-bases/create", {
      method: "POST",
      body: JSON.stringify({
        name: "Test Knowledge Base",
        selectedFiles: ["file-1"],
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe("Backend error")
  })
})
