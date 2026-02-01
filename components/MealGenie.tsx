import React, { useState } from 'react';
import { generateWeeklyMealPlan } from '../services/geminiService';
import { WeeklyMealPlan, Meal, UserProfile, MealLog } from '../types';
import { Utensils, Carrot, Flame, Loader2, ChefHat, Leaf, Info, Calendar, Check, PlusCircle, RotateCcw } from 'lucide-react';

interface MealGenieProps {
  userProfile?: UserProfile;
  weeklyPlan: WeeklyMealPlan | null;
  onPlanGenerated: (plan: WeeklyMealPlan) => void;
  mealLogs: MealLog[];
  onLogMeal: (meal: Omit<MealLog, 'id'>) => void;
  onRemoveMeal: (id: string) => void;
}

const MealGenie: React.FC<MealGenieProps> = ({ userProfile, weeklyPlan, onPlanGenerated, mealLogs, onLogMeal, onRemoveMeal }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  // Form State
  const [calories, setCalories] = useState('2000');
  
  // Use profile data
  const cuisinePreference = userProfile?.cuisinePreference || 'Global';
  const allergies = userProfile?.allergies || [];
  const healthConditions = userProfile?.healthConditions || [];
  const dietaryType = userProfile?.dietaryType || 'Vegetarian';

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const result = await generateWeeklyMealPlan(calories, dietaryType, allergies, healthConditions, cuisinePreference);
      onPlanGenerated(result);
    } catch (err: any) {
      console.error(err);
      const message = err instanceof Error ? err.message : String(err);
      setError(message || "Failed to cook up a plan. Please check your API Key and try again.");
    } finally {
      setLoading(false);
    }
  };

  const isToday = (dateString: string) => {
    const d = new Date(dateString);
    const today = new Date();
    return d.getDate() === today.getDate() &&
           d.getMonth() === today.getMonth() &&
           d.getFullYear() === today.getFullYear();
  };

  const getLogForMeal = (mealName: string) => {
    // Returns the ID of the log if it exists for TODAY
    const log = mealLogs.find(l => l.mealName === mealName && isToday(l.date));
    return log;
  };

  const handleLogToggle = (meal: Meal, type: string) => {
    const existingLog = getLogForMeal(meal.name);

    if (existingLog) {
      onRemoveMeal(existingLog.id);
    } else {
      onLogMeal({
         date: new Date().toISOString(),
         mealName: meal.name,
         calories: parseInt(meal.calories) || 0,
         mealType: type as any
      });
    }
  };

  const MealCard: React.FC<{ title: string; meal: Meal; color: string; icon: React.ElementType }> = ({ title, meal, color, icon: Icon }) => {
    const existingLog = getLogForMeal(meal.name);
    const isLogged = !!existingLog;
    
    return (
      <div className={`bg-white dark:bg-slate-800 rounded-2xl shadow-sm border-l-4 ${color} overflow-hidden hover:shadow-md transition-shadow relative`}>
        <div className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <div className={`p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700`}>
                  <Icon className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              </div>
              {title}
            </h3>
            <button 
               onClick={() => handleLogToggle(meal, title)}
               className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                 isLogged 
                 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400' 
                 : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-green-100 hover:text-green-700'
               }`}
               title={isLogged ? "Click to remove log" : "Click to log meal"}
            >
              {isLogged ? <Check className="w-3 h-3" /> : <PlusCircle className="w-3 h-3" />}
              {isLogged ? 'Logged' : 'Log Meal'}
            </button>
          </div>
          
          <h4 className="text-lg font-bold text-indigo-900 dark:text-indigo-300 mb-2 leading-tight">{meal.name}</h4>
          
          <div className="flex gap-2 mb-4 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded font-bold text-slate-700 dark:text-slate-200">{meal.calories} kcal</span>
            <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded">P: {meal.protein}</span>
            <span className="bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded">C: {meal.carbs}</span>
            <span className="bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 px-2 py-0.5 rounded">F: {meal.fats}</span>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ingredients</p>
            <ul className="text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
              {meal.ingredients.slice(0, 4).map((ing, i) => (
                <li key={i} className="truncate">{ing}</li>
              ))}
              {meal.ingredients.length > 4 && <li className="text-slate-400 italic">...and more</li>}
            </ul>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-xl">
             <Utensils className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          Weekly Meal Genie
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
          Personalized <strong>{dietaryType} {cuisinePreference}</strong> 7-Day Plan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 sticky top-6">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Plan Settings</h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Target Calories</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    className="w-full rounded-lg border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 p-2.5 pl-10 text-slate-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                  <Flame className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>

              <div className="p-3 bg-orange-50 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300 rounded-lg text-xs border border-orange-100 dark:border-orange-800 mb-2 space-y-1">
                 <p><strong>Diet:</strong> {dietaryType}</p>
                 <p><strong>Cuisine:</strong> {cuisinePreference}</p>
                 {allergies.length > 0 && <p><strong>No:</strong> {allergies.join(', ')}</p>}
                 {healthConditions.length > 0 && !healthConditions.includes('None') && <p><strong>Health:</strong> {healthConditions.join(', ')}</p>}
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-green-200 dark:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed active:scale-95"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ChefHat className="w-5 h-5" />}
                {loading ? 'Cooking...' : weeklyPlan ? 'Regenerate' : 'Generate Week'}
              </button>
            </form>
          </div>
        </div>

        {/* Results Display */}
        <div className="lg:col-span-3">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 p-4 rounded-xl border border-red-100 dark:border-red-800 mb-4 break-words">
              <strong>Error:</strong> {error}
            </div>
          )}

          {!weeklyPlan && !loading && !error && (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 bg-slate-50 dark:bg-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
              <Calendar className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg font-medium">Generate your full week's meal plan.</p>
            </div>
          )}

           {loading && (
             <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-green-500 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                <Loader2 className="w-12 h-12 animate-spin mb-4" />
                <p className="font-medium animate-pulse">Planning 7 days of nutrition...</p>
             </div>
          )}

          {weeklyPlan && !loading && (
            <div className="space-y-6 animate-fade-in-up">
              {/* Plan Header */}
              <div className="bg-green-600 rounded-2xl p-6 text-white shadow-lg shadow-green-200 dark:shadow-none flex flex-col sm:flex-row justify-between items-center gap-4">
                 <div>
                    <h2 className="text-2xl font-bold">{weeklyPlan.planName}</h2>
                    <p className="text-green-100 opacity-90">{weeklyPlan.weeklyGoal}</p>
                 </div>
                 <div className="bg-white/20 p-3 rounded-full">
                    <Leaf className="w-6 h-6 text-white" />
                 </div>
              </div>

              {/* Day Tabs */}
              <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
                 {weeklyPlan.schedule.map((dayPlan, idx) => (
                    <button
                       key={idx}
                       onClick={() => setSelectedDayIndex(idx)}
                       className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                          selectedDayIndex === idx 
                          ? 'bg-green-600 text-white shadow-md' 
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                       }`}
                    >
                       Day {idx + 1}
                    </button>
                 ))}
              </div>

              {/* Active Day Content */}
              <div className="animate-fade-in">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="text-xl font-bold text-slate-800 dark:text-white">{weeklyPlan.schedule[selectedDayIndex].day}</h3>
                     <span className="text-sm text-green-600 dark:text-green-400 font-semibold bg-green-50 dark:bg-green-900/30 px-3 py-1 rounded-full">
                        Total: {weeklyPlan.schedule[selectedDayIndex].totalCalories} kcal
                     </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <MealCard title="Breakfast" meal={weeklyPlan.schedule[selectedDayIndex].breakfast} color="border-orange-400" icon={Carrot} />
                    <MealCard title="Lunch" meal={weeklyPlan.schedule[selectedDayIndex].lunch} color="border-green-500" icon={Utensils} />
                    <MealCard title="Dinner" meal={weeklyPlan.schedule[selectedDayIndex].dinner} color="border-indigo-500" icon={ChefHat} />
                    <MealCard title="Snack" meal={weeklyPlan.schedule[selectedDayIndex].snack} color="border-pink-400" icon={Leaf} />
                  </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 p-4 rounded-xl text-sm flex gap-3 items-start border border-blue-100 dark:border-blue-800">
                <Info className="w-5 h-5 shrink-0 mt-0.5" />
                <p>Click "Log Meal" to add calories to your dashboard. Click "Logged" to undo.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MealGenie;