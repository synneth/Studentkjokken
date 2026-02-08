import { useState, ChangeEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Heart, Search, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { RecipeCard } from "@/features/RecipeCard"
import { Sidebar } from "@/features/Sidebar"
import { PaginationIconsOnly } from "@/features/PaginationIconsOnly"
import { AppHeader } from "@/features/AppHeader"


// Mock recipe data (replace with API later)

// const recipes = [
//   {
//     id: "1",
//     title: "Creamy Garlic Pasta",
//     description:
//       "A rich and creamy garlic pasta made with parmesan, butter, and a hint of lemon for balance.",
//     image: "pasta.jpg",
//     rating: 4.5,
//   },
//   {
//     id: "2",
//     title: "Honey Glazed Salmon",
//     description:
//       "Pan-seared salmon glazed with honey, soy sauce, and garlic. Perfect for weeknight dinners.",
//     image: "salmon.jpg",
//     rating: 5,
//   },
//   {
//     id: "3",
//     title: "Avocado Toast Deluxe",
//     description:
//       "Crispy sourdough topped with smashed avocado, chili flakes, olive oil, and a soft egg.",
//     image: "avocado-toast.jpg",
//     rating: 4,
//   },
// add more to see pagination in action
// ]
const recipes = Array.from({ length: 120 }, (_, i) => ({
  id: String(i + 1),
  title: `Mock Recipe ${i + 1}`,
  description: "A delicious mock recipe used for pagination testing.",
  image: "placeholder.jpg",
  rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
}))


export function Feed() {
  const navigate = useNavigate() // change page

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