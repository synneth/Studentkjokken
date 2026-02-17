import { useNavigate } from "react-router-dom"
import { AppHeader } from "@/features/AppHeader"

export function Favorites() { 
    const navigate = useNavigate()

    return (
        <>
        {/* HEADER */}
              <AppHeader />
        </>

    )
}

