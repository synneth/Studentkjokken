import type { RecipeData, Recipe } from "@/types/recipe"
import { RecipeFormDialog } from "./RecipeFormDialog"

type Props = {
  recipe: Recipe
  onUpdate?: (data: RecipeData) => void
  trigger?: React.ReactNode
}

export function EditRecipeDialog({ recipe, onUpdate, trigger }: Props) {
  return (
    <RecipeFormDialog
      mode="edit"
      recipe={recipe}
      onSuccess={onUpdate}
      trigger={trigger}
    />
  )
}
