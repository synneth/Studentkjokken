import { useEffect, useState } from "react"
import { doc, onSnapshot, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/contexts/AuthContext"

export function useFavorites() {
  const { user } = useAuth()
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  // Listen to the user's favorites array in real-time
  useEffect(() => {
    if (!user) {
      setFavorites(new Set())
      setLoading(false)
      return
    }

    setLoading(true)
    const userRef = doc(db, "users", user.uid)
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      const data = snapshot.data()
      const favArray: string[] = data?.favorites ?? []
      setFavorites(new Set(favArray))
      setLoading(false)
    })

    return unsubscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid])

  const toggleFavorite = async (recipeId: string) => {
    if (!user) return

    const userRef = doc(db, "users", user.uid)

    if (favorites.has(recipeId)) {
      // Optimistic update
      setFavorites((prev) => {
        const next = new Set(prev)
        next.delete(recipeId)
        return next
      })
      await updateDoc(userRef, { favorites: arrayRemove(recipeId) })
    } else {
      // Optimistic update
      setFavorites((prev) => {
        const next = new Set(prev)
        next.add(recipeId)
        return next
      })
      await updateDoc(userRef, { favorites: arrayUnion(recipeId) })
    }
  }

  const isFavorite = (recipeId: string) => favorites.has(recipeId)

  return { favorites, toggleFavorite, isFavorite, loading }
}
