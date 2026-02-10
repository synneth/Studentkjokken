import { AppHeader } from "@/features/AppHeader"
import { useNavigate } from "react-router-dom"

export function Profile() {
    const navigate = useNavigate()

    return (
        <>
            <AppHeader />
            <p>Hei, jeg funker ;)</p>
        </>
    )
}