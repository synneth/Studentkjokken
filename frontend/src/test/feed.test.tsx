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

// Mock useRecipes 
vi.mock("../hooks/useRecipes")
import * as useRecipesModule from "../hooks/useRecipes"
import { Feed } from "../pages/Feed"

// Tests

describe("Feed", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("shows a loading message while recipes are being fetched", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [],
      loading: true,
      error: null,
    })

    render(<Feed />)

    expect(screen.getByText("Loading recipes...")).toBeTruthy()
  })

  it("shows an error message when the fetch fails", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [],
      loading: false,
      error: "Failed to load recipes",
    })

    render(<Feed />)

    expect(screen.getByText("Failed to load recipes")).toBeTruthy()
  })

  it("renders a recipe card for each recipe", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [
        { id: "1", title: "Pasta", userId: "u1", createdAt: null },
        { id: "2", title: "Pizza", userId: "u2", createdAt: null },
      ],
      loading: false,
      error: null,
    })

    render(<Feed />)

    const cards = screen.getAllByTestId("recipe-card")
    expect(cards).toHaveLength(2)
    expect(screen.getByText("Pasta")).toBeTruthy()
    expect(screen.getByText("Pizza")).toBeTruthy()
  })

  it("shows 'No recipes found' when the recipe list is empty", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [],
      loading: false,
      error: null,
    })

    render(<Feed />)

    expect(screen.getByText("No recipes found.")).toBeTruthy()
  })
})