export type IngredientCategory =
  | 'Produce'
  | 'Dairy & Eggs'
  | 'Protein'
  | 'Pantry & Condiments'
  | 'Herbs & Aromatics'
  | 'Bakery & Grains';

export type DietaryTag =
  | 'Vegetarian'
  | 'Vegan'
  | 'Gluten-Free'
  | 'Dairy-Free'
  | 'High-Protein'
  | 'Quick';

export const DIETARY_FILTERS: DietaryTag[] = [
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Dairy-Free',
  'High-Protein',
  'Quick',
];

export const INGREDIENT_CATEGORIES: IngredientCategory[] = [
  'Produce',
  'Dairy & Eggs',
  'Protein',
  'Herbs & Aromatics',
  'Pantry & Condiments',
  'Bakery & Grains',
];

export interface IdentifiedIngredient {
  id: string;
  name: string;
  quantity: string;
  category: IngredientCategory;
  freshnessNote: 'Fresh' | 'Use soon' | 'Staple';
  selected: boolean;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  inFridge: boolean;
  substitution?: string;
}

export interface CookingStep {
  stepNumber: number;
  title: string;
  instruction: string;
  durationMinutes?: number;
  tip?: string;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  cuisine: string;
  prepMinutes: number;
  cookMinutes: number;
  totalMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Moderate' | 'Weekend';
  dietaryTags: DietaryTag[];
  caloriesEstimate: number;
  proteinGrams: number;
  imageUrl?: string;
  ingredients: RecipeIngredient[];
  steps: CookingStep[];
  chefNote: string;
}

export interface FridgeAnalysisResponse {
  fridgeSummary: string;
  ingredients: Omit<IdentifiedIngredient, 'selected'>[];
  recipes: Recipe[];
}

export interface RecipeGenerationResponse {
  recipes: Recipe[];
}
