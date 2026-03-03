// features/Sidebar.tsx

import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { useTranslation } from "react-i18next"

type SidebarProps = {
  searchQuery: string
  selectedPriceRange: [number, number]
  selectedFilters: {
    vegetarian: boolean
    glutenFree: boolean
    dairyFree: boolean
  }
  onSearchQueryChange: (query: string) => void
  onPriceRangeChange: (min: number, max: number) => void
  onFilterChange: (filter: string) => void
}

export function Sidebar({
  searchQuery,
  selectedPriceRange,
  selectedFilters,
  onSearchQueryChange,
  onPriceRangeChange,
  onFilterChange,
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

      {/* Price Range Slider */}
      <div className="space-y-2">
        <Label htmlFor="priceRange" className="text-sm font-medium">
          {t('sidebar.priceRange')}
        </Label>
        <Slider
          value={selectedPriceRange}
          onChange={onPriceRangeChange}
          min={0}
          max={100}
          step={5}
        />
        <div>
          ${selectedPriceRange[0]} - ${selectedPriceRange[1]}
        </div>
      </div>

      {/* Dietary Preferences */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">{t('sidebar.dietaryPreferences')}</Label>
        <div className="flex flex-col">
          <Checkbox
            checked={selectedFilters.vegetarian}
            onChange={() => onFilterChange("vegetarian")}
          >
            {t('sidebar.vegetarian')}
          </Checkbox>
          <Checkbox
            checked={selectedFilters.glutenFree}
            onChange={() => onFilterChange("glutenFree")}
          >
            {t('sidebar.glutenFree')}
          </Checkbox>
          <Checkbox
            checked={selectedFilters.dairyFree}
            onChange={() => onFilterChange("dairyFree")}
          >
            {t('sidebar.dairyFree')}
          </Checkbox>
        </div>
      </div>

      {/* Other potential filters can go here */}

    </div>
  )
}
