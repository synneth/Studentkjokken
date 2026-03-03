// @vitest-environment jsdom
import React from "react"
import { render, screen } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock firebase
vi.mock("../lib/firebase", () => ({ db: {} }))
vi.mock("firebase/firestore", () => ({
  collection: vi.fn(),
  getDocs: vi.fn(),
  doc: vi.fn(),
  onSnapshot: vi.fn(),
  updateDoc: vi.fn(),
  arrayUnion: vi.fn(),
  arrayRemove: vi.fn(),
}))

// Mock react-router-dom
vi.mock("react-router-dom", () => ({
  useNavigate: () => vi.fn(),
}))

// Mock child components
vi.mock("../features/AppHeader", () => ({
  AppHeader: () => <div data-testid="app-header" />,
}))
vi.mock("../features/PaginationIconsOnly", () => ({
  PaginationIconsOnly: () => <div data-testid="pagination" />,
}))
vi.mock("../features/RecipeCard", () => ({
  RecipeCard: ({ recipe }: { recipe: any }) => (
    <div data-testid="recipe-card">{recipe.title}</div>
  ),
}))

// Mock hooks
vi.mock("../hooks/useRecipes")
vi.mock("../hooks/useFavorites")

import * as useRecipesModule from "../hooks/useRecipes"
import * as useFavoritesModule from "../hooks/useFavorites"
import { Favorites } from "../pages/favorites"

describe("Favorites", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("shows a loading message while recipes are loading", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [],
      loading: true,
      error: null,
    })
    vi.mocked(useFavoritesModule.useFavorites).mockReturnValue({
      favorites: new Set(),
      toggleFavorite: vi.fn(),
      isFavorite: vi.fn().mockReturnValue(false),
      loading: false,
    })

    render(<Favorites />)

    expect(screen.getByText("Loading favorites...")).toBeTruthy()
  })

  it("shows a loading message while favorites are loading", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [],
      loading: false,
      error: null,
    })
    vi.mocked(useFavoritesModule.useFavorites).mockReturnValue({
      favorites: new Set(),
      toggleFavorite: vi.fn(),
      isFavorite: vi.fn().mockReturnValue(false),
      loading: true,
    })

    render(<Favorites />)

    expect(screen.getByText("Loading favorites...")).toBeTruthy()
  })

  it("shows empty message when user has no favorites", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [
        { id: "1", title: "Pasta", userId: "u1", createdAt: null },
      ] as any,
      loading: false,
      error: null,
    })
    vi.mocked(useFavoritesModule.useFavorites).mockReturnValue({
      favorites: new Set(),
      toggleFavorite: vi.fn(),
      isFavorite: vi.fn().mockReturnValue(false),
      loading: false,
    })

    render(<Favorites />)

    expect(
      screen.getByText("You haven't favorited any recipes yet.")
    ).toBeTruthy()
  })

  it("renders recipe cards for favorited recipes only", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [
        { id: "1", title: "Pasta", userId: "u1", createdAt: null },
        { id: "2", title: "Pizza", userId: "u2", createdAt: null },
        { id: "3", title: "Salad", userId: "u3", createdAt: null },
      ] as any,
      loading: false,
      error: null,
    })
    vi.mocked(useFavoritesModule.useFavorites).mockReturnValue({
      favorites: new Set(["1", "3"]),
      toggleFavorite: vi.fn(),
      isFavorite: vi.fn((id: string) => ["1", "3"].includes(id)),
      loading: false,
    })

    render(<Favorites />)

    const cards = screen.getAllByTestId("recipe-card")
    expect(cards).toHaveLength(2)
    expect(screen.getByText("Pasta")).toBeTruthy()
    expect(screen.getByText("Salad")).toBeTruthy()
    expect(screen.queryByText("Pizza")).toBeNull()
  })

  it("renders pagination when there are favorited recipes", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [
        { id: "1", title: "Pasta", userId: "u1", createdAt: null },
      ] as any,
      loading: false,
      error: null,
    })
    vi.mocked(useFavoritesModule.useFavorites).mockReturnValue({
      favorites: new Set(["1"]),
      toggleFavorite: vi.fn(),
      isFavorite: vi.fn().mockReturnValue(true),
      loading: false,
    })

    render(<Favorites />)

    expect(screen.getByTestId("pagination")).toBeTruthy()
  })

  it("does not render pagination when there are no favorited recipes", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [],
      loading: false,
      error: null,
    })
    vi.mocked(useFavoritesModule.useFavorites).mockReturnValue({
      favorites: new Set(),
      toggleFavorite: vi.fn(),
      isFavorite: vi.fn().mockReturnValue(false),
      loading: false,
    })

    render(<Favorites />)

    expect(screen.queryByTestId("pagination")).toBeNull()
  })

  it("renders the header and title", () => {
    vi.mocked(useRecipesModule.useRecipes).mockReturnValue({
      recipes: [],
      loading: false,
      error: null,
    })
    vi.mocked(useFavoritesModule.useFavorites).mockReturnValue({
      favorites: new Set(),
      toggleFavorite: vi.fn(),
      isFavorite: vi.fn().mockReturnValue(false),
      loading: false,
    })

    render(<Favorites />)

    expect(screen.getByTestId("app-header")).toBeTruthy()
    expect(screen.getByText("Dine favoritter")).toBeTruthy()
  })
})