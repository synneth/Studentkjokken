import { useEffect, useState } from "react"
import { doc, getDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"

interface UserData {
  username: string
  email: string
  role: string
  profilePicture: string
}

export function useUser(userId: string | undefined) {
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) {
      setUserData(null)
      setLoading(false)
      return
    }

    const fetchUser = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", userId))
        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserData)
        } else {
          setUserData(null)
        }
      } catch (error) {
        console.error("Error fetching user:", error)
        setUserData(null)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [userId])

  return { userData, loading }
}
