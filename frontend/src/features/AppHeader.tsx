import { useNavigate, useLocation } from "react-router-dom"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"

export function AppHeader() {
    const navigate = useNavigate()
    const location = useLocation()
    const { signOut, user } = useAuth()

    // Map tab values to routes
    const tabRoutes: Record<string, string> = {
        feed: "/feed",
        favorites: "/favorites",
        profile: "/profile",
    }

    // Determine which tab is active based on current location
    const activeTab =
        Object.entries(tabRoutes).find(([_, path]) =>
            location.pathname.startsWith(path)
        )?.[0] || "feed"

    // Logout handler
    const handleLogout = async () => {
        try {
            await signOut()
            navigate("/")
        } catch (error) {
            console.error("Feil ved utlogging:", error)
        }
    }

    return (
        <header className="w-full border-b bg-background sticky top-0 z-50">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:py-6">
                {/* Left side: Title + Tabs */}
                <div className="flex flex-col items-center md:flex-row md:gap-8 w-full md:w-auto">
                    {/* Title */}
                    <h1 className="text-center text-3xl md:text-5xl font-bold tracking-tight">
                        Recipe Feed
                    </h1>

                    {/* Tabs */}
                    <Tabs
                        value={activeTab}
                        onValueChange={(value) => {
                            const target = tabRoutes[value]
                            if (target && location.pathname !== target) {
                                navigate(target)
                            }
                        }}
                    >
                        <TabsList variant="line" className="bg-transparent mt-2 md:mt-0">
                            <HeaderTab value="feed">Feed</HeaderTab>
                            <HeaderTab value="favorites">Favorites</HeaderTab>
                            <HeaderTab value="profile">Profile</HeaderTab>
                        </TabsList>
                    </Tabs>
                </div>

                {/* Right side: Logout */}
                <div className="ml-auto mt-2 md:mt-0">
                    <Button variant="outline" onClick={handleLogout}>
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
        px-4 py-2 text-lg font-medium rounded-md
        text-muted-foreground
        transition-colors
        data-[state=active]:bg-muted
        data-[state=active]:text-foreground
      "
        >
            {children}
        </TabsTrigger>
    )
}
