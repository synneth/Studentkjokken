import { useState, useMemo } from "react"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { Heart, Pencil, Trash2 } from "lucide-react"
import type { Recipe } from "@/types/recipe"
import { useNavigate } from "react-router-dom"
import { EditRecipeDialog } from "./EditRecipeDialog"
import { useDeleteRecipe } from "@/hooks/useDeleteRecipe"
import { StarRating } from "@/components/StarRating"
import { useRatings } from "@/hooks/useRatings"
import { useUser } from "@/hooks/useUser"
import { useTranslation } from "react-i18next"

type RecipeCardProps = {
  recipe: Recipe
  onFavoriteToggle: (id: string) => void
  isFavorite: boolean
}

export function RecipeCard({ recipe, onFavoriteToggle, isFavorite }: RecipeCardProps) {
  const navigate = useNavigate()
  const { user, isAdmin, isOwner } = useAuth()
  const { deleteRecipe, loading: deleteLoading } = useDeleteRecipe()
  const { average, count, userRating, setRating } = useRatings(recipe.id)
  const { userData } = useUser(recipe.userId)
  const { t } = useTranslation()

  const [imgError, setImgError] = useState(false)

  const imageSrc =
    recipe.imageURL ||
    "https://firebasestorage.googleapis.com/v0/b/gr64-studentkjokkenet.firebasestorage.app/o/recipes%2Ffallback.png?alt=media"

  const handleImageError = () => setImgError(true)

  const canDelete = useMemo(() => {
    return user && (recipe.userId === user.uid || isAdmin || isOwner)
  }, [user, isAdmin, isOwner, recipe.userId])

  const canEdit = user && recipe.userId === user.uid

  const handleDelete = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    const confirmed = window.confirm(t('recipe.deleteConfirm'))
    if (!confirmed) return
    await deleteRecipe(recipe.id)
  }

  const handleRate = async (rating: number) => {
    try {
      await setRating(rating)
    } catch (error) {
      console.error("Failed to rate recipe:", error)
    }
  }

  return (
    <Card onClick={() => navigate(`/recipes/${recipe.id}`)} className="cursor-pointer transition hover:shadow-md">
      <CardHeader className="flex flex-row items-center gap-4 space-y-0">
        <div className="relative flex-shrink-0 w-32 h-32 overflow-hidden rounded-md">
          {imgError ? (
            <div className="flex items-center justify-center bg-gray-200 w-full h-full text-sm text-gray-500">
              {t('recipe.noImage')}
            </div>
          ) : (
            <img src={imageSrc} alt={recipe.title} className="object-cover w-full h-full" onError={handleImageError} />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <CardTitle>{recipe.title}</CardTitle>
          <CardDescription>{recipe.description.slice(0, 150)}</CardDescription>
          {userData && (
            <div className="flex items-center gap-1.5">
              <img 
                src={userData.profilePicture} 
                alt={userData.username}
                className="w-5 h-5 rounded-full object-cover"
              />
              <span className="text-xs text-muted-foreground">{userData.username}</span>
            </div>
          )}
        </div>

        <CardAction>
          <div className="flex gap-1">
            {canEdit && (
              <div onClick={(e) => e.stopPropagation()}>
                <EditRecipeDialog
                  recipe={recipe}
                  trigger={
                    <Button variant="ghost" size="icon">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  }
                />
              </div>
            )}

            {canDelete && (
              <Button variant="ghost" size="icon" disabled={deleteLoading} onClick={handleDelete}>
                <Trash2 className="h-4 w-4 text-red-500" data-testid="delete-button" />
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation()
                onFavoriteToggle(recipe.id)
              }}
            >
              <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
            </Button>
          </div>
        </CardAction>
      </CardHeader>

      <CardContent className="flex items-center pt-0" onClick={(e) => e.stopPropagation()}>
        <StarRating
          rating={average}
          count={count}
          userRating={userRating}
          onRate={handleRate}
          interactive={true}
          size="md"
          showCount={true}
          showUserRating={false}
        />
      </CardContent>
    </Card>
  )
}