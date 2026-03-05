// features/Sidebar.tsx

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { MultiSelect } from "@/components/ui/multi-select"
import { useTranslation } from "react-i18next"
import type { Category, DietaryPreference } from "@/types/recipe"

type SidebarProps = {
  searchQuery: string
  maxBudget: number
  maxPrice: number
  selectedDiets: DietaryPreference[]
  selectedCategories: Category[]
  onSearchQueryChange: (query: string) => void
  onMaxPriceChange: (value: number) => void
  onMaxBudgetChange: (value: number) => void
  onDietsChange: (values: DietaryPreference[]) => void
  onCategoriesChange: (values: Category[]) => void
}

export function Sidebar({
  searchQuery,
  maxBudget,
  maxPrice,
  selectedDiets,
  selectedCategories,
  onSearchQueryChange,
  onMaxPriceChange,
  onMaxBudgetChange,
  onDietsChange,
  onCategoriesChange,
}: SidebarProps) {
  const { t } = useTranslation()
  
  return (
    <div className="w-full md:w-1/4 p-4 space-y-6 bg-gray-50 border-r">
      <h2 className="text-2xl font-semibold">{t('sidebar.filters')}</h2>

      {/* Search Bar */}
      <div className="space-y-2">
        <label htmlFor="search" className="text-sm font-medium">
          {t('sidebar.search')}
        </label>
        <Input
          id="search"
          placeholder={t('sidebar.searchPlaceholder')}
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
        />
      </div>

      {/* Max Price Filter */}
      <div className="space-y-2">
        <Label htmlFor="maxBudget" className="text-sm font-medium">
          {t('sidebar.maxBudget')}
        </Label>
        <Input
          id="maxBudget"
          type="number"
          min={0}
          value={maxBudget}
          onChange={(e) => {
            const val = Number(e.target.value)
            if (val >= 0) onMaxBudgetChange(val)
          }}
          className="w-24"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="priceRange" className="text-sm font-medium">
          {t('sidebar.priceRange')}
        </Label>
        <Slider
          value={[maxPrice]}
          onValueChange={(value) => onMaxPriceChange(value[0])}
          min={0}
          max={maxBudget}
          step={5}
        />
        <div className="text-sm text-muted-foreground">
          0 - {maxPrice} kr
        </div>
      </div>

      {/* Dietary Preferences */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">{t('sidebar.dietaryPreferences')}</Label>
        <MultiSelect
          options={[
            { value: "Vegetarian", label: t('dietary.vegetarian') },
            { value: "Vegan", label: t('dietary.vegan') },
            { value: "Pescetarian", label: t('dietary.pescetarian') },
          ]}
          selected={selectedDiets}
          onChange={(vals) => onDietsChange(vals as DietaryPreference[])}
          placeholder={t('sidebar.allDiets')}
        />
      </div>

      {/* Category */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">{t('sidebar.category')}</Label>
        <MultiSelect
          options={[
            { value: "Breakfast", label: t('category.breakfast') },
            { value: "Lunch", label: t('category.lunch') },
            { value: "Dinner", label: t('category.dinner') },
            { value: "Dessert", label: t('category.dessert') },
          ]}
          selected={selectedCategories}
          onChange={(vals) => onCategoriesChange(vals as Category[])}
          placeholder={t('sidebar.allCategories')}
        />
      </div>

      {/* Other potential filters can go here */}

    </div>
  )
}
