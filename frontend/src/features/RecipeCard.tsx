import { useState } from "react"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { Heart, Star, StarHalf, Pencil } from "lucide-react"
import type { Recipe } from "@/types/recipe"
import { useNavigate } from "react-router-dom"
import { EditRecipeDialog } from "./EditRecipeDialog"

type RecipeCardProps = {
  recipe: Recipe
  onFavoriteToggle: (id: string) => void
  isFavorite: boolean
}

export function RecipeCard({ recipe, onFavoriteToggle, isFavorite }: RecipeCardProps) {
  const navigate = useNavigate()
  const { user } = useAuth()
  // Runder rating til nærmeste halve tall for å håndtere halv-stjerner (4.5, 4.0)
  const rating = recipe.rating ?? 0
  const fullStars = Math.floor(rating) // Hele stjerner
  const hasHalfStar = rating % 1 >= 0.5 // Om vi har en halv stjerne

  // For fallback-bilde når bildekilde ikke kan lastes
  const [imgError, setImgError] = useState(false)

  // Bildebanen for oppskriften
  const imageSrc = recipe.imageURL || "https://firebasestorage.googleapis.com/v0/b/gr64-studentkjokkenet.firebasestorage.app/o/recipes%2Ffallback.png?alt=media"

  console.log('RecipeCard:', { title: recipe.title, imageURL: recipe.imageURL, imageSrc, imgError })

  // Funksjon for å håndtere bildefeil
  const handleImageError = () => {
    console.log('Image failed to load:', imageSrc)
    setImgError(true) // Sett til true hvis bilde ikke kan lastes
  }

  return (
    <Card onClick={() => navigate(`/recipes/${recipe.id}`)}
      className="cursor-pointer transition hover:shadow-md">
      <CardHeader className="flex flex-row items-center gap-4 space-y-0">
        {/* Image - fallback til grå boks hvis bildet ikke kan lastes */}
        <div className="relative flex-shrink-0 w-32 h-32 overflow-hidden rounded-md max-w-xs">
          {imgError ? (
            <div className="flex items-center justify-center bg-gray-200 w-full h-full text-sm text-gray-500">
              No Image Available
            </div>
          ) : (
            <img
              src={imageSrc} // Bruk fallback-bildet
              alt={recipe.title}
              className="object-cover w-full h-full"
              onError={handleImageError} // Håndter feil ved å vise grå boks
            />
          )}
        </div>

        {/* Title + Description */}
        <div className="flex-1">
          <CardTitle>{recipe.title}</CardTitle>
          <CardDescription>{recipe.description.slice(0, 150)}</CardDescription>
        </div>

        {/* Action Buttons */}
        <CardAction>
          <div className="flex gap-1">
            {/* Edit Button - kun synlig for eier */}
            {user && recipe.userId === user.uid && (
              <div onClick={(e) => e.stopPropagation()}>
                <EditRecipeDialog
                  recipe={recipe}
                  trigger={
                    <Button
                      variant="ghost"
                      size="icon"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  }
                />
              </div>
            )}

            {/* Favorite Button - alltid synlig */}
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation()
                onFavoriteToggle(recipe.id)
              }}
            >
              <Heart
                className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`}
              />
            </Button>
          </div>
        </CardAction>
      </CardHeader>

      <CardContent className="flex items-center pt-0">
        {/* Rating and Star Icons with Half Stars */}
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => {
            if (i < fullStars) {
              return (
                <Star
                  key={i}
                  className="h-4 w-4 fill-yellow-400 text-yellow-400" // Full yellow star
                />
              )
            }
            if (i === fullStars && hasHalfStar) {
              return (
                <div key={i} className="relative flex items-center">
                  {/* Empty full star */}
                  <Star
                    className="h-4 w-4 text-yellow-400" // Empty full star (yellow border)
                  />
                  {/* Overlayed half star (yellow left side) */}
                  <StarHalf
                    className="h-4 w-4 fill-yellow-400 text-yellow-400 absolute left-0"
                  />
                </div>
              )
            }
            return (
              <Star
                key={i}
                className="h-4 w-4 text-yellow-400" // Empty yellow star
              />
            )
          })}
        </div>

        {/* Rating number next to stars */}
        <div className="text-sm text-muted-foreground ml-2">{rating.toFixed(1)}</div>
      </CardContent>
    </Card>
  )
}
