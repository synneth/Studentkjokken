import { useState } from "react"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { db, storage } from "@/lib/firebase"
import { useAuth } from "@/contexts/AuthContext"

export type Category = "Breakfast" | "Lunch" | "Dinner" | "Dessert"
export type DietaryPreference = "Vegetarian" | "Vegan" | "Pescetarian"

export interface RecipeData {
  title: string
  description: string
  imageURL?: string
  price: number
  category: Category
  dietaryPreferences: DietaryPreference[]
  ingredients: Array<{ name: string; amount: string }>
}

export function useCreateRecipe() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const { user } = useAuth()

  const createRecipe = async (recipeData: RecipeData, imageFile?: File) => {
    if (!user) {
      setError("Du må være logget inn for å opprette en oppskrift")
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      let imageURL = recipeData.imageURL || "https://firebasestorage.googleapis.com/v0/b/gr64-studentkjokkenet.firebasestorage.app/o/recipes%2Ffallback.png?alt=media"

      // Last opp bilde til Storage hvis det finnes
      if (imageFile) {
        const timestamp = Date.now()
        const imageRef = ref(storage, `recipes/${user.uid}/${timestamp}_${imageFile.name}`)
        await uploadBytes(imageRef, imageFile)
        imageURL = await getDownloadURL(imageRef)
      }

      await addDoc(collection(db, "recipes"), {
        ...recipeData,
        imageURL,
        userId: user.uid,
        createdAt: serverTimestamp(),
      })

      setSuccess(true)
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("Kunne ikke opprette oppskrift")
      }
    } finally {
      setLoading(false)
    }
  }

  return {
    createRecipe,
    loading,
    error,
    success,
  }
}
