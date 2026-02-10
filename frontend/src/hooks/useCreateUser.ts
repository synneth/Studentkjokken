import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';

interface User {
    // User fields
}

export const useCreateUser = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const createUser = async (userData: User) => {
        setLoading(true);
        setError(null);
        setSuccess(false);
    try {
      // Add the recipe to Firestore
      await addDoc(collection(db, 'recipes'), {
        ...userData,
        createdAt: serverTimestamp(), // Automatically adds timestamp
      });

      setSuccess(true);
      setLoading(false);
    } catch (err: any) {
      setError(err.message || 'Failed to create recipe');
      setLoading(false);
    }
  };

  return {
    createUser,
    loading,
    error,
    success,
  };
}
