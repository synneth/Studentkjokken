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
import { doc, getDoc, setDoc, serverTimestamp, updateDoc } from "firebase/firestore"
import i18n from "@/lib/i18n"

export type UserRole = "user" | "admin" | "owner"

interface AuthContextType {
  user: User | null
  loading: boolean
  role: UserRole | null
  isAdmin: boolean
  isOwner: boolean
  language: string
  setLanguage: (lang: string) => Promise<void>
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
  const [language, setLanguageState] = useState<string>('no')

  const isAdmin = role === "admin"
  const isOwner = role === "owner"

  useEffect(() => {
    let isMounted = true

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!isMounted) return
      if (!firebaseUser) {
        setUser(null)
        setRole(null)
        setLanguageState('no')
        i18n.changeLanguage('no')
        setLoading(false)
        return
      }

      // Only update user if changed
      setUser(prev => (prev?.uid === firebaseUser.uid ? prev : firebaseUser))

      // Fetch user data including role and language
      const docSnap = await getDoc(doc(db, "users", firebaseUser.uid))
      if (!isMounted) return
      const data = docSnap.data()
      setRole((data?.role as UserRole) ?? "user")
      const userLang = data?.language || 'no'
      setLanguageState(userLang)
      i18n.changeLanguage(userLang)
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
        language: "no",
        createdAt: serverTimestamp(),
      })
      setRole("user")
      setLanguageState("no")
      i18n.changeLanguage("no")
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
      language: "no",
      createdAt: serverTimestamp(),
    })
    setRole("user")
    setLanguageState("no")
    i18n.changeLanguage("no")
  }

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email)
  }

  const setLanguage = async (lang: string) => {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid), {
      language: lang
    })
    setLanguageState(lang)
    i18n.changeLanguage(lang)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, role, isAdmin, isOwner, language, setLanguage, signOut, signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword }}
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