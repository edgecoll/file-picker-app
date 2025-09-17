import { renderHook, act } from "@testing-library/react";
import { useToast } from "@/hooks/use-toast";
import "@testing-library/jest-dom";

describe("useToast", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("initializes with empty toasts", () => {
    const { result } = renderHook(() => useToast());

    expect(result.current.toasts).toHaveLength(0);
  });

  it("adds a toast", () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.toast({
        title: "Test Toast",
        description: "This is a test toast",
      });
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]).toMatchObject({
      title: "Test Toast",
      description: "This is a test toast",
    });
    expect(result.current.toasts[0].id).toBeDefined();
  });

  it("does not auto-dismiss when duration is Infinity", () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.toast({
        title: "Persistent Toast",
        duration: Number.POSITIVE_INFINITY,
      });
    });

    expect(result.current.toasts).toHaveLength(1);

    act(() => {
      jest.advanceTimersByTime(10000);
    });

    expect(result.current.toasts).toHaveLength(1);
  });

  it("handles toast variant", () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.toast({
        title: "Error Toast",
        variant: "destructive",
      });
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0].variant).toBe("destructive");
  });

  it("limits number of toasts", () => {
    const { result } = renderHook(() => useToast());

    // Add more toasts than the limit (assuming limit is 5)
    act(() => {
      for (let i = 0; i < 10; i++) {
        result.current.toast({ title: `Toast ${i}` });
      }
    });

    // Should not exceed the limit
    expect(result.current.toasts.length).toBeLessThanOrEqual(5);
  });
});
