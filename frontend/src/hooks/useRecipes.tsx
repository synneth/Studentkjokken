import { useEffect, useState } from "react"
import { collection, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { RecipeData } from "./useCreateRecipe"

export interface Recipe extends RecipeData {
  id: string
  userId: string
  createdAt: any
  rating?: number
}

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchRecipes() {
      try {
        const snapshot = await getDocs(collection(db, "recipes"))

        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Recipe[]

        setRecipes(data)
      } catch (err) {
        setError("Failed to load recipes")
      } finally {
        setLoading(false)
      }
    }

    fetchRecipes()
  }, [])

  return { recipes, loading, error }
}
