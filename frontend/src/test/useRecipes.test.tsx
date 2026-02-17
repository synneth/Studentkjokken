// @vitest-environment jsdom
import React, { useEffect } from "react"
import { render, act } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock firebase modules BEFORE importing modules that use them
vi.mock("../lib/firebase", () => ({ db: {} }))
vi.mock("firebase/firestore", () => ({
  collection: vi.fn(),
  getDocs: vi.fn(),
}))

import { useRecipes } from "../hooks/useRecipes"
import { getDocs } from "firebase/firestore"

/* ---------------------------
   TEST COMPONENT
---------------------------- */

function TestComponent({ onReady }: { onReady: (api: any) => void }) {
  const api = useRecipes()

  useEffect(() => {
    onReady(api)
  }, [api, onReady])

  return null
}

/* ---------------------------
   TESTS
---------------------------- */

describe("useRecipes", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("returns recipes successfully from Firestore", async () => {
    const mockRecipes = [
      { id: "1", title: "Pasta", userId: "user-1", createdAt: null },
      { id: "2", title: "Pizza", userId: "user-2", createdAt: null },
    ]

    // Fake the Firestore snapshot response
    ;(getDocs as any).mockResolvedValue({
      docs: mockRecipes.map((r) => ({
        id: r.id,
        data: () => ({ title: r.title, userId: r.userId, createdAt: r.createdAt }),
      })),
    })

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    expect(apiRef.recipes).toHaveLength(2)
    expect(apiRef.recipes[0].title).toBe("Pasta")
    expect(apiRef.recipes[1].title).toBe("Pizza")
    expect(apiRef.loading).toBe(false)
    expect(apiRef.error).toBeNull()
  })

  it("sets error when Firestore fetch fails", async () => {
    // Simulate a Firestore failure
    ;(getDocs as any).mockRejectedValue(new Error("Firestore error"))

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    expect(apiRef.error).toBe("Failed to load recipes")
    expect(apiRef.recipes).toHaveLength(0)
    expect(apiRef.loading).toBe(false)
  })

  it("returns an empty array when there are no recipes", async () => {
    // Simulate an empty Firestore collection
    ;(getDocs as any).mockResolvedValue({ docs: [] })

    let apiRef: any = null
    await act(async () => {
      render(<TestComponent onReady={(api) => (apiRef = api)} />)
    })

    expect(apiRef.recipes).toHaveLength(0)
    expect(apiRef.loading).toBe(false)
    expect(apiRef.error).toBeNull()
  })
})