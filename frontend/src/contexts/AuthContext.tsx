import { createContext, useContext, useEffect, useState } from "react"
import {
  User,
  onAuthStateChanged,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth"
import { auth, db } from "@/lib/firebase"
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"

export type UserRole = "user" | "admin" | "owner"

interface AuthContextType {
  user: User | null
  loading: boolean
  role: UserRole | null
  isAdmin: boolean
  isOwner: boolean
  signOut: () => Promise<void>
  signInWithGoogle: () => Promise<void>
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const DEFAULT_AVATARS = [
  "/avatars/red.png",
  "/avatars/green.png",
  "/avatars/yellow.png",
  "/avatars/blue.png",
]

const getRandomAvatar = () => DEFAULT_AVATARS[Math.floor(Math.random() * DEFAULT_AVATARS.length)]

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [role, setRole] = useState<UserRole | null>(null)
  const [loading, setLoading] = useState(true)

  const isAdmin = role === "admin"
  const isOwner = role === "owner"

  useEffect(() => {
    let isMounted = true

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!isMounted) return
      if (!firebaseUser) {
        setUser(null)
        setRole(null)
        setLoading(false)
        return
      }

      // Only update user if changed
      setUser(prev => (prev?.uid === firebaseUser.uid ? prev : firebaseUser))

      // Lazy fetch role
      if (!role) {
        const docSnap = await getDoc(doc(db, "users", firebaseUser.uid))
        if (!isMounted) return
        setRole((docSnap.data()?.role as UserRole) ?? "user")
      }

      setLoading(false)
    })

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [role])

  // Auth actions
  const signOut = async () => await firebaseSignOut(auth)

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider()
    const result = await signInWithPopup(auth, provider)

    const userDoc = await getDoc(doc(db, "users", result.user.uid))
    if (!userDoc.exists()) {
      await setDoc(doc(db, "users", result.user.uid), {
        uid: result.user.uid,
        email: result.user.email,
        username: result.user.displayName || result.user.email?.split('@')[0] || "User",
        profilePicture: result.user.photoURL || getRandomAvatar(),
        role: "user" as UserRole,
        createdAt: serverTimestamp(),
      })
      setRole("user")
    }
  }

  const signUpWithEmail = async (email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await setDoc(doc(db, "users", cred.user.uid), {
      uid: cred.user.uid,
      email: cred.user.email,
      username: email.split('@')[0],
      profilePicture: getRandomAvatar(),
      role: "user" as UserRole,
      createdAt: serverTimestamp(),
    })
    setRole("user")
  }

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, role, isAdmin, isOwner, signOut, signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}