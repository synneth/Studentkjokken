import { useEffect, useState } from "react"
import { collection, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { Recipe } from "@/types/recipe"

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRecipes = async () => {
    try {
      setLoading(true)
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

  useEffect(() => {
    fetchRecipes()
  }, [])

  const refetch = () => {
    fetchRecipes()
  }

  return { recipes, loading, error, refetch }
}
