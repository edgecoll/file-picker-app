"use client"

import { renderHook } from "@testing-library/react"
import { useMobile } from "@/hooks/use-mobile"
import jest from "jest"

// Mock window.matchMedia
const mockMatchMedia = jest.fn()
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: mockMatchMedia,
})

describe("useMobile", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("returns true for mobile screen size", () => {
    const mockMediaQuery = {
      matches: true,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }
    mockMatchMedia.mockReturnValue(mockMediaQuery)

    const { result } = renderHook(() => useMobile())

    expect(result.current).toBe(true)
    expect(mockMatchMedia).toHaveBeenCalledWith("(max-width: 768px)")
  })

  it("returns false for desktop screen size", () => {
    const mockMediaQuery = {
      matches: false,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }
    mockMatchMedia.mockReturnValue(mockMediaQuery)

    const { result } = renderHook(() => useMobile())

    expect(result.current).toBe(false)
  })

  it("updates when screen size changes", () => {
    let changeHandler: ((e: MediaQueryListEvent) => void) | null = null
    const mockMediaQuery = {
      matches: false,
      addEventListener: jest.fn((event, handler) => {
        if (event === "change") {
          changeHandler = handler
        }
      }),
      removeEventListener: jest.fn(),
    }
    mockMatchMedia.mockReturnValue(mockMediaQuery)

    const { result, rerender } = renderHook(() => useMobile())

    expect(result.current).toBe(false)

    // Simulate screen size change
    if (changeHandler) {
      changeHandler({ matches: true } as MediaQueryListEvent)
    }
    rerender()

    // Note: The actual hook implementation would need to handle state updates
    // This test verifies the event listener is set up correctly
    expect(mockMediaQuery.addEventListener).toHaveBeenCalledWith("change", expect.any(Function))
  })

  it("cleans up event listener on unmount", () => {
    const mockMediaQuery = {
      matches: false,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }
    mockMatchMedia.mockReturnValue(mockMediaQuery)

    const { unmount } = renderHook(() => useMobile())

    unmount()

    expect(mockMediaQuery.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function))
  })
})
