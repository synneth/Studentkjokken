import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { LoginCard } from "@/features/LoginCard"
import { useAuth } from "@/contexts/AuthContext"

export function Login() {
  const navigate = useNavigate()
  const { signInWithGoogle } = useAuth()

  const handleGoogleLogin = async () => {
    console.log("Google login knapp klikket")
    try {
      console.log("Starter Google login...")
      await signInWithGoogle()
      console.log("Google login fullført, navigerer til feed")
      navigate("/feed")
    } catch (error) {
      console.error("Feil ved innlogging:", error)
    }
  }

  return (
    <>
      <div className="min-h-screen flex items-center justify-center px-4
      bg-gradient-to-br from-green-50 via-white to-emerald-100">
      <LoginCard />
    </div>
    </>
  )
}
