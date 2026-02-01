import React, { useState, useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { Activity, Flame, Utensils, TrendingUp, ArrowRight, Plus, X, Droplets, Minus, History, Clock } from 'lucide-react';
import { UserProfile, ActivityLog, WeightLog, MealLog } from '../types';

interface DashboardProps {
  userProfile: UserProfile;
  activityLogs: ActivityLog[];
  mealLogs: MealLog[];
  weightLogs: WeightLog[];
  waterIntake: number;
  onUpdateWater: (amount: number) => void;
  onViewChange: (view: 'dashboard' | 'workout' | 'meals' | 'chat') => void;
  onAddActivity: (activity: Omit<ActivityLog, 'id'>) => void;
  onAddWeight: (weight: number) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  userProfile, 
  activityLogs, 
  mealLogs,
  weightLogs, 
  waterIntake,
  onUpdateWater,
  onViewChange,
  onAddActivity,
  onAddWeight
}) => {
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showWeightModal, setShowWeightModal] = useState(false);
  
  // Activity Form State
  const [actName, setActName] = useState('Gym Workout');
  const [actCal, setActCal] = useState('');
  const [actDur, setActDur] = useState('');

  // Weight Form State
  const [newWeight, setNewWeight] = useState('');

  // --- Data Processing for Charts (Memoized) ---

  // Aggregate Activity & Meal Logs by Date for the chart
  const chartData = useMemo(() => {
    const dailyStats = new Map<string, { caloriesBurned: number; caloriesConsumed: number }>();

    // Process Activities
    activityLogs.forEach(log => {
      const dateKey = new Date(log.date).toLocaleDateString();
      const current = dailyStats.get(dateKey) || { caloriesBurned: 0, caloriesConsumed: 0 };
      dailyStats.set(dateKey, {
        ...current,
        caloriesBurned: current.caloriesBurned + log.caloriesBurned
      });
    });

    // Process Meals
    mealLogs.forEach(log => {
      const dateKey = new Date(log.date).toLocaleDateString();
      const current = dailyStats.get(dateKey) || { caloriesBurned: 0, caloriesConsumed: 0 };
      dailyStats.set(dateKey, {
        ...current,
        caloriesConsumed: current.caloriesConsumed + log.calories
      });
    });

    // Convert map to array, sort by date, and take last 7 entries
    return Array.from(dailyStats.entries())
      .map(([date, stats]) => ({
        name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        fullDate: new Date(date),
        caloriesBurned: stats.caloriesBurned,
        caloriesConsumed: stats.caloriesConsumed
      }))
      .sort((a, b) => a.fullDate.getTime() - b.fullDate.getTime())
      .slice(-7);
  }, [activityLogs, mealLogs]);

  const weightData = useMemo(() => {
      return weightLogs.slice(-10).map(log => ({
        name: new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        weight: log.weight
      }));
  }, [weightLogs]);

  const handleActivitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (actName && actCal && actDur) {
      onAddActivity({
        date: new Date().toISOString(),
        activityName: actName,
        caloriesBurned: parseInt(actCal),
        durationMinutes: parseInt(actDur)
      });
      setShowActivityModal(false);
      setActCal('');
      setActDur('');
      setActName('Gym Workout');
    }
  };

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newWeight) {
      onAddWeight(parseFloat(newWeight));
      setShowWeightModal(false);
      setNewWeight('');
    }
  };

  const totalCaloriesBurned = useMemo(() => activityLogs.reduce((acc, curr) => acc + curr.caloriesBurned, 0), [activityLogs]);
  const totalCaloriesConsumed = useMemo(() => mealLogs.reduce((acc, curr) => acc + curr.calories, 0), [mealLogs]);
  const totalDuration = useMemo(() => activityLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0), [activityLogs]);
  
  // Calculate weight difference
  const weightDiff = useMemo(() => {
      const startWeight = weightLogs.length > 0 ? weightLogs[0].weight : parseFloat(userProfile.currentWeight);
      const currentWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : parseFloat(userProfile.currentWeight);
      return (currentWeight - startWeight).toFixed(1);
  }, [weightLogs, userProfile.currentWeight]);

  return (
    <div className="p-6 md:p-8 space-y-8 animate-fade-in relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Welcome, {userProfile.name}!</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
             Track your progress towards <span className="font-semibold text-indigo-600 dark:text-indigo-400">{userProfile.targetWeight}kg</span>.
          </p>
        </div>
        <div className="flex gap-3">
           <button 
            onClick={() => setShowWeightModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl shadow-sm hover:bg-slate-50 dark:hover:bg-slate-750 transition-all font-medium active:scale-95"
          >
            <Plus className="w-4 h-4" /> Log Weight
          </button>
          <button 
            onClick={() => setShowActivityModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 transition-all font-medium active:scale-95"
          >
            <Plus className="w-4 h-4" /> Log Activity
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Consumed', value: `${totalCaloriesConsumed} kcal`, icon: Utensils, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
          { label: 'Burned', value: `${totalCaloriesBurned} kcal`, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
          { label: 'Active Time', value: `${Math.floor(totalDuration / 60)}h ${totalDuration % 60}m`, icon: Activity, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Weight Change', value: `${weightDiff} kg`, icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
            <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</h3>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Charts Section - Takes 2/3 width on large screens */}
        <div className="lg:col-span-2 space-y-8">
             {/* Intake vs Burn Chart */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Calories: Consumed vs Burned</h3>
              <div className="h-72 w-full">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12 }} 
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12 }} 
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', backgroundColor: '#1e293b', color: '#f8fafc' }}
                      />
                      <Legend iconType="circle" />
                      <Bar dataKey="caloriesConsumed" name="Consumed" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={20} />
                      <Bar dataKey="caloriesBurned" name="Burned" fill="#f97316" radius={[4, 4, 0, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <Activity className="w-12 h-12 mb-2 opacity-20" />
                    <p>Log meals or activity to see stats</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent History List */}
            {(activityLogs.length > 0 || mealLogs.length > 0) && (
               <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                     <History className="w-5 h-5 text-indigo-500" /> Recent History
                  </h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-700">
                     {[...activityLogs.map(l => ({...l, type: 'activity'})), ...mealLogs.map(l => ({...l, type: 'meal'}))]
                       .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                       .slice(0, 4)
                       .map((log: any) => (
                        <div key={log.id} className="py-3 flex justify-between items-center">
                           <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${log.type === 'activity' ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600' : 'bg-green-50 dark:bg-green-900/20 text-green-600'}`}>
                                 {log.type === 'activity' ? <Flame className="w-4 h-4" /> : <Utensils className="w-4 h-4" />}
                              </div>
                              <div>
                                 <p className="font-medium text-slate-900 dark:text-white">{log.type === 'activity' ? log.activityName : log.mealName}</p>
                                 <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                                    {log.type === 'activity' ? `${log.durationMinutes} min activity` : `${log.mealType || 'Meal'}`}
                                 </p>
                              </div>
                           </div>
                           <div className="text-right">
                              <p className={`font-bold ${log.type === 'activity' ? 'text-orange-600 dark:text-orange-400' : 'text-green-600 dark:text-green-400'}`}>
                                 {log.type === 'activity' ? '-' : '+'}{log.type === 'activity' ? log.caloriesBurned : log.calories} kcal
                              </p>
                              <p className="text-xs text-slate-400">
                                {new Date(log.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </p>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            )}

            {/* Weight Chart */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Weight Trend</h3>
              <div className="h-72 w-full">
                {weightData.length > 1 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weightData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12 }} 
                        dy={10}
                      />
                      <YAxis 
                        domain={['dataMin - 2', 'dataMax + 2']}
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12 }} 
                      />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', backgroundColor: '#1e293b', color: '#f8fafc' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#ec4899" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: '#ec4899', strokeWidth: 2, stroke: '#fff' }} 
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <TrendingUp className="w-12 h-12 mb-2 opacity-20" />
                    <p>Log at least 2 weight entries to see the trend</p>
                  </div>
                )}
              </div>
            </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
            {/* Water Tracker */}
            <div className="bg-blue-500 dark:bg-blue-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-200 dark:shadow-none flex flex-col justify-between h-80 relative overflow-hidden">
                <div className="relative z-10">
                   <div className="flex items-center gap-2 mb-2 opacity-90">
                      <Droplets className="w-5 h-5" />
                      <span className="font-semibold uppercase tracking-wider text-sm">Water Intake</span>
                   </div>
                   <h3 className="text-5xl font-bold">{waterIntake}</h3>
                   <span className="text-blue-100 text-sm">glasses (250ml)</span>
                </div>
                
                <div className="relative z-10 flex gap-4 mt-8">
                   <button 
                    onClick={() => onUpdateWater(Math.max(0, waterIntake - 1))}
                    className="w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all active:scale-95"
                   >
                     <Minus className="w-6 h-6" />
                   </button>
                   <button 
                    onClick={() => onUpdateWater(waterIntake + 1)}
                    className="w-12 h-12 rounded-full bg-white text-blue-600 hover:bg-blue-50 flex items-center justify-center transition-all shadow-lg active:scale-95"
                   >
                     <Plus className="w-6 h-6" />
                   </button>
                </div>
                
                {/* Decorative water waves */}
                <div className="absolute bottom-0 left-0 right-0 h-32 opacity-20">
                   <svg viewBox="0 0 1440 320" className="absolute bottom-0 w-full h-full fill-white">
                      <path fillOpacity="1" d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
                   </svg>
                </div>
            </div>

            {/* Quick Actions List */}
             <div onClick={() => onViewChange('meals')} className="bg-white dark:bg-slate-800 border border-green-100 dark:border-green-900/30 p-6 rounded-2xl cursor-pointer hover:shadow-md transition-all group">
                <div className="flex justify-between items-start mb-4">
                   <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                      <UtensilsIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                   </div>
                   <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-green-600 transition-colors" />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-white mb-1">Plan {userProfile.cuisinePreference} Meals</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Get tailored recipes strictly following your preferences.</p>
             </div>

             <div onClick={() => onViewChange('workout')} className="bg-white dark:bg-slate-800 border border-indigo-100 dark:border-indigo-900/30 p-6 rounded-2xl cursor-pointer hover:shadow-md transition-all group">
                <div className="flex justify-between items-start mb-4">
                   <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
                      <DumbbellIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                   </div>
                   <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 transition-colors" />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-white mb-1">Generate Workout</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Smart routines based on {userProfile.activityLevel} activity.</p>
             </div>
        </div>
      </div>

      {/* Activity Modal */}
      {showActivityModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4 animate-fade-in backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-xl border dark:border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold dark:text-white">Log Activity</h3>
              <button onClick={() => setShowActivityModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleActivitySubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Activity Name</label>
                <input type="text" value={actName} onChange={e => setActName(e.target.value)} className="w-full border dark:border-slate-600 p-2 rounded-lg mt-1 bg-slate-50 dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. Running" required />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Calories Burned</label>
                <input type="number" value={actCal} onChange={e => setActCal(e.target.value)} className="w-full border dark:border-slate-600 p-2 rounded-lg mt-1 bg-slate-50 dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. 300" required />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Duration (mins)</label>
                <input type="number" value={actDur} onChange={e => setActDur(e.target.value)} className="w-full border dark:border-slate-600 p-2 rounded-lg mt-1 bg-slate-50 dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. 30" required />
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 active:scale-95 transition-all">Add Log</button>
            </form>
          </div>
        </div>
      )}

      {/* Weight Modal */}
      {showWeightModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4 animate-fade-in backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-xl border dark:border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold dark:text-white">Update Weight</h3>
              <button onClick={() => setShowWeightModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleWeightSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">New Weight (kg)</label>
                <input type="number" step="0.1" value={newWeight} onChange={e => setNewWeight(e.target.value)} className="w-full border dark:border-slate-600 p-2 rounded-lg mt-1 bg-slate-50 dark:bg-slate-700 dark:text-white focus:ring-2 focus:ring-green-500 outline-none" placeholder="e.g. 75.5" required />
              </div>
              <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 active:scale-95 transition-all">Update</button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

// Icons to avoid imports from lucide-react in quick actions if name conflict
const UtensilsIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>
);

const DumbbellIcon: React.FC<{className?: string}> = ({className}) => (
   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>
);

export default Dashboard;