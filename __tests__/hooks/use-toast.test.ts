"use client"

import { renderHook, act } from "@testing-library/react"
import { useToast } from "@/hooks/use-toast"
import jest from "jest"

describe("useToast", () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("initializes with empty toasts", () => {
    const { result } = renderHook(() => useToast())

    expect(result.current.toasts).toHaveLength(0)
  })

  it("adds a toast", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.toast({
        title: "Test Toast",
        description: "This is a test toast",
      })
    })

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0]).toMatchObject({
      title: "Test Toast",
      description: "This is a test toast",
    })
    expect(result.current.toasts[0].id).toBeDefined()
  })

  it("adds multiple toasts", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.toast({ title: "Toast 1" })
      result.current.toast({ title: "Toast 2" })
    })

    expect(result.current.toasts).toHaveLength(2)
    expect(result.current.toasts[0].title).toBe("Toast 1")
    expect(result.current.toasts[1].title).toBe("Toast 2")
  })

  it("dismisses a toast by id", () => {
    const { result } = renderHook(() => useToast())

    let toastId: string
    act(() => {
      const { id } = result.current.toast({ title: "Test Toast" })
      toastId = id
    })

    expect(result.current.toasts).toHaveLength(1)

    act(() => {
      result.current.dismiss(toastId!)
    })

    expect(result.current.toasts).toHaveLength(0)
  })

  it("dismisses all toasts when no id provided", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.toast({ title: "Toast 1" })
      result.current.toast({ title: "Toast 2" })
    })

    expect(result.current.toasts).toHaveLength(2)

    act(() => {
      result.current.dismiss()
    })

    expect(result.current.toasts).toHaveLength(0)
  })

  it("auto-dismisses toast after timeout", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.toast({
        title: "Auto-dismiss Toast",
        duration: 1000,
      })
    })

    expect(result.current.toasts).toHaveLength(1)

    act(() => {
      jest.advanceTimersByTime(1000)
    })

    expect(result.current.toasts).toHaveLength(0)
  })

  it("does not auto-dismiss when duration is Infinity", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.toast({
        title: "Persistent Toast",
        duration: Number.POSITIVE_INFINITY,
      })
    })

    expect(result.current.toasts).toHaveLength(1)

    act(() => {
      jest.advanceTimersByTime(10000)
    })

    expect(result.current.toasts).toHaveLength(1)
  })

  it("handles different toast variants", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.toast({
        title: "Success Toast",
        variant: "default",
      })
      result.current.toast({
        title: "Error Toast",
        variant: "destructive",
      })
    })

    expect(result.current.toasts).toHaveLength(2)
    expect(result.current.toasts[0].variant).toBe("default")
    expect(result.current.toasts[1].variant).toBe("destructive")
  })

  it("includes action in toast", () => {
    const mockAction = {
      label: "Undo",
      onClick: jest.fn(),
    }

    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.toast({
        title: "Toast with Action",
        action: mockAction,
      })
    })

    expect(result.current.toasts[0].action).toEqual(mockAction)
  })

  it("limits number of toasts", () => {
    const { result } = renderHook(() => useToast())

    // Add more toasts than the limit (assuming limit is 5)
    act(() => {
      for (let i = 0; i < 10; i++) {
        result.current.toast({ title: `Toast ${i}` })
      }
    })

    // Should not exceed the limit
    expect(result.current.toasts.length).toBeLessThanOrEqual(5)
  })
})
