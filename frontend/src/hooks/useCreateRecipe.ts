// src/hooks/useCreateRecipe.ts
import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase'; // Adjust path if your firebase config is elsewhere

// Define what a recipe looks like
interface Recipe {
  title: string;
  ingredients: string[];
  instructions: string;
  prepTime?: number; // optional fields use ?
  cookTime?: number;
  servings?: number;
}

export const useCreateRecipe = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const createRecipe = async (recipeData: Recipe) => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Add the recipe to Firestore
      await addDoc(collection(db, 'recipes'), {
        ...recipeData,
        createdAt: serverTimestamp(), // Automatically adds timestamp
      });

      setSuccess(true);
      setLoading(false);
    } catch (err: unknown) {
      if (err instanceof Error) {
      setError(err.message);
    } else {setError("Failed to create recipe")}
      setLoading(false);
      
    }
  };

  return {
    createRecipe,
    loading,
    error,
    success,
  };
};