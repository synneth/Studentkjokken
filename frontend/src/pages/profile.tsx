import { AppHeader } from "@/features/AppHeader"
import { useNavigate } from "react-router-dom"

export function Profile() {
    const navigate = useNavigate()

    return (
        <>
            <AppHeader title="Profile" activeTab="profile" />
            <p>Hei, jeg funker ;)</p>
        </>
    )
}