// @vitest-environment jsdom
import React from "react"
import { render, screen } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock firebase
vi.mock("../lib/firebase", () => ({ db: {} }))
vi.mock("firebase/firestore", () => ({
  collection: vi.fn(),
  getDocs: vi.fn(),
}))

// Mock react-router-dom
vi.mock("react-router-dom", () => ({
  useNavigate: () => vi.fn(),
}))

// Mock child components
vi.mock("../features/AppHeader", () => ({
  AppHeader: () => <div data-testid="app-header" />,
}))

vi.mock("../features/Sidebar", () => ({
  Sidebar: () => <div data-testid="sidebar" />,
}))

vi.mock("../features/PaginationIconsOnly", () => ({
  PaginationIconsOnly: () => <div data-testid="pagination" />,
}))

vi.mock("../features/CreateRecipeDialog", () => ({
  CreateRecipeDialog: () => <div data-testid="create-recipe-dialog" />,
}))

vi.mock("../features/RecipeCard", () => ({
  RecipeCard: ({ recipe }: { recipe: any }) => (
    <div data-testid="recipe-card">{recipe.title}</div>
  ),
}))

// Mock useFavorites (depends on AuthContext)
vi.mock("../hooks/useFavorites", () => ({
  useFavorites: () => ({
    favorites: [],
    toggleFavorite: vi.fn(),
    isFavorite: vi.fn(() => false),
  }),
}))

// Mock useRecipes
vi.mock("../hooks/useRecipes")
import * as useRecipesModule from "../hooks/useRecipes"

import { Feed } from "../pages/Feed"
import type { Recipe } from "../types/recipe"

describe("Feed", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const baseRecipe: Recipe = {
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

  it("shows an error message when the fetch fails", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [],
      error: "Failed to load recipes",
    } as any)

    render(<Feed />)

    expect(screen.getByText("Failed to load recipes")).toBeTruthy()
  })

  it("renders a recipe card for each recipe", () => {
    const recipes: Recipe[] = [
      baseRecipe,
      { ...baseRecipe, id: "2", title: "Pizza" },
    ]

    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes,
      error: null,
    } as any)

    render(<Feed />)

    const cards = screen.getAllByTestId("recipe-card")
    expect(cards).toHaveLength(2)

    expect(screen.getByText("Pasta")).toBeTruthy()
    expect(screen.getByText("Pizza")).toBeTruthy()
  })

  it("shows 'No recipes found' when the recipe list is empty", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [],
      error: null,
    } as any)

    render(<Feed />)

    expect(screen.getByText("No recipes found.")).toBeTruthy()
  })
})