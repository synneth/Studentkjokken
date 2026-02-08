import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { CardDemo } from "@/features/CardDemo"

export function Home() {
  const navigate = useNavigate()

  return (
    <>
      <div className="p-8">
        <Button onClick={() => navigate("/feed")}>
          Gå til side 2
        </Button>
        <Button onClick={() => navigate("/profile")}>
          Gå til side 3
        </Button>
      </div>
      <div><CardDemo /></div>
    </>
  )
}
