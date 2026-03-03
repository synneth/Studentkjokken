import { useState } from "react"
import { doc, getDoc, deleteDoc } from "firebase/firestore"
import { deleteObject, ref } from "firebase/storage"
import { db, storage } from "@/lib/firebase"
import { useAuth } from "@/contexts/AuthContext"

export function useDeleteRecipe() {
    const { user, role, isAdmin, isOwner } = useAuth()

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    const deleteRecipe = async (recipeId: string) => {
        if (!user) {
            setError("Du må være logget inn for å slette en oppskrift")
            return
        }

        setLoading(true)
        setError(null)
        setSuccess(false)

        try {
            const recipeRef = doc(db, "recipes", recipeId)
            const recipeSnap = await getDoc(recipeRef)

            if (!recipeSnap.exists()) {
                throw new Error("Oppskriften finnes ikke")
            }

            const recipeData = recipeSnap.data() as { userId: string; imageURL?: string }

            // Check if user can delete: creator OR admin OR owner
            const isCreator = recipeData.userId === user.uid
            if (!isCreator && !isAdmin && !isOwner) {
                throw new Error("Du har ikke tilgang til å slette denne oppskriften")
            }

            // Delete image from Firebase Storage if exists
            if (recipeData.imageURL) {
                try {
                    const imageRef = ref(storage, recipeData.imageURL)
                    await deleteObject(imageRef)
                } catch {
                    // Ignore if image deletion fails (maybe external URL)
                }
            }

            // Delete Firestore document
            await deleteDoc(recipeRef)

            setSuccess(true)
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            } else {
                setError("Kunne ikke slette oppskrift")
            }
        } finally {
            setLoading(false)
        }
    }

    return {
        deleteRecipe,
        loading,
        error,
        success,
    }
}