import { useState, useRef, useEffect } from "react"
import { Upload } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { db, storage, auth } from "@/lib/firebase"
import { doc, updateDoc } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"

type Props = {
  userId: string
  currentUsername: string
  currentProfilePicture: string
  onUpdate?: () => void
}

export function UpdateProfileDialog({
  userId,
  currentUsername,
  currentProfilePicture,
  onUpdate,
}: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [username, setUsername] = useState(currentUsername)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState(currentProfilePicture)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Tilbakestill form når dialog åpnes/lukkes
  useEffect(() => {
    if (open) {
      setUsername(currentUsername)
      setImageFile(null)
      setImagePreview(currentProfilePicture)
      setError(null)
    }
  }, [open, currentUsername, currentProfilePicture])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validér filstørrelse (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError(t('profile.errors.imageTooLarge'))
        return
      }

      // Validér filtype
      if (!file.type.startsWith("image/")) {
        setError(t('profile.errors.invalidFileType'))
        return
      }

      setImageFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
      setError(null)
    }
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      setError(null)

      const usernameValue = username.trim()
      if (!usernameValue) {
        setError(t('profile.errors.usernameEmpty'))
        return
      }

      const updateData: Record<string, string> = {
        username: usernameValue,
      }

      // Last opp nytt bilde hvis valgt
      if (imageFile) {
        try {
          // logg hvilken bruker som er autentisert akkurat nå
          console.log("Auth user before upload:", auth.currentUser)
          console.log("Laster opp bilde:", imageFile.name, imageFile.size, imageFile.type)
          const storageRef = ref(storage, `profile-pictures/${userId}/${Date.now()}_${imageFile.name}`)
          const uploadResult = await uploadBytes(storageRef, imageFile)
          console.log("Bilde lastet opp:", uploadResult.ref.fullPath)
          
          const downloadURL = await getDownloadURL(storageRef)
          console.log("Download URL hentet:", downloadURL)
          updateData.profilePicture = downloadURL
        } catch (uploadErr) {
          console.error("Feil ved opplasting av bilde:", uploadErr)
          setError(`${t('profile.errors.uploadFailed')} ${uploadErr instanceof Error ? uploadErr.message : t('profile.errors.unknown')}`)
          return
        }
      }

      // Oppdater Firestore
      try {
        console.log("Oppdaterer Firestore med data:", Object.keys(updateData))
        await updateDoc(doc(db, "users", userId), updateData)
        console.log("Profil oppdatert suksessfullt")

        setOpen(false)
        onUpdate?.()
      } catch (firestoreErr) {
        console.error("Feil ved oppdatering av Firestore:", firestoreErr)
        setError(`${t('profile.errors.saveFailed')} ${firestoreErr instanceof Error ? firestoreErr.message : t('profile.errors.unknown')}`)
        return
      }
    } catch (err) {
      console.error("Feil ved oppdatering av profil:", err)
      setError(t('profile.errors.generic'))
    } finally {
      setLoading(false)
    }
  }

  const usernameChanged = username !== currentUsername
  const imageChanged = imageFile !== null
  const canSave = (usernameChanged || imageChanged) && !loading

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          {t('profile.edit')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{t('profile.editTitle')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Profilbilde */}
          <div className="flex flex-col items-center gap-3">
            <div className="h-24 w-24 overflow-hidden rounded-full border bg-muted">
              <img
                src={imagePreview}
                alt={t('profile.picturePreview')}
                className="h-full w-full object-cover"
              />
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              {t('profile.selectImage')}
            </Button>
          </div>

          {/* Brukernavn */}
          <div className="space-y-2">
            <Label htmlFor="username">{t('profile.username')}</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t('profile.usernamePlaceholder')}
            />
          </div>

          {/* Feilmelding */}
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Bildestatus */}
          {imageFile && (
            <div className="rounded-md bg-blue-50 p-3 text-sm text-blue-900 dark:bg-blue-900/20 dark:text-blue-300">
              {t('profile.newImageSelected')} {imageFile.name}
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {t('profile.cancel')}
            </Button>
          </DialogClose>
          <Button onClick={handleSave} disabled={!canSave || loading}>
            {loading ? t('profile.saving') : t('profile.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
