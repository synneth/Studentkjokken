import { useNavigate } from "react-router-dom"

export function TemplateName() { //change name
    const navigate = useNavigate()

    return (
        <>
            <p>Hei, jeg funker ;)</p>
        </>
    )
}

// README
// go to app.tsx and add your page