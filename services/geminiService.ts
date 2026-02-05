
import { GoogleGenAI, Type } from "@google/genai";
import { Recipe, UploadType, DietType } from "../types";

export const detectIngredients = async (images: string[], type: UploadType): Promise<string[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  const prompt = type === 'ingredients' 
    ? "Act as a high-precision food identification system. Look at these images and list every single edible ingredient you see. If an item is ambiguous, provide your best guess based on shape/color. Return as a JSON array of strings."
    : "Act as an advanced OCR scanner for grocery receipts. Extract all food items, produce, meats, and pantry staples listed on these receipts. Ignore prices, store names, and tax. Clean the names (e.g., change 'RED APPLS' to 'Red Apples'). Return as a JSON array of strings.";

  const parts = images.map(img => ({
    inlineData: {
      mimeType: "image/jpeg",
      data: img.split(',')[1]
    }
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [...parts, { text: prompt }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  try {
    const text = response.text?.trim() || "[]";
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to parse ingredients:", error);
    return [];
  }
};

export const generateRecipes = async (ingredients: string[], diet: DietType = 'none'): Promise<Recipe[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  const dietConstraint = diet !== 'none' 
    ? `STRICT DIETARY CONSTRAINT: Every suggested recipe MUST strictly follow a ${diet.toUpperCase()} diet. Exclude any variations that violate ${diet} rules.`
    : "";

  const systemInstruction = `You are a world-class culinary expert. 
Available ingredients: ${ingredients.join(", ")}.
${dietConstraint}

Task: Create 3-5 diverse recipes. 
DIVERSITY RULE: Include at least one simple/quick recipe and at least two elaborate meals.

STRICT COOKING METHOD RULES:
1. You MUST provide the FULL, EXHAUSTIVE, step-by-step cooking procedure for every recipe. 
2. NEVER say "Prepare as instructed". Write out every single step.
3. INCLUSIVITY: Explicitly mention every ingredient from the 'fullIngredients' list inside the instructions.
4. SPICE LEVELS: The 'spiceLevelMild', 'spiceLevelMedium', and 'spiceLevelHot' fields MUST each contain the FULL step-by-step procedure.

Output format: A JSON array of recipe objects.`;

  // Use gemini-3-pro-preview for complex reasoning tasks like multi-constrained recipe generation.
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: "Generate full-method recipes. Ensure they respect my dietary preferences if specified.",
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            fullIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            instructions: { type: Type.STRING },
            missingIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            cuisineOrigin: { type: Type.STRING },
            cuisineDescription: { type: Type.STRING },
            tasteProfile: { type: Type.STRING },
            appearance: { type: Type.STRING },
            spiceLevelMild: { type: Type.STRING },
            spiceLevelMedium: { type: Type.STRING },
            spiceLevelHot: { type: Type.STRING },
          },
          required: [
            "name", "fullIngredients", "instructions", "missingIngredients", "cuisineOrigin", 
            "cuisineDescription", "tasteProfile", "appearance", 
            "spiceLevelMild", "spiceLevelMedium", "spiceLevelHot"
          ]
        }
      }
    }
  });

  try {
    const text = response.text?.trim() || "[]";
    const recipes = JSON.parse(text);
    return recipes.map((r: any, idx: number) => ({
      ...r,
      id: `recipe-${Date.now()}-${idx}`
    }));
  } catch (error) {
    console.error("Failed to generate recipes:", error);
    return [];
  }
};
