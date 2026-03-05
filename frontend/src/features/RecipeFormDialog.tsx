import { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react"
import { Trash2, Plus } from "lucide-react"
import { useCreateRecipe } from "@/hooks/useCreateRecipe"
import { useUpdateRecipe } from "@/hooks/useUpdateRecipe"
import type { RecipeData, Category, DietaryPreference, Recipe } from "@/types/recipe"
import { useTranslation } from "react-i18next"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

type IngredientRow = {
  id: string
  name: string
  amount: string
  unit: string
}

type Props = {
  mode: "create" | "edit"
  recipe?: Recipe
  trigger?: React.ReactNode
  onSuccess?: (data: RecipeData) => void
}

const uid = () => Math.random().toString(36).slice(2, 10)

function countWords(text: string) {
  return text.trim().length === 0 ? 0 : text.trim().split(/\s+/).length
}

function sanitizeNumericInput(raw: string) {
  let s = raw.replace(/[^\d.,]/g, "")
  const firstSepIndex = s.search(/[.,]/)
  if (firstSepIndex !== -1) {
    const before = s.slice(0, firstSepIndex + 1)
    const after = s.slice(firstSepIndex + 1).replace(/[.,]/g, "")
    s = before + after
  }
  if (s.startsWith("00")) {
    s = s.replace(/^0+/, "0")
  }
  return s
}

function parsePositiveNumber(raw: string): number | null {
  const normalized = raw.replace(",", ".").trim()
  if (normalized === "") return null
  const n = Number(normalized)
  if (!Number.isFinite(n) || n <= 0) return null
  return n
}

export function RecipeFormDialog({ mode, recipe, trigger, onSuccess }: Props) {
  const { t } = useTranslation()
  const { createRecipe, loading: creating, error: createError, success: createSuccess } = useCreateRecipe()
  const { updateRecipe, loading: updating, error: updateError, success: updateSuccess } = useUpdateRecipe()
  
  const saving = mode === "create" ? creating : updating
  const saveError = mode === "create" ? createError : updateError
  const success = mode === "create" ? createSuccess : updateSuccess
  
  const categories: Category[] = ["Breakfast", "Lunch", "Dinner", "Dessert"]
  const dietaryOptions: DietaryPreference[] = ["Vegetarian", "Vegan", "Pescetarian"]

  const [open, setOpen] = useState(false)

  // Initial values basert på mode
  const initialTitle = mode === "edit" && recipe ? recipe.title : ""
  const initialDescription = mode === "edit" && recipe ? recipe.description : ""
  const initialInstructions = mode === "edit" && recipe ? (recipe.instructions || "") : ""
  const initialPrice = mode === "edit" && recipe ? recipe.price.toString() : ""
  const initialCategory = mode === "edit" && recipe ? recipe.category : null
  const initialDietary = mode === "edit" && recipe ? (recipe.dietaryPreferences || []) : []
  const initialIngredients = mode === "edit" && recipe 
    ? recipe.ingredients.map(ing => ({ id: uid(), name: ing.name, amount: ing.amount, unit: ing.unit || "" }))
    : [{ id: uid(), name: "", amount: "", unit: "" }]

  const [title, setTitle] = useState(initialTitle)
  const [description, setDescription] = useState(initialDescription)
  const [instructions, setInstructions] = useState(initialInstructions)
  const [priceInput, setPriceInput] = useState(initialPrice)
  const [category, setCategory] = useState<Category | null>(initialCategory)
  const [dietaryPreferences, setDietaryPreferences] = useState<DietaryPreference[]>(initialDietary)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [ingredients, setIngredients] = useState<IngredientRow[]>(initialIngredients)

  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      })
    }
  }, [ingredients.length])

  useEffect(() => {
    if (success) {
      setOpen(false)
    }
  }, [success])

  const addIngredient = () =>
    setIngredients((p) => [...p, { id: uid(), name: "", amount: "", unit: "" }])

  const removeLastIngredient = () =>
    setIngredients((p) => (p.length > 1 ? p.slice(0, -1) : p))

  const updateIngredientName = (id: string) => (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setIngredients((p) => p.map((r) => (r.id === id ? { ...r, name: value } : r)))
  }

  const updateIngredientAmount = (id: string) => (e: ChangeEvent<HTMLInputElement>) => {
    const cleaned = sanitizeNumericInput(e.target.value)
    setIngredients((p) => p.map((r) => (r.id === id ? { ...r, amount: cleaned } : r)))
  }

  const updateIngredientUnit = (id: string) => (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setIngredients((p) => p.map((r) => (r.id === id ? { ...r, unit: value } : r)))
  }

  const toggleDietary = (p: DietaryPreference) =>
    setDietaryPreferences((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    )

  const validIngredients = ingredients
    .map((i) => ({
      name: i.name.trim(),
      amount: i.amount.trim(),
      unit: i.unit.trim(),
      amountNumber: parsePositiveNumber(i.amount),
    }))
    .filter((i) => i.name.length > 0 && i.amountNumber !== null)
    .map((i) => ({ name: i.name, amount: i.amount, unit: i.unit }))

  const descriptionWordCount = countWords(description)
  const descriptionOk = descriptionWordCount <= 500
  const priceNumber = parsePositiveNumber(priceInput)

  const canSave =
    title.trim().length > 0 &&
    description.trim().length > 0 &&
    descriptionOk &&
    category !== null &&
    priceNumber !== null &&
    validIngredients.length >= 1

  const reset = () => {
    setTitle(initialTitle)
    setDescription(initialDescription)
    setInstructions(initialInstructions)
    setPriceInput(initialPrice)
    setCategory(initialCategory)
    setDietaryPreferences(initialDietary)
    setImageFile(null)
    setIngredients(initialIngredients)
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSave || !category || priceNumber === null) return

    const recipeData: RecipeData = {
      title: title.trim(),
      description: description.trim(),
      ...(instructions.trim() && { instructions: instructions.trim() }),
      imageURL: mode === "edit" && recipe ? recipe.imageURL : undefined,
      price: priceNumber,
      category,
      dietaryPreferences,
      ingredients: validIngredients,
    }

    if (mode === "create") {
      await createRecipe(recipeData, imageFile || undefined)
    } else if (mode === "edit" && recipe) {
      await updateRecipe(recipe.id, recipeData, imageFile || undefined)
    }

    if (success) {
      onSuccess?.(recipeData)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) reset() }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>

      <DialogContent className="max-h-[80vh] sm:max-w-xl flex flex-col p-0">
        <form onSubmit={onSubmit} className="flex flex-col h-full max-h-[80vh]">
          <DialogHeader className="shrink-0 px-6 pt-6">
            <DialogTitle className="text-xl text-center">
              {mode === "create" ? t('recipe.create') : t('recipe.edit')}
            </DialogTitle>
          </DialogHeader>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
            <FieldGroup>
              <Field>
                <Label htmlFor="recipe-title">{t('recipe.title')} *</Label>
                <Input
                  id="recipe-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="picture">{t('recipe.picture')}</FieldLabel>
                <Input 
                  id="picture" 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      if (!file.type.startsWith("image/")) {
                        alert(t('recipe.imageOnlyError'))
                        e.target.value = ""
                        return
                      }
                      setImageFile(file)
                    }
                  }}
                />
                <FieldDescription>
                  {imageFile 
                    ? `${t('recipe.pictureSelected')} ${imageFile.name}` 
                    : mode === "edit" 
                      ? t('recipe.pictureNewOrKeep') 
                      : t('recipe.pictureSelectNew')}
                </FieldDescription>
              </Field>

              <Field>
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="recipe-description">{t('recipe.description')} *</Label>
                  <span className={`text-xs ${descriptionOk ? "text-muted-foreground" : "text-destructive"}`}>
                    {descriptionWordCount}/500 {t('recipe.words')}
                  </span>
                </div>

                <Textarea
                  id="recipe-description"
                  rows={3}
                  value={description}
                  onChange={(e) => {
                    const next = e.target.value
                    if (countWords(next) <= 500) setDescription(next)
                    else {
                      const words = next.trim().split(/\s+/).slice(0, 500)
                      setDescription(words.join(" "))
                    }
                  }}
                  required
                />

                {!descriptionOk && (
                  <p className="text-xs text-destructive">
                    {t('recipe.descriptionLimit')}
                  </p>
                )}
              </Field>

              <Field>
                <Label htmlFor="recipe-instructions">{t('recipe.instructions')}</Label>
                <Textarea
                  id="recipe-instructions"
                  rows={5}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder={t('recipe.instructionsPlaceholder')}
                />
              </Field>
            </FieldGroup>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label>{t('recipe.category')} *</Label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Button
                      key={c}
                      type="button"
                      variant={category === c ? "default" : "outline"}
                      onClick={() => setCategory(c)}
                    >
                      {t(`category.${c.toLowerCase()}`)}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t('recipe.dietaryPreferences')}</Label>
                <div className="flex flex-wrap gap-2">
                  {dietaryOptions.map((d) => (
                    <Button
                      key={d}
                      type="button"
                      variant={dietaryPreferences.includes(d) ? "default" : "outline"}
                      onClick={() => toggleDietary(d)}
                    >
                      {t(`dietary.${d.toLowerCase()}`)}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <Field>
              <Label htmlFor="recipe-price">{t('recipe.price')} *</Label>
              <Input
                id="recipe-price"
                inputMode="decimal"
                value={priceInput}
                onChange={(e) => setPriceInput(sanitizeNumericInput(e.target.value))}
                placeholder={t('recipe.priceExample')}
                required
              />
              <p className="text-xs text-muted-foreground">
                {t('recipe.priceNumbers')}
              </p>
            </Field>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>{t('recipe.ingredients')} *</Label>
                <div className="flex items-center gap-2">
                  <Button type="button" size="icon" onClick={addIngredient}>
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={removeLastIngredient}
                    disabled={ingredients.length <= 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {ingredients.map((row) => (
                <div key={row.id} className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <Input
                    placeholder={t('recipe.ingredientPlaceholder')}
                    value={row.name}
                    onChange={updateIngredientName(row.id)}
                  />
                  <Input
                    placeholder={t('recipe.amountPlaceholder')}
                    inputMode="decimal"
                    value={row.amount}
                    onChange={updateIngredientAmount(row.id)}
                  />
                  <Input
                    placeholder={t('recipe.unitPlaceholder')}
                    value={row.unit}
                    onChange={updateIngredientUnit(row.id)}
                  />
                </div>
              ))}

              <p className="text-xs text-muted-foreground">
                {t('recipe.ingredientsRequired')}
              </p>
            </div>

            {saveError && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                {saveError}
              </div>
            )}
          </div>

          <DialogFooter className="shrink-0 mt-auto border-t pt-4 px-6 pb-6 bg-background">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                {t('recipe.cancel')}
              </Button>
            </DialogClose>

            <Button type="submit" disabled={!canSave || saving}>
              {saving ? t('recipe.saving') : mode === "create" ? t('recipe.save') : t('recipe.saveChanges')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
