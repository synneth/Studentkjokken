import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useAuth } from "@/contexts/AuthContext"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"

export function LoginCard() {
  const { signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const handleGoogleSignup = async () => {
    try {
      await signInWithGoogle()
      navigate("/feed")
    } catch (error) {
      console.error("Feil ved Google-registrering:", error)
    }
  }

  return (
    <Card className="w-full max-w-sm backdrop-blur-sm bg-white/80 shadow-2xl rounded-2xl border-0">
      <CardHeader className="text-center space-y-2">
        <CardTitle className="text-2xl font-bold">
          🍳 {t('app.title')}
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          {t('app.tagline')}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <Button
          onClick={handleGoogleSignup}
          className="w-full bg-green-600 hover:bg-green-700 text-white rounded-xl h-11 text-base font-medium transition-all duration-200"
        >
          {t('auth.continueWithGoogle')}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          {t('auth.termsText')}
        </p>
      </CardContent>
    </Card>
  )
}
