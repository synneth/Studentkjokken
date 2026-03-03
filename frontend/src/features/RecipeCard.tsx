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
import { Heart, Star, StarHalf, Pencil, Trash2 } from "lucide-react"
import type { Recipe } from "@/types/recipe"
import { useNavigate } from "react-router-dom"
import { EditRecipeDialog } from "./EditRecipeDialog"
import { useDeleteRecipe } from "@/hooks/useDeleteRecipe"

type RecipeCardProps = {
  recipe: Recipe
  onFavoriteToggle: (id: string) => void
  isFavorite: boolean
}

export function RecipeCard({ recipe, onFavoriteToggle, isFavorite }: RecipeCardProps) {
  const navigate = useNavigate()
  const { user, isAdmin, isOwner } = useAuth()
  const { deleteRecipe, loading: deleteLoading } = useDeleteRecipe()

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
    const confirmed = window.confirm("Er du sikker på at du vil slette denne oppskriften?")
    if (!confirmed) return
    await deleteRecipe(recipe.id)
  }

  const rating = recipe.rating ?? 0
  const fullStars = Math.floor(rating)
  const hasHalfStar = rating % 1 >= 0.5

  return (
    <Card onClick={() => navigate(`/recipes/${recipe.id}`)} className="cursor-pointer transition hover:shadow-md">
      <CardHeader className="flex flex-row items-center gap-4 space-y-0">
        <div className="relative flex-shrink-0 w-32 h-32 overflow-hidden rounded-md max-w-xs">
          {imgError ? (
            <div className="flex items-center justify-center bg-gray-200 w-full h-full text-sm text-gray-500">
              No Image Available
            </div>
          ) : (
            <img src={imageSrc} alt={recipe.title} className="object-cover w-full h-full" onError={handleImageError} />
          )}
        </div>

        <div className="flex-1">
          <CardTitle>{recipe.title}</CardTitle>
          <CardDescription>{recipe.description.slice(0, 150)}</CardDescription>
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

      <CardContent className="flex items-center pt-0">
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => {
            if (i < fullStars) return <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            if (i === fullStars && hasHalfStar)
              return (
                <div key={i} className="relative flex items-center">
                  <Star className="h-4 w-4 text-yellow-400" />
                  <StarHalf className="h-4 w-4 fill-yellow-400 text-yellow-400 absolute left-0" />
                </div>
              )
            return <Star key={i} className="h-4 w-4 text-yellow-400" />
          })}
        </div>
        <div className="text-sm text-muted-foreground ml-2">{rating.toFixed(1)}</div>
      </CardContent>
    </Card>
  )
}