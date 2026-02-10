import { AppHeader } from "@/features/AppHeader"
import { RecipeCard } from "@/features/RecipeCard"
import { PaginationIconsOnly } from "@/features/PaginationIconsOnly"
import { useMemo, useState } from "react"

// ---- Mock recipes ----
const recipes = Array.from({ length: 120 }, (_, i) => ({
  id: String(i + 1),
  title: `Mock Recipe ${i + 1}`,
  description: "A delicious mock recipe used for pagination testing.",
  image: "placeholder.jpg",
  rating: Math.round((Math.random() * 2 + 3) * 10) / 10,
}))

// ---- Figurer / avatars (legg bildene i /public/avatars/...) ----
const AVATARS: { id: string; label: string; src: string }[] = [
  { id: "cat", label: "Cat", src: "/avatars/cat.png" },
  { id: "dog", label: "Dog", src: "/avatars/dog.png" },
  { id: "fox", label: "Fox", src: "/avatars/fox.png" },
]

type User = {
  name: string
  email: string
  avatarId: string | null
}

export function Profile() {
  const [user, setUser] = useState<User>({
    name: "Ola Nordmann",
    email: "ola@example.com",
    avatarId: null, // default: ingen figur valgt
  })

  const selectedAvatar = useMemo(() => {
    if (!user.avatarId) return null
    return AVATARS.find((a) => a.id === user.avatarId) ?? null
  }, [user.avatarId])

  // Siden mock-recipes ikke har authorId: velg et utvalg som "mine"
  // Bytt til filter på authorId når backend er på plass.
  const myRecipes = useMemo(() => recipes.slice(0, 37), []) // 37 for å se pagination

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

  // Pagination logic (VIKTIG: bruk myRecipes her, ikke recipes)
  const startIndex = (page - 1) * rowsPerPage
  const endIndex = startIndex + rowsPerPage
  const paginatedRecipes = myRecipes.slice(startIndex, endIndex)

  return (
    <>
      <AppHeader />

      <div className="mx-auto max-w-2xl space-y-6 p-4">
        {/* Profilbilde */}
        <div className="flex flex-col items-center gap-3">
          <div className="h-28 w-28 overflow-hidden rounded-full border bg-muted">
            {selectedAvatar ? (
              <img
                src={selectedAvatar.src}
                alt={selectedAvatar.label}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gray-200 text-center text-sm text-gray-500">
                No image available
              </div>
            )}
          </div>

          {/* Velg figur */}
          <div className="flex flex-wrap justify-center gap-2">
            {AVATARS.map((a) => {
              const active = a.id === user.avatarId
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    setUser((u) => ({ ...u, avatarId: a.id }))
                    setPage(1)
                  }}
                  className={[
                    "rounded-md border px-3 py-1 text-sm transition",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-background hover:bg-muted",
                  ].join(" ")}
                >
                  {a.label}
                </button>
              )
            })}

            <button
              type="button"
              onClick={() => {
                setUser((u) => ({ ...u, avatarId: null }))
                setPage(1)
              }}
              className="rounded-md border bg-background px-3 py-1 text-sm transition hover:bg-muted"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Navn + epost */}
        <div className="rounded-xl border bg-card p-4">
          <div className="text-lg font-semibold">{user.name}</div>
          <div className="text-sm text-muted-foreground">{user.email}</div>
        </div>

        {/* Mine oppskrifter */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Mine oppskrifter</h2>
            <span className="text-sm text-muted-foreground">
              {myRecipes.length} stk
            </span>
          </div>

          {myRecipes.length === 0 ? (
            <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
              Du har ikke publisert noen oppskrifter enda.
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
                    No recipes found.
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
