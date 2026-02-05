
export type UploadType = 'ingredients' | 'receipt';

export type DietType = 'none' | 'keto' | 'vegan' | 'halal' | 'vegetarian' | 'low-carb';

export interface SubscriptionStatus {
  lastScanDate: string;
  count: number;
  isPremium: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  fullIngredients: string[];
  instructions: string;
  missingIngredients: string[];
  cuisineOrigin: string;
  cuisineDescription: string;
  tasteProfile: string;
  appearance: string;
  spiceLevelMild: string;
  spiceLevelMedium: string;
  spiceLevelHot: string;
  recipeImageUrl?: string;
}

export enum SpiceLevel {
  MILD = 'mild',
  MEDIUM = 'medium',
  HOT = 'hot'
}
