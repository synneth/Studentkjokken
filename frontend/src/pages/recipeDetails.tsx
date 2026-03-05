import { useParams, useNavigate } from "react-router-dom"
import { useRecipes } from "@/hooks/useRecipes"
import { useState, useMemo } from "react"
import { Heart, Pencil, Trash2 } from "lucide-react"
import { AppHeader } from "@/features/AppHeader"
import { Button } from "@/components/ui/button"
import { CommentsSection } from "@/features/CommentsSection"
import { useTranslation } from "react-i18next"
import { StarRating } from "@/components/StarRating"
import { useRatings } from "@/hooks/useRatings"
import { useUser } from "@/hooks/useUser"
import { useAuth } from "@/contexts/AuthContext"
import { EditRecipeDialog } from "@/features/EditRecipeDialog"
import { useDeleteRecipe } from "@/hooks/useDeleteRecipe"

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
  const navigate = useNavigate()
  const { user, isAdmin, isOwner } = useAuth()
  const { average, count, userRating, setRating } = useRatings(recipe.id)
  const { userData } = useUser(recipe.userId)
  const { deleteRecipe, loading: deleteLoading } = useDeleteRecipe()
  const { t } = useTranslation()

  const canDelete = useMemo(() => {
    return user && (recipe.userId === user.uid || isAdmin || isOwner)
  }, [user, isAdmin, isOwner, recipe.userId])

  const canEdit = user && recipe.userId === user.uid

  const handleDelete = async () => {
    const confirmed = window.confirm(t('recipe.deleteConfirm'))
    if (!confirmed) return
    await deleteRecipe(recipe.id)
    navigate("/feed")
  }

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
        {/* Image + Title + Actions */}
        <div className="rounded-lg border p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Image on left */}
            {recipe.imageURL && (
              <div className="w-full md:w-64 h-64 flex-shrink-0 overflow-hidden rounded-lg">
                <img
                  src={recipe.imageURL}
                  alt={recipe.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Title and info on right */}
            <div className="flex-1 flex flex-col justify-between relative">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h1 className="text-5xl font-bold">{recipe.title}</h1>
                  {userData && (
                    <div className="flex items-center gap-2 mt-3">
                      <img 
                        src={userData.profilePicture} 
                        alt={userData.username}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-sm text-muted-foreground">{userData.username}</span>
                    </div>
                  )}
                </div>
                
                {/* Action buttons */}
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-emerald-50"
                    onClick={() => setFavorite((f) => !f)}
                    aria-label="Toggle favorite"
                  >
                    <Heart
                      className={`h-5 w-5 ${
                        favorite ? "fill-red-500 text-red-500" : "text-emerald-900"
                      }`}
                    />
                  </Button>
                  {canEdit && (
                    <EditRecipeDialog
                      recipe={recipe}
                      trigger={(
                        <Button variant="outline" size="icon">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                    />
                  )}
                  {canDelete && (
                    <Button 
                      variant="outline" 
                      size="icon" 
                      disabled={deleteLoading} 
                      onClick={handleDelete}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Rating */}
              <div className="mt-4">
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
              </div>

              {/* Price - large and prominent, above categories */}
              <div className="absolute bottom-10 right-0 flex items-baseline gap-2">
                <span className="text-5xl font-bold">{recipe.price}</span>
                <span className="text-xl text-muted-foreground">NOK</span>
              </div>

              {/* Category tags - bottom right */}
              <div className="absolute bottom-0 right-0 flex gap-2">
                <span className="px-2 py-1 bg-gray-200 rounded text-sm">{recipe.category}</span>
                {recipe.dietaryPreferences && recipe.dietaryPreferences.length > 0 && (
                  <>
                    {recipe.dietaryPreferences.map((d) => (
                      <span key={d} className="px-2 py-1 bg-green-200 rounded text-sm">
                        {d}
                      </span>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Description (left) and Ingredients (right) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Description */}
          <div className="rounded-lg border p-4">
            <h2 className="text-2xl mb-2">{t('recipe.description')}</h2>
            <p className="text-muted-foreground whitespace-pre-wrap">{recipe.description}</p>
          </div>

          {/* Ingredients */}
          <div className="rounded-lg border p-4">
            <h2 className="text-2xl mb-3">{t('recipe.ingredients')}</h2>
            <ul className="list-disc pl-5 space-y-1">
              {recipe.ingredients.map((i, idx) => (
                <li key={idx}>
                  {i.amount} {i.unit ? `${i.unit} ` : ""}{i.name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Instructions - full width */}
        <div className="rounded-lg border p-4">
          <h2 className="text-2xl mb-2">{t('recipe.instructions')}</h2>
          <p className="text-muted-foreground whitespace-pre-wrap">
            {recipe.instructions || t('recipe.noInstructions')}
          </p>
        </div>

        {/* Comments section */}
        <CommentsSection recipeId={recipe.id} />
      </div>
    </>
  )
}
