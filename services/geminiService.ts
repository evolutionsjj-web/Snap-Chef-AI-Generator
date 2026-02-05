
import { GoogleGenAI, Type } from "@google/genai";
import { Recipe, UploadType } from "../types";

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

export const generateRecipes = async (ingredients: string[]): Promise<Recipe[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  const systemInstruction = `You are a world-class culinary expert and cookbook author. 
Available ingredients: ${ingredients.join(", ")}.

Task: Create 3-5 diverse recipes. 
DIVERSITY RULE: Include at least one simple/quick recipe (like a sandwich, wrap, or salad) and at least two elaborate, gourmet-style meals.

STRICT COOKING METHOD RULES:
1. You MUST provide the FULL, EXHAUSTIVE, step-by-step cooking procedure for every recipe. 
2. NEVER say "Prepare as instructed" or "Follow standard steps". You must write out every single step from preparation, cooking, to plating.
3. INCLUSIVITY: You MUST mention every ingredient from the 'fullIngredients' list (both detected and missing) inside the instructions. Explain exactly when and how to add the missing items (e.g., "Heat the olive oil [missing ingredient] in a large skillet over medium heat...").
4. SPICE LEVELS: The 'spiceLevelMild', 'spiceLevelMedium', and 'spiceLevelHot' fields MUST each contain the FULL step-by-step procedure adjusted for that heat level. Do NOT just write a note about the spice; rewrite the full method.
5. If you cannot provide a full procedure for a recipe, do not suggest it at all.

Output format: A JSON array of recipe objects.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: "Generate 3-5 full-method recipes. Ensure simple options are included alongside gourmet ones.",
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
