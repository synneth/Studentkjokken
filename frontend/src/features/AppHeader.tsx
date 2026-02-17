import { useNavigate, useLocation } from "react-router-dom"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"

export function AppHeader() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signOut } = useAuth()

  const tabRoutes: Record<string, string> = {
    feed: "/feed",
    favorites: "/favorites",
    profile: "/profile",
  }

  const activeTab =
    Object.entries(tabRoutes).find(([_, path]) =>
      location.pathname.startsWith(path)
    )?.[0] || "feed"

  const handleLogout = async () => {
    try {
      await signOut()
      navigate("/")
    } catch (error) {
      console.error("Feil ved utlogging:", error)
    }
  }

  return (
    <header className="w-full sticky top-0 z-50 bg-emerald-800 border-b border-emerald-900">
      <div className="w-full px-6 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

          {/* Title + Tabs */}
          <div className="flex flex-col md:flex-row md:items-center md:gap-8">
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
              Studentkjøkkenet
            </h1>

            <Tabs
              value={activeTab}
              onValueChange={(value) => {
                const target = tabRoutes[value]
                if (target && location.pathname !== target) {
                  navigate(target)
                }
              }}
            >
              <TabsList className="bg-transparent p-0 mt-2 md:mt-0">
                <HeaderTab value="feed">Feed</HeaderTab>
                <HeaderTab value="favorites">Favorites</HeaderTab>
                <HeaderTab value="profile">Profile</HeaderTab>
              </TabsList>
            </Tabs>
          </div>

          {/* Logout */}
          <Button
            variant="ghost"
            className="px-6 py-3 text-lg font-semibold text-white hover:bg-emerald-700"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}

function HeaderTab({
  value,
  children,
}: {
  value: "feed" | "favorites" | "profile"
  children: React.ReactNode
}) {
  return (
    <TabsTrigger
      value={value}
      className="
        px-6 py-3
        text-lg font-semibold
        rounded-xl
        text-white
        transition-colors duration-200
        hover:bg-emerald-700
        data-[state=active]:bg-emerald-600
        data-[state=active]:text-white
      "
    >
      {children}
    </TabsTrigger>
  )
}
