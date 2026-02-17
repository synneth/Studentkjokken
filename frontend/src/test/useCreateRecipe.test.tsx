import React, { useEffect } from "react"
import { render, act } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"

import * as AuthContext from "@/contexts/AuthContext"
import * as firestore from "firebase/firestore"
import * as storage from "firebase/storage"

import { useCreateRecipe } from "@/hooks/useCreateRecipe"

function TestComponent({ onReady }: { onReady: (api: any) => void }) {
	const api = useCreateRecipe()
	useEffect(() => {
		onReady(api)
	}, [api, onReady])
	return null
}

describe("useCreateRecipe", () => {
	beforeEach(() => {
		vi.resetAllMocks()
	})

	it("sets error when there is no user", async () => {
		vi.spyOn(AuthContext, "useAuth").mockReturnValue({ user: null } as any)

		let apiRef: any = null
		render(<TestComponent onReady={(api) => (apiRef = api)} />)

		await act(async () => {
			await apiRef.createRecipe({
				title: "T",
				description: "D",
				price: 1,
				category: "Breakfast",
				dietaryPreferences: [],
				ingredients: [],
			})
		})

		expect(apiRef.error).toBeTruthy()
		expect(firestore.addDoc).not.toHaveBeenCalled()
	})

	it("uploads image (if provided) and adds a recipe document on success", async () => {
		vi.spyOn(AuthContext, "useAuth").mockReturnValue({ user: { uid: "user-123" } } as any)

		const addDocMock = vi.spyOn(firestore, "addDoc").mockResolvedValue({} as any)
		const uploadBytesMock = vi.spyOn(storage, "uploadBytes").mockResolvedValue({} as any)
		const getDownloadURLMock = vi.spyOn(storage, "getDownloadURL").mockResolvedValue("https://example.com/image.png")

		let apiRef: any = null
		render(<TestComponent onReady={(api) => (apiRef = api)} />)

		const fakeFile = new File(["content"], "pic.png", { type: "image/png" })

		await act(async () => {
			await apiRef.createRecipe({
				title: "T",
				description: "D",
				price: 1,
				category: "Lunch",
				dietaryPreferences: [],
				ingredients: [],
			}, fakeFile)
		})

		expect(uploadBytesMock).toHaveBeenCalled()
		expect(getDownloadURLMock).toHaveBeenCalled()
		expect(addDocMock).toHaveBeenCalled()
		expect(apiRef.success).toBe(true)
		expect(apiRef.error).toBeNull()
	})
})
