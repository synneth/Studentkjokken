// features/Sidebar.tsx

import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"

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
  return (
    <div className="w-full md:w-1/4 p-4 space-y-6 bg-gray-50 border-r">
      <h2 className="text-2xl font-semibold">Filters</h2>

      {/* Search Bar */}
      <div className="space-y-2">
        <label htmlFor="search" className="text-sm font-medium">
          Search Recipes
        </label>
        <Input
          id="search"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
        />
      </div>

      {/* Price Range Slider */}
      <div className="space-y-2">
        <Label htmlFor="priceRange" className="text-sm font-medium">
          Price Range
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
        <Label className="text-sm font-medium">Dietary Preferences</Label>
        <div className="flex flex-col">
          <Checkbox
            checked={selectedFilters.vegetarian}
            onChange={() => onFilterChange("vegetarian")}
          >
            Vegetarian
          </Checkbox>
          <Checkbox
            checked={selectedFilters.glutenFree}
            onChange={() => onFilterChange("glutenFree")}
          >
            Gluten-Free
          </Checkbox>
          <Checkbox
            checked={selectedFilters.dairyFree}
            onChange={() => onFilterChange("dairyFree")}
          >
            Dairy-Free
          </Checkbox>
        </div>
      </div>

      {/* Other potential filters can go here */}

    </div>
  )
}
