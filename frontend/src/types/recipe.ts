export type Category = "Breakfast" | "Lunch" | "Dinner" | "Dessert"
export type DietaryPreference = "Vegetarian" | "Vegan" | "Pescetarian"

export interface RecipeData {
  title: string
  description: string
  instructions?: string
  imageURL?: string
  price: number
  category: Category
  dietaryPreferences: DietaryPreference[]
  ingredients: Array<{ name: string; amount: string; unit?: string }>
}

export interface Recipe extends RecipeData {
  id: string
  userId: string
  createdAt: any
  updatedAt?: any
  rating?: number
}
