import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { CardDemo } from "@/features/CardDemo"

export function Home() {
  const navigate = useNavigate()

  return (
    <>
      <div className="p-8">
        <Button onClick={() => navigate("/about")}>
          Gå til side 2
        </Button>
      </div>
      <div><CardDemo /></div>
    </>
  )
}
