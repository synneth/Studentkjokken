import { useState } from "react"
import { AppHeader } from "@/features/AppHeader"
import { RecipeCard } from "@/features/RecipeCard"
import { PaginationIconsOnly } from "@/features/PaginationIconsOnly"
import { useFavorites } from "@/hooks/useFavorites"
import { useRecipes } from "@/hooks/useRecipes"
import { useTranslation } from "react-i18next"

export function Favorites() {
  const { t } = useTranslation()
  const { recipes, loading: recipesLoading } = useRecipes()
  const { favorites, toggleFavorite, isFavorite, loading: favoritesLoading } = useFavorites()

  // Pagination state
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  const loading = recipesLoading || favoritesLoading

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <AppHeader />
        <p className="p-4 text-center">{t('favorites.loadingFavorites')}</p>
      </div>
    )
  }

  // Filter recipes to only favorited ones (also handles deleted recipes automatically)
  const favoriteRecipes = recipes.filter((recipe) => favorites.has(recipe.id))

  // Pagination logic
  const startIndex = (page - 1) * rowsPerPage
  const endIndex = startIndex + rowsPerPage
  const paginatedRecipes = favoriteRecipes.slice(startIndex, endIndex)

  return (
    <div className="flex min-h-screen flex-col">
      {/* HEADER */}
      <AppHeader />

      {/* MAIN CONTENT */}
      <div className="mx-auto w-full max-w-2xl space-y-4 p-4">
        <h1 className="text-2xl font-bold">{t('favorites.yourFavorites')}</h1>

        <div className="flex flex-col gap-4">
          {paginatedRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onFavoriteToggle={toggleFavorite}
              isFavorite={isFavorite(recipe.id)}
            />
          ))}

          {favoriteRecipes.length === 0 && (
            <p className="text-center text-muted-foreground">
              You haven't favorited any recipes yet.
            </p>
          )}
        </div>

        {favoriteRecipes.length > 0 && (
          <PaginationIconsOnly
            page={page}
            rowsPerPage={rowsPerPage}
            totalItems={favoriteRecipes.length}
            onPageChange={setPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        )}
      </div>
    </div>
  )
}

