import { POST as loginPost } from "@/app/api/auth/login/route"
import { GET as driveListGet } from "@/app/api/drive/list/route"
import { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase-client"
import jest from "jest"

// Mock Supabase client
jest.mock("@/lib/supabase-client")
const mockCreateClient = createClient as jest.MockedFunction<typeof createClient>

// Mock fetch
global.fetch = jest.fn()
const mockFetch = fetch as jest.MockedFunction<typeof fetch>

describe("API Error Boundaries", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe("Authentication API Error Handling", () => {
    it("handles malformed JSON in login request", async () => {
      const mockSupabase = {
        auth: {
          signInWithPassword: jest.fn(),
        },
      }
      mockCreateClient.mockResolvedValue(mockSupabase as any)

      // Create request with malformed JSON
      const request = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        body: "invalid-json{",
      })

      const response = await loginPost(request)

      // Should handle JSON parsing error gracefully
      expect(response.status).toBeGreaterThanOrEqual(400)
    })

    it("handles Supabase client creation failure", async () => {
      mockCreateClient.mockRejectedValue(new Error("Supabase connection failed"))

      const request = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "password123",
        }),
      })

      const response = await loginPost(request)

      // Should handle Supabase connection error
      expect(response.status).toBeGreaterThanOrEqual(500)
    })

    it("handles unexpected Supabase auth errors", async () => {
      const mockSupabase = {
        auth: {
          signInWithPassword: jest.fn().mockRejectedValue(new Error("Unexpected auth error")),
        },
      }
      mockCreateClient.mockResolvedValue(mockSupabase as any)

      const request = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "password123",
        }),
      })

      const response = await loginPost(request)

      // Should handle unexpected auth errors
      expect(response.status).toBeGreaterThanOrEqual(500)
    })
  })

  describe("Drive API Error Handling", () => {
    it("handles backend API connection failures", async () => {
      const mockSupabase = {
        auth: {
          getSession: jest.fn().mockResolvedValue({
            data: { session: { access_token: "token" } },
            error: null,
          }),
        },
      }
      mockCreateClient.mockResolvedValue(mockSupabase as any)

      // Mock fetch to throw network error
      mockFetch.mockRejectedValue(new Error("Network error"))

      const response = await driveListGet()

      // Should handle network errors gracefully
      expect(response.status).toBeGreaterThanOrEqual(500)
    })

    it("handles backend API returning invalid JSON", async () => {
      const mockSupabase = {
        auth: {
          getSession: jest.fn().mockResolvedValue({
            data: { session: { access_token: "token" } },
            error: null,
          }),
        },
      }
      mockCreateClient.mockResolvedValue(mockSupabase as any)

      // Mock fetch to return invalid JSON
      mockFetch.mockResolvedValue({
        json: () => Promise.reject(new SyntaxError("Invalid JSON")),
      } as Response)

      const response = await driveListGet()

      // Should handle JSON parsing errors
      expect(response.status).toBeGreaterThanOrEqual(500)
    })

    it("handles missing environment variables", async () => {
      const originalBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL
      const originalAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

      // Remove environment variables
      delete process.env.NEXT_PUBLIC_BACKEND_URL
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

      const mockSupabase = {
        auth: {
          getSession: jest.fn().mockResolvedValue({
            data: { session: { access_token: "token" } },
            error: null,
          }),
        },
      }
      mockCreateClient.mockResolvedValue(mockSupabase as any)

      const response = await driveListGet()

      // Should handle missing environment variables
      expect(response.status).toBeGreaterThanOrEqual(500)

      // Restore environment variables
      process.env.NEXT_PUBLIC_BACKEND_URL = originalBackendUrl
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalAnonKey
    })

    it("handles rate limiting errors", async () => {
      const mockSupabase = {
        auth: {
          getSession: jest.fn().mockResolvedValue({
            data: { session: { access_token: "token" } },
            error: null,
          }),
        },
      }
      mockCreateClient.mockResolvedValue(mockSupabase as any)

      // Mock fetch to return rate limit error
      mockFetch.mockResolvedValue({
        json: () => Promise.resolve({ error: "Rate limit exceeded" }),
        ok: false,
        status: 429,
      } as Response)

      const response = await driveListGet()

      // Should handle rate limiting appropriately
      expect(response.status).toBe(429)
    })
  })

  describe("Concurrent Request Handling", () => {
    it("handles multiple simultaneous requests", async () => {
      const mockSupabase = {
        auth: {
          signInWithPassword: jest.fn().mockResolvedValue({
            data: { user: { id: "user-1" } },
            error: null,
          }),
        },
      }
      mockCreateClient.mockResolvedValue(mockSupabase as any)

      // Create multiple simultaneous requests
      const requests = Array.from(
        { length: 10 },
        () =>
          new NextRequest("http://localhost:3000/api/auth/login", {
            method: "POST",
            body: JSON.stringify({
              email: "test@example.com",
              password: "password123",
            }),
          }),
      )

      const responses = await Promise.all(requests.map((request) => loginPost(request)))

      // All requests should complete successfully
      responses.forEach((response) => {
        expect(response.status).toBeLessThan(500)
      })
    })
  })
})
