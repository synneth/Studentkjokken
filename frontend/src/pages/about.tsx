import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Heart, Search, User } from "lucide-react"
import { RecipeCard } from "@/features/RecipeCard"
import { Sidebar } from "@/features/Sidebar"

// Example recipes
const recipes = [
  {
    id: "1",
    title: "Creamy Garlic Pasta",
    description:
      "A rich and creamy garlic pasta made with parmesan, butter, and a hint of lemon for balance.",
    image: "pasta.jpg",
    rating: 4.5,
  },
  {
    id: "2",
    title: "Honey Glazed Salmon",
    description:
      "Pan-seared salmon glazed with honey, soy sauce, and garlic. Perfect for weeknight dinners.",
    image: "salmon.jpg",
    rating: 5,
  },
  {
    id: "3",
    title: "Avocado Toast Deluxe",
    description:
      "Crispy sourdough topped with smashed avocado, chili flakes, olive oil, and a soft egg.",
    image: "avocado-toast.jpg",
    rating: 4,
  },
]

export function About() {
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedPriceRange, setSelectedPriceRange] = useState<[number, number]>([0, 50])
  const [selectedFilters, setSelectedFilters] = useState({
    vegetarian: false,
    glutenFree: false,
    dairyFree: false,
  })

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)
  const handlePriceChange = (min: number, max: number) => setSelectedPriceRange([min, max])
  const handleFilterChange = (filter: string) =>
    setSelectedFilters((prev) => ({ ...prev, [filter]: !prev[filter] }))

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      {/* Left Sidebar */}
      <Sidebar
        searchQuery={searchQuery}
        selectedPriceRange={selectedPriceRange}
        selectedFilters={selectedFilters}
        onSearchQueryChange={handleSearch}
        onPriceRangeChange={handlePriceChange}
        onFilterChange={handleFilterChange}
      />

      {/* Middle Feed */}
      <div className="flex-1 max-w-2xl mx-auto p-4 space-y-4">
        {/* Header and Top Buttons */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-4xl font-bold">Recipe Feed</h1>
          <div className="flex space-x-4">
            <Button variant="outline" size="lg">
              <Search className="mr-2" /> Feed
            </Button>
            <Button variant="outline" size="lg">
              <Heart className="mr-2" /> Favorites
            </Button>
            <Button variant="outline" size="lg">
              <User className="mr-2" /> Profile
            </Button>
          </div>
        </div>

        {/* Vertical List of Recipes */}
        <div className="flex flex-col gap-4">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onFavoriteToggle={toggleFavorite}
              isFavorite={favorites.has(recipe.id)}
            />
          ))}
        </div>
      </div>

      {/* Right Empty Column */}
      <div className="w-1/12 hidden md:block"></div>
    </div>
  )
}