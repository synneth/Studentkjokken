import { useNavigate, useLocation } from "react-router-dom"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { useTranslation } from "react-i18next"
import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { LogOut } from "lucide-react"

type TabKey = "feed" | "favorites" | "profile" | "admin"

export function AppHeader() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signOut, isOwner } = useAuth()
  const { t } = useTranslation()

  const tabRoutes: Record<TabKey, string> = {
    feed: "/feed",
    favorites: "/favorites",
    profile: "/profile",
    admin: "/admin",
  }

  const pathname = location.pathname

  const activeTab: TabKey | undefined =
    pathname === "/feed"
      ? "feed"
      : pathname === "/favorites"
        ? "favorites"
        : pathname === "/profile"
          ? "profile"
          : pathname === "/admin"
            ? "admin"
            : undefined

  const handleLogout = async () => {
    try {
      await signOut()
      navigate("/")
    } catch (error) {
      console.error("Feil ved utlogging:", error)
    }
  }

  const goTo = (value: TabKey) => {
    const target = tabRoutes[value]
    if (!target) return
    navigate(target)
  }

  return (
    <header className="w-full sticky top-0 z-50 bg-emerald-800 border-b border-emerald-900">
      <div className="w-full px-6 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          {/* Title + Tabs */}
          <div className="flex flex-col md:flex-row md:items-center md:gap-8">
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white md:min-w-[260px]">              {t('app.title')}
            </h1>

            <Tabs
              value={activeTab}
              onValueChange={(value) => goTo(value as TabKey)}
            >
              <TabsList className="bg-transparent p-0 mt-2 md:mt-0">
                <HeaderTab value="feed" onNavigate={goTo}>
                  {t('nav.feed')}
                </HeaderTab>
                <HeaderTab value="favorites" onNavigate={goTo}>
                  {t('nav.favorites')}
                </HeaderTab>
                <HeaderTab value="profile" onNavigate={goTo}>
                  {t('nav.profile')}
                </HeaderTab>
                {isOwner && (
                  <HeaderTab value="admin" onNavigate={goTo}>
                    {t('nav.admin')}
                  </HeaderTab>
                )}
              </TabsList>
            </Tabs>
          </div>

          {/* Language Switcher + Logout */}
          <div className="flex items-center gap-4 shrink-0">
            <LanguageSwitcher />
            <Button
              variant="ghost"
              className="px-6 py-3 text-lg font-semibold text-white hover:bg-emerald-700 min-w-[120px]"
              onClick={handleLogout}
            >
              {t('nav.logout')}
              <LogOut />
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}

function HeaderTab({
  value,
  children,
  onNavigate,
}: {
  value: TabKey
  children: React.ReactNode
  onNavigate: (value: TabKey) => void
}) {
  return (
    <TabsTrigger
      value={value}
      onClickCapture={() => onNavigate(value)}
      className="
        px-6 py-3
        min-w-[100px]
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
