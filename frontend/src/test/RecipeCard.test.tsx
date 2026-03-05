// @vitest-environment jsdom
import React from "react"
import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock navigate
vi.mock("react-router-dom", () => ({
    useNavigate: () => vi.fn(),
}))

// Mock Auth
vi.mock("../contexts/AuthContext", () => ({
    useAuth: vi.fn(),
}))

// Mock delete hook
vi.mock("../hooks/useDeleteRecipe", () => ({
    useDeleteRecipe: vi.fn(),
}))

import { RecipeCard } from "../features/RecipeCard"
import { useAuth } from "../contexts/AuthContext"
import { useDeleteRecipe } from "../hooks/useDeleteRecipe"
import type { Recipe } from "../types/recipe"

describe("RecipeCard - Delete", () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    const recipe: Recipe = {
        id: "1",
        title: "Pasta",
        description: "Nice pasta",
        instructions: "Cook pasta",
        userId: "user-1",
        createdAt: null,
        price: 100,
        category: "Dinner",
        dietaryPreferences: [],
        ingredients: [],
        rating: 4,
    }

    it("shows delete button if user is creator", () => {
        vi.mocked(useAuth).mockReturnValue({
            user: { uid: "user-1" },
            isAdmin: false,
            isOwner: false,
        } as any)

        vi.mocked(useDeleteRecipe).mockReturnValue({
            deleteRecipe: vi.fn(),
            loading: false,
        } as any)

        render(
            <RecipeCard recipe={recipe} onFavoriteToggle={vi.fn()} isFavorite={false} />
        )

        expect(screen.getByTestId("delete-button")).toBeTruthy()
    })

    it("calls deleteRecipe when confirmed", async () => {
        const deleteMock = vi.fn()

        vi.mocked(useAuth).mockReturnValue({
            user: { uid: "user-1" },
            isAdmin: false,
            isOwner: false,
        } as any)

        vi.mocked(useDeleteRecipe).mockReturnValue({
            deleteRecipe: deleteMock,
            loading: false,
        } as any)

        // Mock window.confirm to return true (user confirms delete)
        vi.spyOn(window, "confirm").mockImplementation(() => true)

        render(
            <RecipeCard recipe={recipe} onFavoriteToggle={vi.fn()} isFavorite={false} />
        )

        const deleteButton = screen.getByTestId("delete-button")
        fireEvent.click(deleteButton)

        // Wait for the async delete function to complete
        await expect(deleteMock).toHaveBeenCalledWith("1")
    })

    it("does not call deleteRecipe if confirm is cancelled", async () => {
        const deleteMock = vi.fn()

        vi.mocked(useAuth).mockReturnValue({
            user: { uid: "user-1" },
            isAdmin: false,
            isOwner: false,
        } as any)

        vi.mocked(useDeleteRecipe).mockReturnValue({
            deleteRecipe: deleteMock,
            loading: false,
        } as any)

        // Mock window.confirm to return false (user cancels delete)
        vi.spyOn(window, "confirm").mockImplementation(() => false)

        render(
            <RecipeCard recipe={recipe} onFavoriteToggle={vi.fn()} isFavorite={false} />
        )

        const deleteButton = screen.getByTestId("delete-button")
        fireEvent.click(deleteButton)

        // Ensure deleteRecipe is not called when the user cancels
        expect(deleteMock).not.toHaveBeenCalled()
    })
})