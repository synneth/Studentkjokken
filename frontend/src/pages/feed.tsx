import { useState, ChangeEvent } from "react"

import { RecipeCard } from "@/features/RecipeCard"
import { Sidebar } from "@/features/Sidebar"
import { PaginationIconsOnly } from "@/features/PaginationIconsOnly"
import { AppHeader } from "@/features/AppHeader"
import { useRecipes } from "@/hooks/useRecipes"
import { useNavigate } from "react-router-dom"

import { CreateRecipeDialog } from "@/features/CreateRecipeDialog"
import { useTranslation } from "react-i18next"

export function Feed() {
  const navigate = useNavigate() // change page
  const { t } = useTranslation()

  const { recipes, loading, error } = useRecipes()

  console.log("Recipes from Firestore:", recipes)

  // UI state
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedPriceRange, setSelectedPriceRange] =
    useState<[number, number]>([0, 50])
  const [selectedFilters, setSelectedFilters] = useState({
    vegetarian: false,
    glutenFree: false,
    dairyFree: false,
  })

  // Pagination state
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  if (loading) {
    return <p className="p-4 text-center">{t('loading.recipes')}</p>
  }

  if (error) {
    return <p className="p-4 text-center text-red-500">{error}</p>
  }


  // Pagination logic
  const startIndex = (page - 1) * rowsPerPage
  const endIndex = startIndex + rowsPerPage
  const paginatedRecipes = recipes.slice(startIndex, endIndex)

  // Event handlers
  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleSearch = (query: string) =>
    setSearchQuery(query)

  const handlePriceChange = (min: number, max: number) =>
    setSelectedPriceRange([min, max])

  const handleFilterChange = (filter: string) =>
    setSelectedFilters((prev) => ({
      ...prev,
      [filter]: !prev[filter as keyof typeof prev],
    }))

  return (
    <div className="flex min-h-screen flex-col">
      {/* HEADER */}
      <AppHeader />

      {/* MAIN CONTENT ROW */}
      <div className="flex flex-1 flex-col md:flex-row">
        {/* Left Sidebar */}
        <Sidebar
          searchQuery={searchQuery}
          selectedPriceRange={selectedPriceRange}
          selectedFilters={selectedFilters}
          onSearchQueryChange={handleSearch}
          onPriceRangeChange={handlePriceChange}
          onFilterChange={handleFilterChange}
        />

        {/* Feed Column */}
        <div className="mx-auto flex-1 max-w-2xl space-y-4 p-4">
          <div className="flex flex-col gap-4">
            {paginatedRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onFavoriteToggle={toggleFavorite}
                isFavorite={favorites.has(recipe.id)}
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
            totalItems={recipes.length}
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
