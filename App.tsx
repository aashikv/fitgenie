import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Dumbbell, 
  Utensils, 
  MessageSquareText, 
  Menu,
  X,
  Sparkles,
  User,
  Moon,
  Sun,
  LogOut
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import WorkoutGenie from './components/WorkoutGenie';
import MealGenie from './components/MealGenie';
import GenieChat from './components/GenieChat';
import Onboarding from './components/Onboarding';
import Auth from './components/Auth';
import Profile from './components/Profile';
import { UserProfile, ActivityLog, WeightLog, WeeklyMealPlan, WeeklyWorkoutPlan, MealLog, ChatMessage } from './types';

// Navigation State Type
type NavView = 'dashboard' | 'workout' | 'meals' | 'chat' | 'profile';

const App: React.FC = () => {
  // Global State
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true); // Loading state for hydration
  
  // Trackers
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [waterIntake, setWaterIntake] = useState(0); // Glasses
  
  // Chat History (Persistent)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  
  // Persistent Plans (Weekly)
  const [weeklyMealPlan, setWeeklyMealPlan] = useState<WeeklyMealPlan | null>(null);
  const [weeklyWorkoutPlan, setWeeklyWorkoutPlan] = useState<WeeklyWorkoutPlan | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // UI State
  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // --- Persistence Logic ---

  // 1. Load Data on Mount
  useEffect(() => {
    const loadData = () => {
      try {
        const storedProfile = localStorage.getItem('fitgenie_profile');
        const storedActivity = localStorage.getItem('fitgenie_activity');
        const storedMeals = localStorage.getItem('fitgenie_meals');
        const storedWeight = localStorage.getItem('fitgenie_weight');
        const storedChat = localStorage.getItem('fitgenie_chat');
        const storedWorkoutPlan = localStorage.getItem('fitgenie_workout_plan');
        const storedMealPlan = localStorage.getItem('fitgenie_meal_plan');

        if (storedProfile) {
          setUserProfile(JSON.parse(storedProfile));
          // If profile exists, we require Auth
          setIsAuthenticated(false);
        }
        if (storedActivity) setActivityLogs(JSON.parse(storedActivity));
        if (storedMeals) setMealLogs(JSON.parse(storedMeals));
        if (storedWeight) setWeightLogs(JSON.parse(storedWeight));
        if (storedChat) setChatMessages(JSON.parse(storedChat));
        if (storedWorkoutPlan) setWeeklyWorkoutPlan(JSON.parse(storedWorkoutPlan));
        if (storedMealPlan) setWeeklyMealPlan(JSON.parse(storedMealPlan));

      } catch (error) {
        console.error("Failed to load local data", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // 2. Save Data on Change
  useEffect(() => {
    if (loading) return; // Don't save empty states during loading
    if (userProfile) localStorage.setItem('fitgenie_profile', JSON.stringify(userProfile));
    localStorage.setItem('fitgenie_activity', JSON.stringify(activityLogs));
    localStorage.setItem('fitgenie_meals', JSON.stringify(mealLogs));
    localStorage.setItem('fitgenie_weight', JSON.stringify(weightLogs));
    localStorage.setItem('fitgenie_chat', JSON.stringify(chatMessages));
    if (weeklyWorkoutPlan) localStorage.setItem('fitgenie_workout_plan', JSON.stringify(weeklyWorkoutPlan));
    if (weeklyMealPlan) localStorage.setItem('fitgenie_meal_plan', JSON.stringify(weeklyMealPlan));
  }, [userProfile, activityLogs, mealLogs, weightLogs, chatMessages, weeklyWorkoutPlan, weeklyMealPlan, loading]);

  // Theme Handling
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Handlers
  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleOnboardingComplete = (profile: UserProfile) => {
    setUserProfile(profile);
    setIsAuthenticated(true);
    // Initialize weight log with starting weight
    setWeightLogs([{
      id: Date.now().toString(),
      date: new Date().toISOString(),
      weight: parseFloat(profile.currentWeight)
    }]);
    
    // Initialize Chat
    setChatMessages([
      {
        id: '1',
        role: 'model',
        text: `Hello ${profile.name}! I'm FitGenie. I'm ready to help you reach your goal of ${profile.goal}. Ask me about your diet, workouts, or progress!`,
        timestamp: Date.now()
      }
    ]);
  };

  const handleLogout = () => {
    // Just lock the screen, don't delete data
    setIsAuthenticated(false);
    setCurrentView('dashboard');
  };

  const handleResetData = () => {
    if (window.confirm("Are you sure? This will delete all your progress and profile data permanently.")) {
      localStorage.clear();
      setUserProfile(null);
      setActivityLogs([]);
      setMealLogs([]);
      setWeightLogs([]);
      setChatMessages([]);
      setWeeklyMealPlan(null);
      setWeeklyWorkoutPlan(null);
      setIsAuthenticated(false);
      window.location.reload(); // Hard reload to clear everything cleanly
    }
  };

  const handleAddActivity = (activity: Omit<ActivityLog, 'id'>) => {
    const newLog: ActivityLog = { ...activity, id: Date.now().toString() };
    setActivityLogs(prev => [...prev, newLog]);
  };

  const handleRemoveActivity = (logId: string) => {
    setActivityLogs(prev => prev.filter(log => log.id !== logId));
  };

  const handleAddMealLog = (meal: Omit<MealLog, 'id'>) => {
    const newLog: MealLog = { ...meal, id: Date.now().toString() };
    setMealLogs(prev => [...prev, newLog]);
  };

  const handleRemoveMealLog = (logId: string) => {
    setMealLogs(prev => prev.filter(log => log.id !== logId));
  };

  const handleAddWeight = (weight: number) => {
    const newLog: WeightLog = { 
      id: Date.now().toString(), 
      date: new Date().toISOString(), 
      weight 
    };
    setWeightLogs(prev => [...prev, newLog]);
    
    // Update current weight in profile implicitly
    if (userProfile) {
       setUserProfile({ ...userProfile, currentWeight: weight.toString() });
    }
  };

  const renderContent = () => {
    if (!userProfile) return null;

    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            userProfile={userProfile}
            activityLogs={activityLogs}
            mealLogs={mealLogs}
            weightLogs={weightLogs}
            waterIntake={waterIntake}
            onUpdateWater={setWaterIntake}
            onViewChange={setCurrentView}
            onAddActivity={handleAddActivity}
            onAddWeight={handleAddWeight}
          />
        );
      case 'workout':
        return <WorkoutGenie 
          userProfile={userProfile} 
          weeklyPlan={weeklyWorkoutPlan} 
          onPlanGenerated={setWeeklyWorkoutPlan} 
          activityLogs={activityLogs}
          onLogActivity={handleAddActivity}
          onRemoveActivity={handleRemoveActivity}
        />;
      case 'meals':
        return <MealGenie 
          userProfile={userProfile} 
          weeklyPlan={weeklyMealPlan} 
          onPlanGenerated={setWeeklyMealPlan} 
          mealLogs={mealLogs}
          onLogMeal={handleAddMealLog}
          onRemoveMeal={handleRemoveMealLog}
        />;
      case 'chat':
        return <GenieChat 
          userProfile={userProfile}
          messages={chatMessages}
          setMessages={setChatMessages}
          activityLogs={activityLogs}
          mealLogs={mealLogs}
        />;
      case 'profile':
        return <Profile userProfile={userProfile} onReset={handleResetData} />;
      default:
        return (
          <Dashboard 
            userProfile={userProfile}
            activityLogs={activityLogs}
            mealLogs={mealLogs}
            weightLogs={weightLogs}
            waterIntake={waterIntake}
            onUpdateWater={setWaterIntake}
            onViewChange={setCurrentView}
            onAddActivity={handleAddActivity}
            onAddWeight={handleAddWeight}
          />
        );
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workout', label: 'Workout Genie', icon: Dumbbell },
    { id: 'meals', label: 'Meal Genie', icon: Utensils },
    { id: 'chat', label: 'Genie Chat', icon: MessageSquareText },
  ];

  if (loading) {
    return <div className="h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 text-slate-500">Loading...</div>;
  }

  // Render Onboarding if no profile exists
  if (!userProfile) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  // Render Authentication if profile exists but not authenticated
  if (!isAuthenticated) {
    return <Auth userProfile={userProfile} onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900 font-sans transition-colors duration-200">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-indigo-900 dark:bg-slate-950 text-white shadow-xl z-20 transition-colors duration-200">
        <div className="flex items-center gap-3 p-6 border-b border-indigo-800 dark:border-slate-800 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setCurrentView('dashboard')}>
          <div className="bg-gradient-to-tr from-indigo-400 to-purple-500 p-2 rounded-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight">FitGenie</span>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6">
          <ul className="space-y-2 px-4">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => setCurrentView(item.id as NavView)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group active:scale-95 ${
                    currentView === item.id
                      ? 'bg-indigo-700 dark:bg-indigo-600 text-white shadow-md shadow-indigo-900/20'
                      : 'text-indigo-200 dark:text-slate-400 hover:bg-indigo-800 dark:hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <item.icon className={`w-5 h-5 transition-colors ${currentView === item.id ? 'text-white' : 'text-indigo-300 dark:text-slate-400 group-hover:text-white'}`} />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-indigo-800 dark:border-slate-800 space-y-2">
            <button 
              onClick={() => setCurrentView('profile')}
              className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-indigo-200 dark:text-slate-400 hover:bg-indigo-800 dark:hover:bg-slate-800 hover:text-white transition-colors ${currentView === 'profile' ? 'bg-indigo-800 dark:bg-slate-800 text-white' : ''}`}
            >
              <User className="w-4 h-4" /> Profile
            </button>
            <div className="flex gap-2">
               <button 
                 onClick={toggleTheme}
                 className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm bg-indigo-950 dark:bg-slate-800 text-indigo-200 dark:text-slate-300 hover:text-white transition-colors"
               >
                 {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
               </button>
               <button 
                 onClick={handleLogout}
                 className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm bg-indigo-950 dark:bg-slate-800 text-indigo-200 dark:text-slate-300 hover:text-red-300 transition-colors"
               >
                 <LogOut className="w-4 h-4" />
               </button>
            </div>
        </div>
      </aside>

      {/* Mobile Header & Overlay */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        <header className="md:hidden flex items-center justify-between p-4 bg-indigo-900 dark:bg-slate-950 text-white shadow-md z-30 transition-colors duration-200">
          <div className="flex items-center gap-2" onClick={() => setCurrentView('dashboard')}>
             <div className="bg-gradient-to-tr from-indigo-400 to-purple-500 p-1.5 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
             </div>
            <span className="text-xl font-bold">FitGenie</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2">
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </header>

        {isMobileMenuOpen && (
          <div className="absolute inset-0 bg-indigo-900/95 dark:bg-slate-950/95 z-40 md:hidden flex flex-col p-6 animate-fade-in backdrop-blur-sm">
             <div className="flex justify-end mb-8">
               <button onClick={() => setIsMobileMenuOpen(false)} className="text-white p-2">
                 <X className="w-8 h-8" />
               </button>
             </div>
             <nav className="flex-1">
              <ul className="space-y-4">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        setCurrentView(item.id as NavView);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-4 px-4 py-4 rounded-xl text-lg transition-colors ${
                        currentView === item.id
                          ? 'bg-indigo-700 dark:bg-indigo-600 text-white font-semibold'
                          : 'text-indigo-200 dark:text-slate-400 hover:bg-indigo-800 dark:hover:bg-slate-800'
                      }`}
                    >
                      <item.icon className="w-6 h-6" />
                      {item.label}
                    </button>
                  </li>
                ))}
                <li>
                    <button
                      onClick={() => {
                        setCurrentView('profile');
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-4 px-4 py-4 rounded-xl text-lg text-indigo-200 dark:text-slate-400 hover:bg-indigo-800 dark:hover:bg-slate-800 transition-colors"
                    >
                      <User className="w-6 h-6" />
                      Profile
                    </button>
                </li>
              </ul>
            </nav>
            <div className="flex gap-4 mt-8">
               <button onClick={toggleTheme} className="flex-1 py-3 bg-indigo-800 dark:bg-slate-800 rounded-xl text-white flex justify-center">
                  {theme === 'light' ? <Moon /> : <Sun />}
               </button>
               <button onClick={handleLogout} className="flex-1 py-3 bg-indigo-800 dark:bg-slate-800 rounded-xl text-white flex justify-center">
                  <LogOut />
               </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900 relative transition-colors duration-200">
          <div className="max-w-7xl mx-auto w-full h-full">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;