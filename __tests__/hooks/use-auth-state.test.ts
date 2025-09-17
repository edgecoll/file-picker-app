import { renderHook, act } from "@testing-library/react";
import { useAuthState } from "@/hooks/use-auth-state";
import "@testing-library/jest-dom";

// Mock fetch
global.fetch = jest.fn();
const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

// Mock window.location.reload
Object.defineProperty(window, "location", {
  value: {
    reload: jest.fn(),
  },
  writable: true,
});

describe("useAuthState", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("login", () => {
    it("successfully logs in with valid credentials", async () => {
      mockFetch.mockResolvedValueOnce({
        json: () => Promise.resolve({ success: true, error: null }),
      } as Response);

      const { result } = renderHook(() => useAuthState());

      let loginResult: any;
      await act(async () => {
        loginResult = await result.current.login({
          email: "test@example.com",
          password: "password123",
        });
      });

      expect(loginResult).toEqual({ success: true, error: null });
      expect(mockFetch).toHaveBeenCalledWith("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "test@example.com",
          password: "password123",
        }),
      });
    });

    it("returns error for invalid credentials", async () => {
      mockFetch.mockResolvedValueOnce({
        json: () =>
          Promise.resolve({ success: false, error: "Invalid credentials" }),
      } as Response);

      const { result } = renderHook(() => useAuthState());

      let loginResult: any;
      await act(async () => {
        loginResult = await result.current.login({
          email: "test@example.com",
          password: "wrongpassword",
        });
      });

      expect(loginResult).toEqual({
        success: false,
        error: "Invalid credentials",
      });
    });

    it("handles network errors", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Network error"));

      const { result } = renderHook(() => useAuthState());

      await act(async () => {
        try {
          await result.current.login({
            email: "test@example.com",
            password: "password123",
          });
        } catch (error) {
          expect(error).toBeInstanceOf(Error);
        }
      });
    });
  });

  describe("logout", () => {
    it("successfully logs out and reloads page", async () => {
      mockFetch.mockResolvedValueOnce({
        json: () => Promise.resolve({ success: true }),
      } as Response);

      const { result } = renderHook(() => useAuthState());

      await act(async () => {
        await result.current.logout();
      });

      expect(mockFetch).toHaveBeenCalledWith("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      expect(window.location.reload).toHaveBeenCalled();
    });

    it("handles logout failure", async () => {
      mockFetch.mockResolvedValueOnce({
        json: () => Promise.resolve({ success: false }),
      } as Response);

      const { result } = renderHook(() => useAuthState());

      await act(async () => {
        await result.current.logout();
      });

      expect(window.location.reload).not.toHaveBeenCalled();
    });
  });
});
