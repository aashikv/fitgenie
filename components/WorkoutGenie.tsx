import React, { useState } from 'react';
import { generateWeeklyWorkout } from '../services/geminiService';
import { WeeklyWorkoutPlan, UserProfile, ActivityLog } from '../types';
import { Dumbbell, Clock, Zap, Target, Loader2, PlayCircle, Info, CalendarCheck, PlusCircle, Check } from 'lucide-react';

interface WorkoutGenieProps {
  userProfile?: UserProfile;
  weeklyPlan: WeeklyWorkoutPlan | null;
  onPlanGenerated: (plan: WeeklyWorkoutPlan) => void;
  activityLogs: ActivityLog[];
  onLogActivity: (activity: Omit<ActivityLog, 'id'>) => void;
  onRemoveActivity: (id: string) => void;
}

const WorkoutGenie: React.FC<WorkoutGenieProps> = ({ userProfile, weeklyPlan, onPlanGenerated, activityLogs, onLogActivity, onRemoveActivity }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  // Form State - Defaults based on profile if available
  const [goal, setGoal] = useState(userProfile?.goal || 'Build Muscle');
  const defaultLevel = userProfile?.activityLevel === 'Very Active' ? 'Advanced' 
                     : userProfile?.activityLevel === 'Active' ? 'Intermediate' 
                     : 'Beginner';
  const [level, setLevel] = useState(defaultLevel);
  const [equipment, setEquipment] = useState('Full Gym');
  const [duration, setDuration] = useState('45');

  const healthConditions = userProfile?.healthConditions || [];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await generateWeeklyWorkout(goal, level, equipment, duration, healthConditions);
      onPlanGenerated(result);
    } catch (err: any) {
      console.error(err);
      // Safe error extraction
      const message = err instanceof Error ? err.message : String(err);
      setError(message || "Failed to contact the Genie. Please check your API Key and try again.");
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

  const getLogForExercise = (exerciseName: string) => {
    return activityLogs.find(l => l.activityName === exerciseName && isToday(l.date));
  };

  const handleLogToggle = (exerciseName: string) => {
    const existingLog = getLogForExercise(exerciseName);

    if (existingLog) {
       onRemoveActivity(existingLog.id);
    } else {
       // Estimate calories based on intensity roughly (e.g., 50 kcal for a set/session of 1 exercise)
       const estimatedCalories = 50; 
       const estimatedDuration = 10;
   
       onLogActivity({
         date: new Date().toISOString(),
         activityName: exerciseName,
         caloriesBurned: estimatedCalories,
         durationMinutes: estimatedDuration
       });
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <div className="bg-indigo-100 dark:bg-indigo-900/30 p-2 rounded-xl">
             <Dumbbell className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
          </div>
          Weekly Workout Genie
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
           AI-generated 7-Day fitness schedule tailored to your equipment and needs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 sticky top-6">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Plan Settings</h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Goal</label>
                <input 
                  type="text"
                  value={goal} 
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-lg border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  placeholder="e.g. Build Muscle"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Experience Level</label>
                <select 
                  value={level} 
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full rounded-lg border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Equipment Access</label>
                <input 
                  type="text" 
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  placeholder="e.g. Dumbbells, Resistance Bands, None"
                  className="w-full rounded-lg border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Duration</label>
                <select 
                  value={duration} 
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full rounded-lg border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                >
                  <option value="15">15 Minutes</option>
                  <option value="30">30 Minutes</option>
                  <option value="45">45 Minutes</option>
                  <option value="60">60 Minutes</option>
                  <option value="90">90 Minutes</option>
                </select>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                {loading ? 'Generating...' : weeklyPlan ? 'Regenerate' : 'Generate Week'}
              </button>
            </form>
          </div>
        </div>

        {/* Results Display */}
        <div className="lg:col-span-2">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 p-4 rounded-xl border border-red-100 dark:border-red-800 mb-4 break-words">
              <strong>Error:</strong> {error}
            </div>
          )}

          {!weeklyPlan && !loading && !error && (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 bg-slate-50 dark:bg-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
              <CalendarCheck className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg font-medium">Create your 7-Day fitness routine.</p>
            </div>
          )}

          {loading && (
             <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-indigo-500 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                <Loader2 className="w-12 h-12 animate-spin mb-4" />
                <p className="font-medium animate-pulse">Designing your weekly transformation...</p>
             </div>
          )}

          {weeklyPlan && !loading && (
            <div className="space-y-6 animate-fade-in-up">
              {/* Header Card */}
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200 dark:shadow-none">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">{weeklyPlan.routineName}</h2>
                    <p className="text-indigo-100 mt-1">{weeklyPlan.targetGoal}</p>
                  </div>
                  <div className="flex gap-2">
                     <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                        <Target className="w-4 h-4" /> {weeklyPlan.difficulty}
                     </span>
                  </div>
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
                          ? 'bg-indigo-600 text-white shadow-md' 
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                       }`}
                    >
                       Day {idx + 1}
                    </button>
                 ))}
              </div>

              {/* Active Day Exercises */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden animate-fade-in">
                <div className="p-4 bg-slate-50 dark:bg-slate-750 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                   <div>
                      <span className="font-bold text-lg text-slate-800 dark:text-white block">
                        {weeklyPlan.schedule[selectedDayIndex].day}
                      </span>
                      <span className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">
                        Focus: {weeklyPlan.schedule[selectedDayIndex].focus}
                      </span>
                   </div>
                   <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                     {weeklyPlan.schedule[selectedDayIndex].exercises.length} Exercises
                   </span>
                </div>
                
                {weeklyPlan.schedule[selectedDayIndex].exercises.length === 0 ? (
                    <div className="p-8 text-center text-slate-400">Rest Day - No Exercises</div>
                ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-700">
                    {weeklyPlan.schedule[selectedDayIndex].exercises.map((ex, idx) => {
                       const existingLog = getLogForExercise(ex.name);
                       const isLogged = !!existingLog;
                       
                       return (
                        <div key={idx} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors group flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <div className="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                            {idx + 1}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-bold text-slate-800 dark:text-white text-lg">{ex.name}</h4>
                              <div className="flex flex-wrap gap-4 mt-2 text-sm text-slate-600 dark:text-slate-300">
                                  <span className="bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-md">Sets: <strong>{ex.sets}</strong></span>
                                  <span className="bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-md">Reps: <strong>{ex.reps}</strong></span>
                              </div>
                              {ex.notes && (
                                  <div className="mt-3 flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400 italic">
                                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-indigo-400" />
                                  {ex.notes}
                                  </div>
                              )}
                            </div>
                        </div>
                        <button 
                            onClick={() => handleLogToggle(ex.name)}
                            className={`shrink-0 flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-bold transition-all ${
                                isLogged 
                                ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400' 
                                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600'
                            }`}
                            title={isLogged ? "Click to remove log" : "Click to log set"}
                        >
                            {isLogged ? <Check className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
                            <span className="hidden sm:inline">{isLogged ? 'Logged' : 'Log Set'}</span>
                        </button>
                        </div>
                       );
                    })}
                    </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkoutGenie;