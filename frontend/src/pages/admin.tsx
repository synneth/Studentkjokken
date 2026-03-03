import { AppHeader } from "@/features/AppHeader"
import { useAuth, UserRole } from "@/contexts/AuthContext"
import { useEffect, useState } from "react"
import { collection, getDocs, doc, updateDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useTranslation } from "react-i18next"

type UserEntry = {
  uid: string
  email: string
  username: string
  role: UserRole
}

export function Admin() {
  const { user, isOwner } = useAuth()
  const [users, setUsers] = useState<UserEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const { t } = useTranslation()
  const [updatingUid, setUpdatingUid] = useState<string | null>(null)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const snapshot = await getDocs(collection(db, "users"))
        const list: UserEntry[] = snapshot.docs.map((d) => {
          const data = d.data()
          return {
            uid: d.id,
            email: data.email ?? "",
            username: data.username ?? "",
            role: (data.role as UserRole) ?? "user",
          }
        })
        setUsers(list)
      } catch (err) {
        console.error("Error fetching users:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  const toggleAdmin = async (targetUid: string, currentRole: UserRole) => {
    if (!isOwner) return
    // Don't allow changing the owner's own role
    if (targetUid === user?.uid) return
    // Don't allow changing another owner
    if (currentRole === "owner") return

    const newRole: UserRole = currentRole === "admin" ? "user" : "admin"

    setUpdatingUid(targetUid)
    try {
      await updateDoc(doc(db, "users", targetUid), { role: newRole })
      setUsers((prev) =>
        prev.map((u) => (u.uid === targetUid ? { ...u, role: newRole } : u))
      )
    } catch (err) {
      console.error("Error updating role:", err)
    } finally {
      setUpdatingUid(null)
    }
  }

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (!isOwner) {
    return (
      <>
        <AppHeader />
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-lg text-muted-foreground">
            Du har ikke tilgang til denne siden.
          </p>
        </div>
      </>
    )
  }

  return (
    <>
      <AppHeader />
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <h2 className="text-2xl font-semibold">Administrer brukere</h2>

        <Input
          placeholder="Søk etter brukernavn eller e-post..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {loading ? (
          <p className="text-muted-foreground">{t('loading.users')}</p>
        ) : filteredUsers.length === 0 ? (
          <p className="text-muted-foreground">{t('admin.noUsersFound')}</p>
        ) : (
          <div className="rounded-xl border bg-card divide-y">
            {filteredUsers.map((u) => {
              const isSelf = u.uid === user?.uid
              const isTargetOwner = u.role === "owner"
              const canToggle = !isSelf && !isTargetOwner

              return (
                <div
                  key={u.uid}
                  className="flex items-center justify-between px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="font-medium truncate">{u.username}</div>
                    <div className="text-sm text-muted-foreground truncate">
                      {u.email}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-xs font-semibold rounded-full px-2.5 py-0.5 ${
                        u.role === "owner"
                          ? "bg-purple-100 text-purple-800"
                          : u.role === "admin"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {u.role}
                    </span>

                    {canToggle && (
                      <Button
                        size="sm"
                        variant={u.role === "admin" ? "destructive" : "default"}
                        disabled={updatingUid === u.uid}
                        onClick={() => toggleAdmin(u.uid, u.role)}
                      >
                        {updatingUid === u.uid
                          ? "..."
                          : u.role === "admin"
                            ? "Fjern admin"
                            : "Gjør til admin"}
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
