// @vitest-environment jsdom
import React, { useEffect } from "react"
import { render, act } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock firebase modules BEFORE importing modules that use them
vi.mock("../lib/firebase", () => ({ db: {} }))
vi.mock("firebase/firestore", () => ({
  doc: vi.fn(),
  onSnapshot: vi.fn(),
  updateDoc: vi.fn(),
  arrayUnion: vi.fn((val: string) => ({ type: "arrayUnion", val })),
  arrayRemove: vi.fn((val: string) => ({ type: "arrayRemove", val })),
}))

// Mock AuthContext
vi.mock("../contexts/AuthContext", () => ({
  useAuth: vi.fn(),
}))

import { useFavorites } from "../hooks/useFavorites"
import { useAuth } from "../contexts/AuthContext"
import { onSnapshot, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore"

/* ---------------------------
   TEST COMPONENT
---------------------------- */

function TestComponent({ onReady }: { onReady: (api: any) => void }) {
  const api = useFavorites()

  useEffect(() => {
    onReady(api)
  }, [api, onReady])

  return null
}

/* ---------------------------
   TESTS
---------------------------- */

describe("useFavorites", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns empty favorites and loading=false when no user is logged in", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
    } as any)

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    expect(apiRef.favorites.size).toBe(0)
    expect(apiRef.loading).toBe(false)
  })

  it("loads favorites from Firestore snapshot when user is logged in", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "user-1" },
    } as any)

    // Simulate onSnapshot calling the callback with favorites data
    vi.mocked(onSnapshot).mockImplementation((_ref: any, callback: any) => {
      callback({
        data: () => ({ favorites: ["recipe-1", "recipe-2"] }),
      })
      return vi.fn() // unsubscribe
    })

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    expect(apiRef.favorites.size).toBe(2)
    expect(apiRef.favorites.has("recipe-1")).toBe(true)
    expect(apiRef.favorites.has("recipe-2")).toBe(true)
    expect(apiRef.loading).toBe(false)
  })

  it("handles empty favorites array from Firestore", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "user-1" },
    } as any)

    vi.mocked(onSnapshot).mockImplementation((_ref: any, callback: any) => {
      callback({
        data: () => ({ favorites: [] }),
      })
      return vi.fn()
    })

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    expect(apiRef.favorites.size).toBe(0)
    expect(apiRef.loading).toBe(false)
  })

  it("handles missing favorites field in Firestore document", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "user-1" },
    } as any)

    vi.mocked(onSnapshot).mockImplementation((_ref: any, callback: any) => {
      callback({
        data: () => ({}), // no favorites field
      })
      return vi.fn()
    })

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    expect(apiRef.favorites.size).toBe(0)
    expect(apiRef.loading).toBe(false)
  })

  it("isFavorite returns true for favorited recipes and false otherwise", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "user-1" },
    } as any)

    vi.mocked(onSnapshot).mockImplementation((_ref: any, callback: any) => {
      callback({
        data: () => ({ favorites: ["recipe-1"] }),
      })
      return vi.fn()
    })

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    expect(apiRef.isFavorite("recipe-1")).toBe(true)
    expect(apiRef.isFavorite("recipe-999")).toBe(false)
  })

  it("toggleFavorite removes a favorited recipe (optimistic update)", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "user-1" },
    } as any)

    vi.mocked(onSnapshot).mockImplementation((_ref: any, callback: any) => {
      callback({
        data: () => ({ favorites: ["recipe-1", "recipe-2"] }),
      })
      return vi.fn()
    })

    vi.mocked(updateDoc).mockResolvedValue(undefined)

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    // Toggle off recipe-1 (currently favorited)
    await act(async () => {
      await apiRef.toggleFavorite("recipe-1")
    })

    expect(updateDoc).toHaveBeenCalledTimes(1)
    expect(arrayRemove).toHaveBeenCalledWith("recipe-1")
  })

  it("toggleFavorite adds a non-favorited recipe (optimistic update)", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "user-1" },
    } as any)

    vi.mocked(onSnapshot).mockImplementation((_ref: any, callback: any) => {
      callback({
        data: () => ({ favorites: ["recipe-1"] }),
      })
      return vi.fn()
    })

    vi.mocked(updateDoc).mockResolvedValue(undefined)

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    // Toggle on recipe-3 (not currently favorited)
    await act(async () => {
      await apiRef.toggleFavorite("recipe-3")
    })

    expect(updateDoc).toHaveBeenCalledTimes(1)
    expect(arrayUnion).toHaveBeenCalledWith("recipe-3")
  })

  it("toggleFavorite does nothing when no user is logged in", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
    } as any)

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    await act(async () => {
      await apiRef.toggleFavorite("recipe-1")
    })

    expect(updateDoc).not.toHaveBeenCalled()
  })

  it("unsubscribes from Firestore on cleanup", async () => {
    const unsubscribeMock = vi.fn()

    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "user-1" },
    } as any)

    vi.mocked(onSnapshot).mockImplementation((_ref: any, callback: any) => {
      callback({
        data: () => ({ favorites: [] }),
      })
      return unsubscribeMock
    })

    let result: any
    await act(async () => {
      result = render(<TestComponent onReady={() => {}} />)
    })

    // Unmount the component to trigger cleanup
    await act(async () => {
      result.unmount()
    })

    expect(unsubscribeMock).toHaveBeenCalled()
  })
})