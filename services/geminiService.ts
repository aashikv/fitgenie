import { GoogleGenAI, Type, Schema, Content } from "@google/genai";
import { WeeklyWorkoutPlan, WeeklyMealPlan, CuisinePreference, DietaryType, ChatMessage } from "../types";

// Helper to get a fresh client instance with the current key
const getGenAI = () => {
  // The API key must be obtained exclusively from the environment variable process.env.API_KEY
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const WORKOUT_MODEL = 'gemini-2.5-flash';
const MEAL_MODEL = 'gemini-2.5-flash';
const CHAT_MODEL = 'gemini-2.5-flash';

// Robust JSON Cleaner
const cleanJson = (text: string) => {
  if (!text) return "{}";
  // 1. Remove markdown code blocks
  let cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
  
  // 2. Find the first '{' and the last '}' to strip any intro/outro text
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }
  
  return cleaned;
};

// --- Weekly Workout Generation ---

const exerciseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    sets: { type: Type.STRING },
    reps: { type: Type.STRING },
    notes: { type: Type.STRING },
  },
  required: ['name', 'sets', 'reps', 'notes']
};

const dailyWorkoutSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    day: { type: Type.STRING, description: "Day of the week (Monday, Tuesday...)" },
    focus: { type: Type.STRING, description: "Focus area e.g. Chest, Rest Day" },
    exercises: { type: Type.ARRAY, items: exerciseSchema }
  },
  required: ['day', 'focus', 'exercises']
};

const weeklyWorkoutSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    routineName: { type: Type.STRING },
    targetGoal: { type: Type.STRING },
    difficulty: { type: Type.STRING },
    schedule: { type: Type.ARRAY, items: dailyWorkoutSchema }
  },
  required: ['routineName', 'targetGoal', 'difficulty', 'schedule']
};

export const generateWeeklyWorkout = async (
  goal: string, 
  level: string, 
  equipment: string, 
  duration: string,
  healthConditions: string[]
): Promise<WeeklyWorkoutPlan> => {
  const healthContext = healthConditions.length > 0 
    ? `CONSIDER HEALTH CONDITIONS: ${healthConditions.join(', ')}. Ensure exercises are safe for these conditions.` 
    : "";

  const prompt = `Create a 7-DAY Weekly workout plan for a ${level} user.
  Goal: "${goal}".
  Equipment: "${equipment}".
  Avg Session Duration: ${duration} minutes.
  ${healthContext}
  Provide a schedule from Monday to Sunday. Include Rest days if necessary.`;

  const ai = getGenAI();

  try {
    // Attempt 1: Strict Schema Mode
    const response = await ai.models.generateContent({
      model: WORKOUT_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: weeklyWorkoutSchema,
        systemInstruction: "You are an expert fitness coach. Create structured, safe 7-day weekly plans.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    return JSON.parse(text) as WeeklyWorkoutPlan;

  } catch (error) {
    console.warn("Workout Generation (Schema) failed, retrying with Text mode...", error);
    
    // Attempt 2: Fallback to Loose JSON Mode with Clean Logic
    try {
        const response = await ai.models.generateContent({
            model: WORKOUT_MODEL,
            contents: prompt + "\n\nOutput strictly valid JSON matching the structure: { routineName, targetGoal, difficulty, schedule: [{ day, focus, exercises: [{ name, sets, reps, notes }] }] }.",
            config: {
              responseMimeType: "application/json", 
            },
        });
        const text = cleanJson(response.text || "");
        if (!text || text === "{}") throw new Error("Empty response on retry");
        return JSON.parse(text) as WeeklyWorkoutPlan;
    } catch (retryError) {
        console.error("Workout Generation (Retry) failed:", retryError);
        throw retryError;
    }
  }
};

// --- Weekly Meal Plan Generation ---

const mealSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    calories: { type: Type.STRING },
    protein: { type: Type.STRING },
    carbs: { type: Type.STRING },
    fats: { type: Type.STRING },
    ingredients: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ['name', 'calories', 'protein', 'ingredients']
};

const dailyMealSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    day: { type: Type.STRING },
    totalCalories: { type: Type.STRING },
    breakfast: mealSchema,
    lunch: mealSchema,
    dinner: mealSchema,
    snack: mealSchema
  },
  required: ['day', 'totalCalories', 'breakfast', 'lunch', 'dinner', 'snack']
};

const weeklyMealPlanSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    planName: { type: Type.STRING },
    weeklyGoal: { type: Type.STRING },
    schedule: { type: Type.ARRAY, items: dailyMealSchema }
  },
  required: ['planName', 'weeklyGoal', 'schedule']
};

export const generateWeeklyMealPlan = async (
  calories: string,
  dietaryType: DietaryType,
  allergies: string[],
  healthConditions: string[],
  cuisinePreference: CuisinePreference
): Promise<WeeklyMealPlan> => {
  let cuisineInstruction = "";
  if (cuisinePreference === 'South Indian') {
    cuisineInstruction = "Provide authentic South Indian dishes (Idli, Dosa, Rice, Sambar).";
  } else if (cuisinePreference === 'North Indian') {
    cuisineInstruction = "Provide authentic North Indian dishes (Roti, Dal, Sabzi).";
  }

  const healthInstruction = healthConditions.length > 0
    ? `CRITICAL HEALTH CONDITIONS: ${healthConditions.join(', ')}. Adjust ingredients to be safe (e.g., low sugar for Diabetes, low sodium for Hypertension).`
    : "";

  const prompt = `Create a 7-DAY Weekly meal plan (Mon-Sun). Target: ${calories} kcal/day.
  Dietary Type: ${dietaryType} (STRICT ADHERENCE REQUIRED).
  Cuisine: ${cuisinePreference}. ${cuisineInstruction}
  Allergies: ${allergies.join(', ') || "None"}.
  ${healthInstruction}
  Provide structured macros.`;

  const ai = getGenAI();

  try {
    // Attempt 1: Strict Schema
    const response = await ai.models.generateContent({
      model: MEAL_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: weeklyMealPlanSchema,
        systemInstruction: "You are an expert clinical nutritionist. Strictly adhere to dietary types and health conditions.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    return JSON.parse(text) as WeeklyMealPlan;

  } catch (error) {
    console.warn("Meal Generation (Schema) failed, retrying with Text mode...", error);
    
    // Attempt 2: Fallback
    try {
        const response = await ai.models.generateContent({
            model: MEAL_MODEL,
            contents: prompt + "\n\nOutput strictly valid JSON matching the structure: { planName, weeklyGoal, schedule: [{ day, totalCalories, breakfast, lunch, dinner, snack }] }.",
            config: {
              responseMimeType: "application/json",
            },
        });
        const text = cleanJson(response.text || "");
        if (!text || text === "{}") throw new Error("Empty response on retry");
        return JSON.parse(text) as WeeklyMealPlan;
    } catch (retryError) {
        console.error("Meal Generation (Retry) failed:", retryError);
        throw retryError;
    }
  }
};

// --- Chat ---

export const createChatSession = (userName: string, context: string, historyMessages: ChatMessage[]) => {
  // Convert local chat messages to Gemini Content format
  const history: Content[] = historyMessages.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.text }]
  }));

  const ai = getGenAI();
  return ai.chats.create({
    model: CHAT_MODEL,
    history: history,
    config: {
      systemInstruction: `You are FitGenie, a helpful fitness assistant for ${userName}. 
      Context & User Stats: ${context || 'General fitness advice'}.
      Keep answers concise, motivating, and use Markdown for formatting (bold, lists).`,
    }
  });
};