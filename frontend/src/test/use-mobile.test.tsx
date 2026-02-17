// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest"
import { renderHook, act } from "@testing-library/react"

// 🔑 GLOBAL mock – må være FØR hooken brukes
let listener: ((e: MediaQueryListEvent) => void) | null = null

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: window.innerWidth < 768,
    media: query,
    addEventListener: vi.fn((_, cb) => {
      listener = cb
    }),
    removeEventListener: vi.fn(),
  })),
})

// 👉 Import ETTER matchMedia finnes
import { useIsMobile } from "../hooks/use-mobile"

describe("useIsMobile", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    listener = null
  })

  it("returns false when window width is >= 768px (desktop)", () => {
    window.innerWidth = 1024

    const { result } = renderHook(() => useIsMobile())

    expect(result.current).toBe(false)
  })

  it("returns true when window width is < 768px (mobile)", () => {
    window.innerWidth = 500

    const { result } = renderHook(() => useIsMobile())

    expect(result.current).toBe(true)
  })

  it("updates isMobile state when media query changes", () => {
    window.innerWidth = 500

    const { result } = renderHook(() => useIsMobile())
    expect(result.current).toBe(true)

    act(() => {
      window.innerWidth = 1024
      listener?.({ matches: false } as MediaQueryListEvent)
    })

    expect(result.current).toBe(false)
  })

  it("returns false when window width is exactly 768px", () => {
    window.innerWidth = 768

    const { result } = renderHook(() => useIsMobile())

    expect(result.current).toBe(false)
  })

  it("returns true when window width is 767px", () => {
    window.innerWidth = 767

    const { result } = renderHook(() => useIsMobile())

    expect(result.current).toBe(true)
  })

  it("cleans up event listener on unmount", () => {
    const removeSpy = vi.fn()

    ;(window.matchMedia as any).mockImplementationOnce(() => ({
      matches: false,
      media: "",
      addEventListener: vi.fn(),
      removeEventListener: removeSpy,
    }))

    const { unmount } = renderHook(() => useIsMobile())

    unmount()

    expect(removeSpy).toHaveBeenCalled()
  })
})
