// @vitest-environment jsdom
import React, { useEffect } from "react"
import { render, act } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"


//   MOCKS

// Mock Firebase
vi.mock("../lib/firebase", () => ({
    db: {},
    storage: {},
}))

vi.mock("firebase/firestore", () => ({
    doc: vi.fn(),
    getDoc: vi.fn(),
    deleteDoc: vi.fn(),
}))

vi.mock("firebase/storage", () => ({
    ref: vi.fn(),
    deleteObject: vi.fn(),
}))

// Mock Auth
vi.mock("../contexts/AuthContext", () => ({
    useAuth: vi.fn(),
}))

import { useDeleteRecipe } from "../hooks/useDeleteRecipe"
import { getDoc, deleteDoc } from "firebase/firestore"
import { deleteObject } from "firebase/storage"
import { useAuth } from "../contexts/AuthContext"


// TEST COMPONENT

function TestComponent({ onReady }: { onReady: (api: any) => void }) {
    const api = useDeleteRecipe()

    useEffect(() => {
        onReady(api)
    }, [api, onReady])

    return null
}


//   TESTS

describe("useDeleteRecipe", () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    // TEST 1
    it("sets error if user is not logged in", async () => {
        vi.mocked(useAuth).mockReturnValue({
            user: null,
            isAdmin: false,
            isOwner: false,
        } as any)

        let api: any

        await act(async () => {
            render(<TestComponent onReady={(a) => (api = a)} />)
        })

        await act(async () => {
            await api.deleteRecipe("123")
        })

        expect(api.error).toBe("Du må være logget inn for å slette en oppskrift")
    })

    // TEST 2
    it("deletes recipe if user is creator", async () => {
        vi.mocked(useAuth).mockReturnValue({
            user: { uid: "user-1" },
            isAdmin: false,
            isOwner: false,
        } as any)

            ; (getDoc as any).mockResolvedValue({
                exists: () => true,
                data: () => ({
                    userId: "user-1",
                    imageURL: "some-path.jpg",
                }),
            })

            ; (deleteDoc as any).mockResolvedValue(undefined)
            ; (deleteObject as any).mockResolvedValue(undefined)

        let api: any

        await act(async () => {
            render(<TestComponent onReady={(a) => (api = a)} />)
        })

        await act(async () => {
            await api.deleteRecipe("123")
        })

        expect(deleteDoc).toHaveBeenCalled()
        expect(api.success).toBe(true)
        expect(api.error).toBeNull()
    })

    // TEST 3
    it("allows admin to delete", async () => {
        vi.mocked(useAuth).mockReturnValue({
            user: { uid: "other-user" },
            isAdmin: true,
            isOwner: false,
        } as any)

            ; (getDoc as any).mockResolvedValue({
                exists: () => true,
                data: () => ({
                    userId: "user-1",
                }),
            })

            ; (deleteDoc as any).mockResolvedValue(undefined)

        let api: any

        await act(async () => {
            render(<TestComponent onReady={(a) => (api = a)} />)
        })

        await act(async () => {
            await api.deleteRecipe("123")
        })

        expect(deleteDoc).toHaveBeenCalled()
        expect(api.success).toBe(true)
    })

    // TEST 4
    it("sets error if user is not authorized", async () => {
        vi.mocked(useAuth).mockReturnValue({
            user: { uid: "user-2" },
            isAdmin: false,
            isOwner: false,
        } as any)

            ; (getDoc as any).mockResolvedValue({
                exists: () => true,
                data: () => ({
                    userId: "user-1",
                }),
            })

        let api: any

        await act(async () => {
            render(<TestComponent onReady={(a) => (api = a)} />)
        })

        await act(async () => {
            await api.deleteRecipe("123")
        })

        expect(api.error).toBe("Du har ikke tilgang til å slette denne oppskriften")
        expect(deleteDoc).not.toHaveBeenCalled()
    })

    // TEST 5
    it("continues deleting even if image deletion fails", async () => {
        vi.mocked(useAuth).mockReturnValue({
            user: { uid: "user-1" },
            isAdmin: false,
            isOwner: false,
        } as any)

            ; (getDoc as any).mockResolvedValue({
                exists: () => true,
                data: () => ({
                    userId: "user-1",
                    imageURL: "some-path.jpg",
                }),
            })

            ; (deleteObject as any).mockRejectedValue(new Error("Storage error"))
            ; (deleteDoc as any).mockResolvedValue(undefined)

        let api: any

        await act(async () => {
            render(<TestComponent onReady={(a) => (api = a)} />)
        })

        await act(async () => {
            await api.deleteRecipe("123")
        })

        expect(deleteDoc).toHaveBeenCalled()
        expect(api.success).toBe(true)
    })
})