
export interface Ingredient {
  id: string;
  name: string;
  category?: string;
  addedAt: number;
}

export interface Recipe {
  name: string;
  description: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  ingredients: {
    item: string;
    amount: string;
  }[];
  instructions: string[];
  nutrition: {
    calories: number;
    protein: string;
    carbs: string;
    fat: string;
  };
}

export enum MealType {
  BREAKFAST = 'Breakfast',
  LUNCH = 'Lunch',
  DINNER = 'Dinner',
  SNACK = 'Snack'
}

export enum DietaryRequirement {
  NONE = 'None',
  VEGAN = 'Vegan',
  VEGETARIAN = 'Vegetarian',
  GLUTEN_FREE = 'Gluten Free',
  DAIRY_FREE = 'Dairy Free',
  KETO = 'Keto',
  PALEO = 'Paleo'
}

export interface Preferences {
  mealType: MealType;
  dietaryRequirement: DietaryRequirement;
}
