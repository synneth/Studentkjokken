// @vitest-environment jsdom
import React, { useEffect } from "react"
import { render, act } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock firebase modules and local firebase wrapper BEFORE importing modules that use them
vi.mock("../lib/firebase", () => ({ db: {}, storage: {} }))
vi.mock("firebase/firestore", () => ({ doc: vi.fn(), updateDoc: vi.fn(), serverTimestamp: vi.fn() }))
vi.mock("firebase/storage", () => ({ ref: vi.fn(), uploadBytes: vi.fn(), getDownloadURL: vi.fn() }))

import * as AuthContext from "../contexts/AuthContext"
import { useUpdateRecipe } from "../hooks/useUpdateRecipe"

import { updateDoc } from "firebase/firestore"
import { uploadBytes, getDownloadURL } from "firebase/storage"

/* ---------------------------
   TEST COMPONENT
---------------------------- */

function TestComponent({ onReady }: { onReady: (api: any) => void }) {
  const api = useUpdateRecipe()

  useEffect(() => {
    onReady(api)
  }, [api, onReady])

  return null
}

/* ---------------------------
   TESTS
---------------------------- */

describe("useUpdateRecipe", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("sets error when user is not logged in", async () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({ user: null } as any)

    let apiRef: any = null
    render(<TestComponent onReady={(api) => (apiRef = api)} />)

    await act(async () => {
      await apiRef.updateRecipe("recipe-123", {
        title: "Updated Test",
        description: "Updated Desc",
        instructions: "Updated Steps",
        price: 15,
        category: "Dinner",
        dietaryPreferences: [],
        ingredients: [],
      })
    })

    expect(apiRef.error).toBeTruthy()
    expect(updateDoc).not.toHaveBeenCalled()
  })

  it("uploads new image and updates recipe when user exists", async () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      user: { uid: "user-123" },
    } as any)

    ;(updateDoc as any).mockResolvedValue({})
    ;(uploadBytes as any).mockResolvedValue({})
    ;(getDownloadURL as any).mockResolvedValue(
      "https://example.com/new-image.png"
    )

    let apiRef: any = null
    render(<TestComponent onReady={(api) => (apiRef = api)} />)

    const file = new File(["img"], "updated.png", { type: "image/png" })

    await act(async () => {
      await apiRef.updateRecipe(
        "recipe-123",
        {
          title: "Updated Test",
          description: "Updated Desc",
          instructions: "Updated Steps",
          imageURL: "https://example.com/old-image.png",
          price: 15,
          category: "Dinner",
          dietaryPreferences: ["Vegan"],
          ingredients: [{ name: "Tomato", amount: "2", unit: "stk" }],
        },
        file
      )
    })

    expect(uploadBytes).toHaveBeenCalled()
    expect(getDownloadURL).toHaveBeenCalled()
    expect(updateDoc).toHaveBeenCalled()
    expect(apiRef.success).toBe(true)
    expect(apiRef.error).toBeNull()
  })

  it("updates recipe without uploading new image when no file provided", async () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      user: { uid: "user-123" },
    } as any)

    ;(updateDoc as any).mockResolvedValue({})

    let apiRef: any = null
    render(<TestComponent onReady={(api) => (apiRef = api)} />)

    await act(async () => {
      await apiRef.updateRecipe("recipe-123", {
        title: "Updated Test",
        description: "Updated Desc",
        instructions: "Updated Steps",
        imageURL: "https://example.com/existing-image.png",
        price: 20,
        category: "Breakfast",
        dietaryPreferences: [],
        ingredients: [{ name: "Egg", amount: "3", unit: "stk" }],
      })
    })

    expect(uploadBytes).not.toHaveBeenCalled()
    expect(getDownloadURL).not.toHaveBeenCalled()
    expect(updateDoc).toHaveBeenCalled()
    expect(apiRef.success).toBe(true)
    expect(apiRef.error).toBeNull()
  })

  it("handles error when updateDoc fails", async () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      user: { uid: "user-123" },
    } as any)

    const errorMessage = "Failed to update document"
    ;(updateDoc as any).mockRejectedValue(new Error(errorMessage))

    let apiRef: any = null
    render(<TestComponent onReady={(api) => (apiRef = api)} />)

    await act(async () => {
      await apiRef.updateRecipe("recipe-123", {
        title: "Test",
        description: "Desc",
        instructions: "Steps",
        imageURL: "https://example.com/image.png",
        price: 10,
        category: "Lunch",
        dietaryPreferences: [],
        ingredients: [],
      })
    })

    expect(apiRef.error).toBe(errorMessage)
    expect(apiRef.success).toBe(false)
    expect(apiRef.loading).toBe(false)
  })
})
