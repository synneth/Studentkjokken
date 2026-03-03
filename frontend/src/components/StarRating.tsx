import { Star } from "lucide-react"
import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useTranslation } from "react-i18next"

interface StarRatingProps {
  rating: number // Average rating to display
  count: number // Number of ratings
  userRating: number | null // User's own rating (if any)
  onRate?: (rating: number) => void // Callback when user rates
  interactive?: boolean // Whether user can rate
  size?: "sm" | "md" | "lg" // Size of stars
  showCount?: boolean // Show rating count
  showUserRating?: boolean // Show user's own rating separately
}

export function StarRating({
  rating,
  count,
  userRating,
  onRate,
  interactive = false,
  size = "md",
  showCount = true,
  showUserRating = true,
}: StarRatingProps) {
  const { user } = useAuth()
  const { t } = useTranslation()
  const [hoverRating, setHoverRating] = useState<number | null>(null)

  const canInteract = interactive && user && onRate

  const sizeClasses = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  }

  const textSizeClasses = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  }

  const displayRating = hoverRating ?? rating
  const fullStars = Math.floor(displayRating)
  const hasHalfStar = displayRating % 1 >= 0.5

  const handleClick = (starIndex: number) => {
    if (canInteract) {
      onRate(starIndex + 1)
    }
  }

  return (
    <div className="space-y-1">
      {/* Main star display */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5">
          {[...Array(5)].map((_, i) => {
            const isFilled = i < fullStars
            const isHalfFilled = i === fullStars && hasHalfStar
            const isHovered = hoverRating !== null && i < hoverRating

            return (
              <button
                key={i}
                type="button"
                disabled={!canInteract}
                onClick={() => handleClick(i)}
                onMouseEnter={() => canInteract && setHoverRating(i + 1)}
                onMouseLeave={() => canInteract && setHoverRating(null)}
                className={`${canInteract ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"} focus:outline-none`}
                aria-label={`Rate ${i + 1} stars`}
              >
                {isFilled || isHovered ? (
                  <Star
                    className={`${sizeClasses[size]} fill-yellow-400 text-yellow-400`}
                  />
                ) : isHalfFilled ? (
                  <div className="relative">
                    <Star className={`${sizeClasses[size]} text-yellow-400`} />
                    <div className="absolute left-0 top-0 overflow-hidden w-1/2">
                      <Star
                        className={`${sizeClasses[size]} fill-yellow-400 text-yellow-400`}
                      />
                    </div>
                  </div>
                ) : (
                  <Star className={`${sizeClasses[size]} text-yellow-400`} />
                )}
              </button>
            )
          })}
        </div>

        {/* Rating number */}
        <div className={`${textSizeClasses[size]} text-muted-foreground`}>
          {rating > 0 ? rating.toFixed(1) : "0.0"}
          {showCount && count > 0 && ` (${count})`}
        </div>
      </div>

      {/* User's own rating (if different from hover/displayed) */}
      {showUserRating && userRating !== null && (
        <div className={`${textSizeClasses[size]} text-muted-foreground`}>
          {t('rating.yourRating')}: {userRating} ⭐
        </div>
      )}
    </div>
  )
}
