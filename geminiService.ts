
import { GoogleGenAI, Type } from "@google/genai";
import { Recipe, Preferences } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Detects ingredients from an image using Gemini 3 Flash.
 */
export const detectIngredientsFromImage = async (base64Image: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: "Identify all the food ingredients and items present in this image. Return the names as a simple JSON array of strings.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });

    const ingredients = JSON.parse(response.text || "[]");
    return ingredients;
  } catch (error) {
    console.error("Error detecting ingredients:", error);
    return [];
  }
};

/**
 * Generates a recipe based on selected ingredients and preferences.
 */
export const generateRecipe = async (
  ingredients: string[],
  preferences: Preferences
): Promise<Recipe | null> => {
  const prompt = `Generate a delicious ${preferences.mealType} recipe using some or all of these ingredients: ${ingredients.join(", ")}. 
  The dietary requirement is: ${preferences.dietaryRequirement}. 
  Provide a creative name, description, prep time, cook time, servings, detailed ingredients with measurements, step-by-step instructions, and nutritional facts (calories, protein, carbs, fat).`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            prepTime: { type: Type.STRING },
            cookTime: { type: Type.STRING },
            servings: { type: Type.NUMBER },
            ingredients: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  item: { type: Type.STRING },
                  amount: { type: Type.STRING },
                },
                required: ["item", "amount"],
              },
            },
            instructions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            nutrition: {
              type: Type.OBJECT,
              properties: {
                calories: { type: Type.NUMBER },
                protein: { type: Type.STRING },
                carbs: { type: Type.STRING },
                fat: { type: Type.STRING },
              },
              required: ["calories", "protein", "carbs", "fat"],
            },
          },
          required: ["name", "description", "prepTime", "cookTime", "servings", "ingredients", "instructions", "nutrition"],
        },
      },
    });

    return JSON.parse(response.text || "null");
  } catch (error) {
    console.error("Error generating recipe:", error);
    return null;
  }
};
