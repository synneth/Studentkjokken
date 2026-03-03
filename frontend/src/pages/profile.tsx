import { AppHeader } from "@/features/AppHeader"
import { RecipeCard } from "@/features/RecipeCard"
import { useRecipes } from "@/hooks/useRecipes"
import { PaginationIconsOnly } from "@/features/PaginationIconsOnly"
import { UpdateProfileDialog } from "@/features/UpdateProfileDialog"
import { useMemo, useState, useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { doc, getDoc } from "firebase/firestore"
import { db } from "../lib/firebase"
import { useTranslation } from "react-i18next"

// ---- Figurer / avatars 
const AVATARS: { id: string; label: string; src: string }[] = [
  { id: "red", label: "Red", src: "/avatars/red.png" },
  { id: "green", label: "Green", src: "/avatars/green.png" },
  { id: "yellow", label: "Yellow", src: "/avatars/yellow.png" },
  { id: "blue", label: "Blue", src: "/avatars/blue.png" },
]

type UserProfile = {
  username: string
  email: string
  profilePicture: string
}

export function Profile() {
  const { user: authUser } = useAuth()
  const { recipes, loading: recipesLoading } = useRecipes()
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const { t } = useTranslation()
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  // Hent brukerdata fra Firestore
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!authUser) return
      
      try {
        const userDoc = await getDoc(doc(db, "users", authUser.uid))
        if (userDoc.exists()) {
          setUserProfile(userDoc.data() as UserProfile)
        }
      } catch (error) {
        console.error("Feil ved henting av profil:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserProfile()
  }, [authUser, refreshTrigger])

  // Filtrer oppskrifter til bare brukerens egne
  const myRecipes = useMemo(() => {
    if (!authUser) return []
    return recipes.filter((recipe) => recipe.userId === authUser.uid)
  }, [recipes, authUser])

  // Favoritter (matcher feed-mønsteret)
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const toggleFavorite = (recipeId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(recipeId)) next.delete(recipeId)
      else next.add(recipeId)
      return next
    })
  }

  // Pagination state
  const [page, setPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  // Pagination logic 
  const startIndex = (page - 1) * rowsPerPage
  const endIndex = startIndex + rowsPerPage
  const paginatedRecipes = myRecipes.slice(startIndex, endIndex)

  if (loading || !userProfile) {
    return (
      <>
        <AppHeader />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-lg">{t('loading.profile')}</div>
        </div>
      </>
    )
  }

  return (
    <>
      <AppHeader />

      <div className="mx-auto max-w-2xl space-y-6 p-4">
        {/* Profilbilde */}
        <div className="flex flex-col items-center gap-3">
          <div className="h-28 w-28 overflow-hidden rounded-full border bg-muted">
            <img
              src={userProfile.profilePicture}
              alt={userProfile.username}
              className="h-full w-full object-cover"
            />
          </div>
          {authUser && (
            <UpdateProfileDialog
              userId={authUser.uid}
              currentUsername={userProfile.username}
              currentProfilePicture={userProfile.profilePicture}
              onUpdate={() => setRefreshTrigger((prev) => prev + 1)}
            />
          )}
        </div>

        {/* Navn + epost */}
        <div className="rounded-xl border bg-card p-4">
          <div className="text-lg font-semibold">{userProfile.username}</div>
          <div className="text-sm text-muted-foreground">{userProfile.email}</div>
        </div>

        {/* Mine oppskrifter */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">{t('profile.myRecipes')}</h2>
            <span className="text-sm text-muted-foreground">
              {myRecipes.length} {t('profile.count')}
            </span>
          </div>

          {myRecipes.length === 0 ? (
            <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
              {t('profile.noRecipes')}
            </div>
          ) : (
            <>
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
                    {t('profile.noRecipesFound')}
                  </p>
                )}
              </div>

              <PaginationIconsOnly
                page={page}
                rowsPerPage={rowsPerPage}
                totalItems={myRecipes.length}
                onPageChange={setPage}
                onRowsPerPageChange={(n) => {
                  setRowsPerPage(n)
                  setPage(1)
                }}
              />
            </>
          )}
        </div>
      </div>
    </>
  )
}
