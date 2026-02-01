export interface Exercise {
  name: string;
  sets: string;
  reps: string;
  notes: string;
}

export interface DailyWorkout {
  day: string;
  focus: string; // e.g., "Leg Day" or "Rest"
  exercises: Exercise[];
}

export interface WeeklyWorkoutPlan {
  routineName: string;
  targetGoal: string;
  difficulty: string;
  schedule: DailyWorkout[];
}

export interface Meal {
  name: string;
  calories: string;
  protein: string;
  carbs: string;
  fats: string;
  ingredients: string[];
}

export interface DailyMealPlan {
  day: string;
  totalCalories: string;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snack: Meal;
}

export interface WeeklyMealPlan {
  planName: string;
  weeklyGoal: string;
  schedule: DailyMealPlan[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

// New Types for State Management
export type CuisinePreference = 'South Indian' | 'North Indian' | 'Other Indian' | 'Global';
export type DietaryType = 'Vegetarian' | 'Non-Vegetarian' | 'Eggetarian' | 'Vegan' | 'Jain';

export interface UserProfile {
  name: string;
  pin: string;
  age: string;
  gender: 'Male' | 'Female' | 'Other';
  height: string;
  currentWeight: string;
  targetWeight: string;
  goal: string;
  activityLevel: 'Sedentary' | 'Lightly Active' | 'Active' | 'Very Active';
  cuisinePreference: CuisinePreference;
  dietaryType: DietaryType;
  allergies: string[];
  healthConditions: string[]; // e.g., Diabetes, Hypertension
}

export interface ActivityLog {
  id: string;
  date: string;
  activityName: string;
  caloriesBurned: number;
  durationMinutes: number;
}

export interface MealLog {
  id: string;
  date: string;
  mealName: string;
  calories: number;
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
}

export interface WeightLog {
  id: string;
  date: string;
  weight: number;
}
