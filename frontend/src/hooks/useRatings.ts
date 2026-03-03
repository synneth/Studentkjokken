import { useState, useEffect } from "react"
import { collection, query, where, onSnapshot, doc, setDoc, updateDoc, serverTimestamp, deleteDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/contexts/AuthContext"

interface Rating {
  id: string
  userId: string
  recipeId: string
  rating: number
  createdAt: any
  updatedAt?: any
}

interface RecipeRatings {
  average: number
  count: number
  userRating: number | null
}

export function useRatings(recipeId: string) {
  const { user } = useAuth()
  const [ratings, setRatings] = useState<Rating[]>([])
  const [loading, setLoading] = useState(true)

  // Subscribe to all ratings for this recipe
  useEffect(() => {
    if (!recipeId) {
      setLoading(false)
      return
    }

    const q = query(
      collection(db, "ratings"),
      where("recipeId", "==", recipeId)
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const ratingsList: Rating[] = []
        snapshot.forEach((doc) => {
          ratingsList.push({ id: doc.id, ...doc.data() } as Rating)
        })
        setRatings(ratingsList)
        setLoading(false)
      },
      (error) => {
        console.error("Error fetching ratings:", error)
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [recipeId])

  // Calculate average and user rating
  const recipeRatings: RecipeRatings = {
    average: ratings.length > 0 
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
      : 0,
    count: ratings.length,
    userRating: user 
      ? ratings.find((r) => r.userId === user.uid)?.rating ?? null 
      : null,
  }

  // Set or update user's rating
  const setRating = async (rating: number) => {
    if (!user) {
      throw new Error("Must be logged in to rate")
    }

    if (rating < 1 || rating > 5) {
      throw new Error("Rating must be between 1 and 5")
    }

    const ratingId = `${recipeId}_${user.uid}`
    const existingRating = ratings.find((r) => r.userId === user.uid)

    try {
      if (existingRating) {
        // Update existing rating
        await updateDoc(doc(db, "ratings", ratingId), {
          rating,
          updatedAt: serverTimestamp(),
        })
      } else {
        // Create new rating
        await setDoc(doc(db, "ratings", ratingId), {
          userId: user.uid,
          recipeId,
          rating,
          createdAt: serverTimestamp(),
        })
      }
    } catch (error) {
      console.error("Error setting rating:", error)
      throw error
    }
  }

  // Remove user's rating
  const removeRating = async () => {
    if (!user) {
      throw new Error("Must be logged in to remove rating")
    }

    const ratingId = `${recipeId}_${user.uid}`

    try {
      await deleteDoc(doc(db, "ratings", ratingId))
    } catch (error) {
      console.error("Error removing rating:", error)
      throw error
    }
  }

  return {
    ...recipeRatings,
    loading,
    setRating,
    removeRating,
  }
}
