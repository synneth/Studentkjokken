import React, { useEffect } from "react"
import { render, act } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"

import * as AuthContext from "@/contexts/AuthContext"
import { useCreateRecipe } from "@/hooks/useCreateRecipe"

/* ---------------------------
   MOCKS
---------------------------- */

vi.mock("firebase/firestore", () => ({
  addDoc: vi.fn(),
  collection: vi.fn(),
  serverTimestamp: vi.fn(),
}))

vi.mock("firebase/storage", () => ({
  ref: vi.fn(),
  uploadBytes: vi.fn(),
  getDownloadURL: vi.fn(),
}))

import { addDoc } from "firebase/firestore"
import { uploadBytes, getDownloadURL } from "firebase/storage"

/* ---------------------------
   TEST COMPONENT
---------------------------- */

function TestComponent({ onReady }: { onReady: (api: any) => void }) {
  const api = useCreateRecipe()

  useEffect(() => {
    onReady(api)
  }, [api, onReady])

  return null
}

/* ---------------------------
   TESTS
---------------------------- */

describe("useCreateRecipe", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("sets error when there is no user", async () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({ user: null } as any)

    let apiRef: any = null
    render(<TestComponent onReady={(api) => (apiRef = api)} />)

    await act(async () => {
      await apiRef.createRecipe({
        title: "Test",
        description: "Desc",
        price: 10,
        category: "Breakfast",
        dietaryPreferences: [],
        ingredients: [],
      })
    })

    expect(apiRef.error).toBeTruthy()
    expect(addDoc).not.toHaveBeenCalled()
  })

  it("uploads image and creates recipe when user exists", async () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      user: { uid: "user-123" },
    } as any)

    ;(addDoc as any).mockResolvedValue({})
    ;(uploadBytes as any).mockResolvedValue({})
    ;(getDownloadURL as any).mockResolvedValue(
      "https://example.com/image.png"
    )

    let apiRef: any = null
    render(<TestComponent onReady={(api) => (apiRef = api)} />)

    const fakeFile = new File(["image"], "test.png", {
      type: "image/png",
    })

    await act(async () => {
      await apiRef.createRecipe(
        {
          title: "Test",
          description: "Desc",
          price: 10,
          category: "Lunch",
          dietaryPreferences: [],
          ingredients: [],
        },
        fakeFile
      )
    })

    expect(uploadBytes).toHaveBeenCalled()
    expect(getDownloadURL).toHaveBeenCalled()
    expect(addDoc).toHaveBeenCalled()
    expect(apiRef.success).toBe(true)
    expect(apiRef.error).toBeNull()
  })
})
