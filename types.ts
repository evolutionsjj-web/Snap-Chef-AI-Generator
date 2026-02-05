
export type UploadType = 'ingredients' | 'receipt';

export interface Recipe {
  id: string;
  name: string;
  fullIngredients: string[]; // Full list of ingredients with quantities
  instructions: string; // Full step-by-step cooking procedure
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

export interface ProcessedResult {
  ingredients: string[];
  recipes: Recipe[];
}

export enum SpiceLevel {
  MILD = 'mild',
  MEDIUM = 'medium',
  HOT = 'hot'
}
