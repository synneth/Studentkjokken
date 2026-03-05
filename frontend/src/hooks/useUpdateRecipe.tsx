import { useState } from "react"
import { doc, updateDoc, serverTimestamp } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { db, storage } from "@/lib/firebase"
import { useAuth } from "@/contexts/AuthContext"
import type { RecipeData } from "@/types/recipe"

export function useUpdateRecipe() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const { user } = useAuth()

    const updateRecipe = async (
        recipeId: string,
        recipeData: RecipeData,
        imageFile?: File
    ) => {
        if (!user) {
            setError("Du må være logget inn for å redigere en oppskrift")
            return
        }

        setLoading(true)
        setError(null)
        setSuccess(false)

        try {
            let imageUrl = recipeData.imageURL

            // Last opp nytt bilde til Storage hvis det finnes
            if (imageFile) {
                const timestamp = Date.now()
                const imageRef = ref(
                    storage,
                    `recipes/${user.uid}/${timestamp}_${imageFile.name}`
                )
                await uploadBytes(imageRef, imageFile)
                imageUrl = await getDownloadURL(imageRef)
            }

            // Oppdater oppskriften i Firestore
            const recipeRef = doc(db, "recipes", recipeId)
            await updateDoc(recipeRef, {
                title: recipeData.title,
                description: recipeData.description,
                instructions: recipeData.instructions,
                imageURL: imageUrl,
                price: recipeData.price,
                category: recipeData.category,
                dietaryPreferences: recipeData.dietaryPreferences,
                ingredients: recipeData.ingredients,
                updatedAt: serverTimestamp(),
            })

            setSuccess(true)
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            } else {
                setError("Kunne ikke oppdatere oppskrift")
            }
        } finally {
            setLoading(false)
        }
    }

    return {
        updateRecipe,
        loading,
        error,
        success,
    }
}