import { Plus } from "lucide-react"
import type { RecipeData } from "@/types/recipe"
import { Button } from "@/components/ui/button"
import { RecipeFormDialog } from "./RecipeFormDialog"

type Props = {
  onCreate?: (data: RecipeData) => void
}

export function CreateRecipeDialog({ onCreate }: Props) {
  return (
    <RecipeFormDialog
      mode="create"
      onSuccess={onCreate}
      trigger={
        <Button size="icon" variant="outline" aria-label="Create recipe">
          <Plus className="h-5 w-5" />
        </Button>
      }
    />
  )
}
