import { useEffect, useState, useMemo, FormEvent } from "react"
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, getDoc, doc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/contexts/AuthContext"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { useTranslation } from "react-i18next"

export type Comment = {
  id: string
  userId: string
  username: string
  profilePicture?: string
  text: string
  createdAt: any
}

type Props = {
  recipeId: string
}

// count words helper
function countWords(text: string) {
  return text.trim().length === 0 ? 0 : text.trim().split(/\s+/).length
}

export function CommentsSection({ recipeId }: Props) {
  const { user } = useAuth()
  const { t } = useTranslation()
  const [comments, setComments] = useState<Comment[]>([])
  const [newText, setNewText] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!recipeId) return

    const q = query(
      collection(db, "recipes", recipeId, "comments"),
      orderBy("createdAt", "asc")
    )
    const unsub = onSnapshot(q, (snap) => {
      const data: Comment[] = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      } as Comment))
      setComments(data)
    })
    return unsub
  }, [recipeId])

  const wordCount = useMemo(() => countWords(newText), [newText])
  const wordsOk = wordCount <= 200

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!user) {
      setError("Du må være logget inn for å kommentere.")
      return
    }
    if (!wordsOk) {
      setError("Kommentaren kan ikke være lengre enn 200 ord.")
      return
    }
    const text = newText.trim()
    if (text.length === 0) return

    setLoading(true)
    try {
      // fetch username from profile
      const userDoc = await getDoc(doc(db, "users", user.uid))
      const username = userDoc.exists() ? (userDoc.data().username as string) : ""
      const profilePicture = userDoc.exists() ? (userDoc.data().profilePicture as string) : ""

      console.log("Submitting comment", { recipeId, uid: user.uid, username, text })
      await addDoc(collection(db, "recipes", recipeId, "comments"), {
        userId: user.uid,
        username,
        profilePicture,
        text,
        createdAt: serverTimestamp(),
      })
      setNewText("")
    } catch (err: any) {
      console.error("Kommentar feilet:", err)
      // show detailed message when available
      let msg = err?.message || "Kunne ikke sende kommentar. Prøv igjen senere."
      if (err?.code === "permission-denied") {
        msg = "Du har ikke tillatelse til å legge til kommentar. Sjekk sikkerhetsreglene.";
      }
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-lg border p-4">
      <h1 className="text-2xl mb-4">{t('comments.title')}</h1>

      {/* existing comments */}
      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('comments.noComments')}</p>
      ) : (
        <ul className="space-y-4">
          {comments.map((c) => (
            <li key={c.id} className="border rounded-lg p-4 flex gap-3">
              {c.profilePicture && (
                <div className="flex-shrink-0">
                  <img
                    src={c.profilePicture}
                    alt={c.username}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1">
                <div className="text-sm font-medium">{c.username}</div>
                <div className="text-sm text-muted-foreground mb-2">
                  {c.createdAt?.toDate
                    ? c.createdAt.toDate().toLocaleString()
                    : ""}
                </div>
                <div className="whitespace-pre-line">{c.text}</div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* add comment form */}
      <form onSubmit={handleSubmit} className="space-y-2">
        <Textarea
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder={t('comments.addComment')}
          rows={4}
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{wordCount} / 200 {t('comments.wordCount')}</span>
          {error && <span className="text-destructive">{error}</span>}
        </div>
        <Button type="submit" disabled={loading || !wordsOk || newText.trim() === ""}>
          {loading ? t('comments.sending') : t('comments.send')}
        </Button>
      </form>
    </div>
  )
}