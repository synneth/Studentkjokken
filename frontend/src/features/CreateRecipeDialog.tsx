import { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react"
import { Plus, Trash2 } from "lucide-react"
import { 
  useCreateRecipe, 
  type RecipeData, 
  type Category, 
  type DietaryPreference 
} from "@/hooks/useCreateRecipe"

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
  amount: string // holder som string for å kunne skrive "1,5"
}

type Props = {
  onCreate?: (data: RecipeData) => void
}

const uid = () => Math.random().toString(36).slice(2, 10)

function countWords(text: string) {
  return text.trim().length === 0 ? 0 : text.trim().split(/\s+/).length
}

// Tillat kun tall + ett desimalskilletegn (.,) - og ingen bokstaver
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

export function CreateRecipeDialog({ onCreate }: Props) {
  const { createRecipe, loading: saving, error: saveError } = useCreateRecipe()
  
  const categories: Category[] = ["Breakfast", "Lunch", "Dinner", "Dessert"]
  const dietaryOptions: DietaryPreference[] = [
    "Vegetarian",
    "Vegan",
    "Pescetarian",
  ]

  const [open, setOpen] = useState(false)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priceInput, setPriceInput] = useState("")
  const [category, setCategory] = useState<Category | null>(null)
  const [dietaryPreferences, setDietaryPreferences] = useState<
    DietaryPreference[]
  >([])
  const [imageFile, setImageFile] = useState<File | null>(null)

  const [ingredients, setIngredients] = useState<IngredientRow[]>([
    { id: uid(), name: "", amount: "" },
  ])

  // Ref til scroll-containeren
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll til bunn når antall ingredienser endres
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      })
    }
  }, [ingredients.length])

  const addIngredient = () =>
    setIngredients((p) => [...p, { id: uid(), name: "", amount: "" }])

  const removeLastIngredient = () =>
    setIngredients((p) => (p.length > 1 ? p.slice(0, -1) : p))

  const updateIngredientName =
    (id: string) => (e: ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value
      setIngredients((p) =>
        p.map((r) => (r.id === id ? { ...r, name: value } : r))
      )
    }

  const updateIngredientAmount =
    (id: string) => (e: ChangeEvent<HTMLInputElement>) => {
      const cleaned = sanitizeNumericInput(e.target.value)
      setIngredients((p) =>
        p.map((r) => (r.id === id ? { ...r, amount: cleaned } : r))
      )
    }

  const toggleDietary = (p: DietaryPreference) =>
    setDietaryPreferences((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    )

  const validIngredients = ingredients
    .map((i) => ({
      name: i.name.trim(),
      amount: i.amount.trim(),
      amountNumber: parsePositiveNumber(i.amount),
    }))
    .filter((i) => i.name.length > 0 && i.amountNumber !== null)
    .map((i) => ({ name: i.name, amount: i.amount }))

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
    setTitle("")
    setDescription("")
    setPriceInput("")
    setCategory(null)
    setDietaryPreferences([])
    setImageFile(null)
    setIngredients([{ id: uid(), name: "", amount: "" }])
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSave || !category || priceNumber === null) return

    const recipeData: RecipeData = {
      title: title.trim(),
      description: description.trim(),
      price: priceNumber,
      category,
      dietaryPreferences,
      ingredients: validIngredients,
    }

    // Lagre til Firebase (med bilde hvis valgt)
    await createRecipe(recipeData, imageFile || undefined)

    // Kall onCreate callback hvis den finnes
    onCreate?.(recipeData)

    setOpen(false)
    reset()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button size="icon" variant="outline" aria-label="Create recipe">
          <Plus className="h-5 w-5" />
        </Button>
      </DialogTrigger>

      <DialogContent className="h-[90vh] sm:max-w-2xl overflow-hidden flex flex-col">
        <form onSubmit={onSubmit} className="flex flex-col h-full">
          <DialogHeader className="shrink-0">
            <DialogTitle className="text-xl text-center">
              Create recipe
            </DialogTitle>
          </DialogHeader>

          {/* SCROLL BODY */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 space-y-6"
          >
            <FieldGroup>
              <Field>
                <Label htmlFor="recipe-title">Title *</Label>
                <Input
                  id="recipe-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="picture">Picture</FieldLabel>
                <Input 
                  id="picture" 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      if (!file.type.startsWith("image/")) {
                        alert("Kun bildefiler er tillatt")
                        e.target.value = ""
                        return
                      }
                      setImageFile(file)
                    }
                  }}
                />
                <FieldDescription>
                  {imageFile ? `Valgt: ${imageFile.name}` : "Select a picture to upload."}
                </FieldDescription>
              </Field>

              <Field>
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="recipe-description">Description *</Label>
                  <span
                    className={`text-xs ${
                      descriptionOk ? "text-muted-foreground" : "text-destructive"
                    }`}
                  >
                    {descriptionWordCount}/500 words
                  </span>
                </div>

                <Textarea
                  id="recipe-description"
                  rows={5}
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
                    Description cannot exceed 500 words.
                  </p>
                )}
              </Field>
            </FieldGroup>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Category *</Label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Button
                      key={c}
                      type="button"
                      variant={category === c ? "default" : "outline"}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Dietary preferences</Label>
                <div className="flex flex-wrap gap-2">
                  {dietaryOptions.map((d) => (
                    <Button
                      key={d}
                      type="button"
                      variant={
                        dietaryPreferences.includes(d) ? "default" : "outline"
                      }
                      onClick={() => toggleDietary(d)}
                    >
                      {d}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <Field>
              <Label htmlFor="recipe-price">Price *</Label>
              <Input
                id="recipe-price"
                inputMode="decimal"
                value={priceInput}
                onChange={(e) =>
                  setPriceInput(sanitizeNumericInput(e.target.value))
                }
                placeholder="e.g. 129.90"
                required
              />
              <p className="text-xs text-muted-foreground">
                Numbers only. You can use comma or dot as decimal separator.
              </p>
            </Field>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Ingredients *</Label>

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
                <div
                  key={row.id}
                  className="grid grid-cols-1 gap-3 md:grid-cols-2"
                >
                  <Input
                    placeholder="Ingredient..."
                    value={row.name}
                    onChange={updateIngredientName(row.id)}
                  />
                  <Input
                    placeholder="Amount..."
                    inputMode="decimal"
                    value={row.amount}
                    onChange={updateIngredientAmount(row.id)}
                  />
                </div>
              ))}

              <p className="text-xs text-muted-foreground">
                At least one ingredient must have both name and amount.
              </p>
            </div>

            {saveError && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                {saveError}
              </div>
            )}
          </div>

          {/* FOOTER ALLTID NEDERST */}
          <DialogFooter className="shrink-0 mt-auto border-t pt-4 px-4 bg-background">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>

            <Button type="submit" disabled={!canSave || saving}>
              {saving ? "Lagrer..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
