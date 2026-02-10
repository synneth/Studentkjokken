import { useState, ChangeEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Heart, Search, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { RecipeCard } from "@/features/RecipeCard"
import { Sidebar } from "@/features/Sidebar"
import { PaginationIconsOnly } from "@/features/PaginationIconsOnly"
import { AppHeader } from "@/features/AppHeader"
import { useRecipes } from "@/hooks/useRecipes"






export function Feed() {
  const navigate = useNavigate() // change page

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
  return <p className="p-4 text-center">Loading recipes...</p>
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

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) =>
    setSearchQuery(e.target.value)

  const handlePriceChange = (min: number, max: number) =>
    setSelectedPriceRange([min, max])

  const handleFilterChange = (filter: string) =>
    setSelectedFilters((prev) => ({
      ...prev,
      [filter]: !prev[filter as keyof typeof prev],
    }))

  // Render
  return (
    <div className="flex min-h-screen flex-col">
      {/* HEADER */}
      <AppHeader title="Recipe Feed" activeTab="feed" />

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
          {/* Recipe list */}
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

          {/* Pagination */}
          <PaginationIconsOnly
            page={page}
            rowsPerPage={rowsPerPage}
            totalItems={recipes.length}
            onPageChange={setPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </div>

        {/* Right spacer column */}
        <div className="hidden w-1/12 md:block" />
      </div>
    </div>
  )
}