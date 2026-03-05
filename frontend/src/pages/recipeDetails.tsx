import { useParams } from "react-router-dom"
import { useRecipes } from "@/hooks/useRecipes"
import { useState } from "react"
import { Heart } from "lucide-react"
import { AppHeader } from "@/features/AppHeader"
import { Button } from "@/components/ui/button"
import { CommentsSection } from "@/features/CommentsSection"
import { useTranslation } from "react-i18next"
import { StarRating } from "@/components/StarRating"
import { useRatings } from "@/hooks/useRatings"
import { useUser } from "@/hooks/useUser"

export function RecipeDetails() {
  const { id } = useParams()
  const { recipes, loading, error } = useRecipes()
  const [favorite, setFavorite] = useState(false)
  const { t } = useTranslation()

  if (loading) return <p className="p-4">{t('loading.recipe')}</p>
  if (error) return <p className="p-4 text-red-500">{error}</p>

  const recipe = recipes.find((r) => r.id === id)
  if (!recipe) return <p className="p-4">Recipe not found</p>

  return <RecipeDetailsContent recipe={recipe} favorite={favorite} setFavorite={setFavorite} />
}

function RecipeDetailsContent({ recipe, favorite, setFavorite }: any) {
  const { average, count, userRating, setRating } = useRatings(recipe.id)
  const { userData } = useUser(recipe.userId)
  const { t } = useTranslation()

  const handleRate = async (rating: number) => {
    try {
      await setRating(rating)
    } catch (error) {
      console.error("Failed to rate recipe:", error)
    }
  }

  return (
    <>
      <AppHeader />

      <div className="max-w-3xl mx-auto p-6 space-y-5">
        {/* Image + Favorite */}
        {recipe.imageURL && (
          <div className="flex justify-center">
            <div className="grid grid-cols-[1fr_auto] items-start gap-3 w-full max-w-md">
              <img
                src={recipe.imageURL}
                alt={recipe.title}
                className="w-full h-auto rounded-lg"
              />

              <Button
                variant="ghost"
                size="icon"
                className="mt-1 hover:bg-emerald-50"
                onClick={() => setFavorite((f) => !f)}
                aria-label="Toggle favorite"
              >
                <Heart
                  className={`h-6 w-6 ${
                    favorite ? "fill-red-500 text-red-500" : "text-emerald-900"
                  }`}
                />
              </Button>
            </div>
          </div>
        )}

        {/* Rating right under image */}
        <StarRating
          rating={average}
          count={count}
          userRating={userRating}
          onRate={handleRate}
          interactive={true}
          size="md"
          showCount={true}
          showUserRating={true}
        />

        {/* Title under rating */}
        <h1 className="text-3xl font-bold">{recipe.title}</h1>
        {userData && (
          <p className="text-sm text-muted-foreground">{t('recipe.createdBy')} {userData.username}</p>
        )}

        {/* Price, Ingredients, Categories side-by-side */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Price */}
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Pris</p>
            <p className="text-lg font-semibold">{recipe.price} NOK</p>
          </div>

          {/* Ingredients */}
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground mb-2">Ingredienser</p>
            <ul className="list-disc pl-5 space-y-1">
              {recipe.ingredients.map((i, idx) => (
                <li key={idx}>
                  {i.amount} - {i.name}
                </li>
              ))}
            </ul>
          </div>

          {/* Category & Dietary */}
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground mb-2">Kategori</p>
            <div className="flex flex-wrap gap-2">
              <span className="px-2 py-1 bg-gray-200 rounded">{recipe.category}</span>
              {recipe.dietaryPreferences?.map((d) => (
                <span key={d} className="px-2 py-1 bg-green-200 rounded">
                  {d}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Description last */}
        <h1 className= "text-2xl">Fremgangsmåte</h1>
        <p className="text-muted-foreground">{recipe.description}</p>

        {/* Comments section */}
        <CommentsSection recipeId={recipe.id} />
      </div>
    </>
  )
}
