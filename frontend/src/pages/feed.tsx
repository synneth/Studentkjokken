import { useState, ChangeEvent } from "react"

import { RecipeCard } from "@/features/RecipeCard"
import { Sidebar } from "@/features/Sidebar"
import { PaginationIconsOnly } from "@/features/PaginationIconsOnly"
import { AppHeader } from "@/features/AppHeader"
import { useRecipes } from "@/hooks/useRecipes"
import { useFavorites } from "@/hooks/useFavorites"
import { useNavigate } from "react-router-dom"

import { CreateRecipeDialog } from "@/features/CreateRecipeDialog"
import { useTranslation } from "react-i18next"
import type { Category, DietaryPreference } from "@/types/recipe"

export function Feed() {
  const navigate = useNavigate() // change page
  const { t } = useTranslation()

  const { recipes, loading, error } = useRecipes()

  console.log("Recipes from Firestore:", recipes)

  const { favorites, toggleFavorite, isFavorite } = useFavorites()

  // UI state
  const [searchQuery, setSearchQuery] = useState("")
  const [maxBudget, setMaxBudget] = useState(500)
  const [maxPrice, setMaxPrice] = useState(500)
  const [selectedDiets, setSelectedDiets] = useState<DietaryPreference[]>([])
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([])

  // Pagination state
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  if (loading) {
    return <p className="p-4 text-center">{t('loading.recipes')}</p>
  }

  if (error) {
    return <p className="p-4 text-center text-red-500">{error}</p>
  }

  // Filter logic
  const filteredRecipes = recipes.filter((recipe) => {
    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      const matchesSearch =
        recipe.title.toLowerCase().includes(q) ||
        recipe.description.toLowerCase().includes(q)
      if (!matchesSearch) return false
    }

    // Price filter
    if (recipe.price > maxPrice) {
      return false
    }

    // Dietary preference filter
    if (
      selectedDiets.length > 0 &&
      !selectedDiets.some((d) => recipe.dietaryPreferences.includes(d))
    ) {
      return false
    }

    // Category filter
    if (
      selectedCategories.length > 0 &&
      !selectedCategories.includes(recipe.category)
    ) {
      return false
    }

    return true
  })

  // Pagination logic
  const startIndex = (page - 1) * rowsPerPage
  const endIndex = startIndex + rowsPerPage
  const paginatedRecipes = filteredRecipes.slice(startIndex, endIndex)

  // Event handlers
  const handleSearch = (query: string) =>
    setSearchQuery(query)

  const handleMaxPriceChange = (value: number) =>
    setMaxPrice(value)

  const handleMaxBudgetChange = (value: number) => {
    setMaxBudget(value)
    // Reset slider to new ceiling if current max exceeds it
    if (maxPrice > value) setMaxPrice(value)
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* HEADER */}
      <AppHeader />

      {/* MAIN CONTENT ROW */}
      <div className="flex flex-1 flex-col md:flex-row">
        {/* Left Sidebar */}
        <Sidebar
          searchQuery={searchQuery}
          maxBudget={maxBudget}
          maxPrice={maxPrice}
          selectedDiets={selectedDiets}
          selectedCategories={selectedCategories}
          onSearchQueryChange={handleSearch}
          onMaxPriceChange={handleMaxPriceChange}
          onMaxBudgetChange={handleMaxBudgetChange}
          onDietsChange={setSelectedDiets}
          onCategoriesChange={setSelectedCategories}
        />

        {/* Feed Column */}
        <div className="mx-auto flex-1 max-w-2xl space-y-4 p-4">
          <div className="flex flex-col gap-4">
            {paginatedRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onFavoriteToggle={toggleFavorite}
                isFavorite={isFavorite(recipe.id)}
              />
            ))}

            {paginatedRecipes.length === 0 && (
              <p className="text-center text-muted-foreground">
                No recipes found.
              </p>
            )}
          </div>

          <PaginationIconsOnly
            page={page}
            rowsPerPage={rowsPerPage}
            totalItems={filteredRecipes.length}
            onPageChange={setPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </div>

        {/* Right action column */}
        <div className="hidden w-1/5 md:flex md:justify-start md:pt-6 md:pl-2">
          <CreateRecipeDialog
            onCreate={(data) => {
              console.log("Created from Feed:", data)
            }}
          />
        </div>
      </div>
    </div>
  )
}
