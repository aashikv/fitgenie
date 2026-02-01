import React, { useState } from 'react';
import { UserProfile, DietaryType } from '../types';
import { Sparkles, ArrowRight, UserCircle, Scale, ChefHat, Activity, Lock, HeartPulse } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const ALL_ALLERGIES = ['Dairy', 'Gluten', 'Peanuts', 'Tree Nuts', 'Soy', 'Eggs', 'Shellfish', 'Fish'];
const HEALTH_OPTIONS = ['Diabetes (Type 1)', 'Diabetes (Type 2)', 'Hypertension', 'PCOS/PCOD', 'Thyroid', 'High Cholesterol', 'None'];
const DIET_TYPES = ['Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Vegan', 'Jain'];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    cuisinePreference: 'South Indian',
    dietaryType: 'Vegetarian',
    activityLevel: 'Lightly Active',
    goal: 'Get Fit',
    gender: 'Male',
    allergies: [],
    healthConditions: ['None']
  });

  const calculateTargetWeight = () => {
    if (formData.height) {
      const hM = parseFloat(formData.height) / 100;
      const target = (21.7 * hM * hM).toFixed(1);
      return target;
    }
    return '0';
  };

  const updateField = (field: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleSelection = (field: 'allergies' | 'healthConditions', value: string) => {
    const current = formData[field] || [];
    let updated: string[];
    
    if (field === 'healthConditions' && value === 'None') {
        updated = ['None'];
    } else if (field === 'healthConditions' && current.includes('None')) {
        updated = [value];
    } else {
        if (current.includes(value)) {
           updated = current.filter(item => item !== value);
        } else {
           updated = [...current, value];
        }
    }
    updateField(field, updated);
  };

  // Determine available allergies based on diet
  const getRelevantAllergies = (diet: DietaryType | undefined) => {
     // Default common ones
     const common = ['Gluten', 'Peanuts', 'Tree Nuts', 'Soy'];
     
     switch(diet) {
        case 'Vegan':
           // Vegans don't eat Dairy, Eggs, Fish, Shellfish anyway
           return common;
        case 'Vegetarian':
           // Vegetarians don't eat Fish, Shellfish
           return [...common, 'Dairy', 'Eggs']; // Eggs listed as allergy option if they eat dairy but not eggs (lacto-veg) or for strictness
        case 'Eggetarian':
           // Eats eggs, no meat/fish
           return [...common, 'Dairy', 'Eggs'];
        case 'Jain':
           return [...common, 'Dairy'];
        case 'Non-Vegetarian':
        default:
           return ALL_ALLERGIES;
     }
  };

  const currentAllergyOptions = getRelevantAllergies(formData.dietaryType);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(prev => prev + 1);
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.currentWeight && formData.pin) {
        const finalTarget = calculateTargetWeight();
        const finalProfile = { ...formData, targetWeight: finalTarget } as UserProfile;
        onComplete(finalProfile);
    }
  };

  const PillSelector = ({ options, selected, onSelect }: { options: string[], selected: string | string[], onSelect: (val: string) => void }) => (
     <div className="flex flex-wrap gap-3">
        {options.map(opt => {
           const isSelected = Array.isArray(selected) ? selected.includes(opt) : selected === opt;
           return (
             <button
               key={opt}
               type="button"
               onClick={() => onSelect(opt)}
               className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                 isSelected 
                   ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none' 
                   : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-indigo-300'
               }`}
             >
               {opt}
             </button>
           );
        })}
     </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4 font-sans transition-colors duration-200">
      <div className="bg-white dark:bg-slate-800 max-w-2xl w-full rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row min-h-[600px] animate-fade-in border border-slate-100 dark:border-slate-700">
        
        {/* Left Side - Visual */}
        <div className="bg-indigo-900 md:w-2/5 p-8 flex flex-col justify-between text-white relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
             <div className="absolute top-10 left-10 w-32 h-32 bg-purple-500 rounded-full blur-3xl"></div>
             <div className="absolute bottom-10 right-10 w-40 h-40 bg-indigo-500 rounded-full blur-3xl"></div>
          </div>
          
          <div className="relative z-10">
            <div className="bg-white/10 w-fit p-3 rounded-xl mb-6">
              <Sparkles className="w-8 h-8 text-yellow-300" />
            </div>
            <h1 className="text-3xl font-bold mb-2">FitGenie</h1>
            <p className="text-indigo-200">Your intelligent health companion.</p>
          </div>

          <div className="relative z-10 space-y-4">
             {[1, 2, 3, 4].map((s) => (
                <div key={s} className={`transition-all duration-500 ${step === s ? 'opacity-100 translate-x-0' : 'opacity-40 -translate-x-2'}`}>
                  <p className="text-sm font-semibold uppercase tracking-wider text-indigo-400">Step {s}</p>
                  <p className="font-medium">
                    {s === 1 && 'Identity & Security'}
                    {s === 2 && 'Body Metrics'}
                    {s === 3 && 'Dietary Preferences'}
                    {s === 4 && 'Health Goals'}
                  </p>
                </div>
             ))}
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="md:w-3/5 p-8 md:p-12 flex flex-col justify-center overflow-y-auto max-h-[600px]">
          {step === 1 && (
            <form onSubmit={handleNext} className="space-y-6 animate-fade-in-up">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Who are you?</h2>
              
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Display Name</label>
                <div className="relative">
                   <UserCircle className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                   <input 
                    required
                    type="text" 
                    value={formData.name || ''}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Age</label>
                <input 
                  required
                  type="number" 
                  value={formData.age || ''}
                  onChange={(e) => updateField('age', e.target.value)}
                  placeholder="Years"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Create a 4-digit PIN</label>
                <div className="relative">
                   <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                   <input 
                    required
                    type="password"
                    maxLength={4}
                    pattern="\d{4}" 
                    value={formData.pin || ''}
                    onChange={(e) => updateField('pin', e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="****"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white tracking-widest"
                  />
                </div>
              </div>

              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95 flex items-center justify-center gap-2">
                Next <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {step === 2 && (
             <form onSubmit={handleNext} className="space-y-6 animate-fade-in-up">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Body Stats</h2>
              
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => updateField('gender', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                 </div>
                 <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Height (cm)</label>
                  <input 
                    required
                    type="number" 
                    value={formData.height || ''}
                    onChange={(e) => updateField('height', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
                  />
              </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Current Weight (kg)</label>
                  <div className="relative">
                    <Scale className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                    <input 
                      required
                      type="number" 
                      value={formData.currentWeight || ''}
                      onChange={(e) => updateField('currentWeight', e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
                    />
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Activity Level</label>
                  <select 
                    value={formData.activityLevel}
                    onChange={(e) => updateField('activityLevel', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
                  >
                    <option>Sedentary</option>
                    <option>Lightly Active</option>
                    <option>Active</option>
                    <option>Very Active</option>
                  </select>
              </div>

              <div className="flex gap-3">
                 <button type="button" onClick={() => setStep(1)} className="w-1/3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold py-3 rounded-xl transition-all">Back</button>
                 <button type="submit" className="w-2/3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95 flex items-center justify-center gap-2">
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleNext} className="space-y-6 animate-fade-in-up">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Diet & Health</h2>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-3 flex items-center gap-2">
                   <ChefHat className="w-4 h-4 text-orange-500" /> Dietary Preference
                </label>
                <PillSelector 
                   options={DIET_TYPES} 
                   selected={formData.dietaryType || 'Vegetarian'} 
                   onSelect={(v) => {
                       updateField('dietaryType', v);
                       // Reset allergies when diet changes to prevent stuck incompatible options
                       updateField('allergies', []);
                   }} 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-3">
                   Regional Cuisine
                </label>
                <PillSelector 
                   options={['South Indian', 'North Indian', 'Other Indian', 'Global']}
                   selected={formData.cuisinePreference || 'South Indian'}
                   onSelect={(v) => updateField('cuisinePreference', v)}
                />
              </div>

              <div>
                 <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-3 flex items-center gap-2">
                   <HeartPulse className="w-4 h-4 text-red-500" /> Health Conditions
                 </label>
                 <PillSelector 
                    options={HEALTH_OPTIONS}
                    selected={formData.healthConditions || ['None']}
                    onSelect={(v) => toggleSelection('healthConditions', v)}
                 />
              </div>

              <div>
                 <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-3">
                   Food Allergies
                 </label>
                 <PillSelector 
                    options={currentAllergyOptions}
                    selected={formData.allergies || []}
                    onSelect={(v) => toggleSelection('allergies', v)}
                 />
              </div>

              <div className="flex gap-3">
                 <button type="button" onClick={() => setStep(2)} className="w-1/3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold py-3 rounded-xl transition-all">Back</button>
                 <button type="submit" className="w-2/3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95 flex items-center justify-center gap-2">
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {step === 4 && (
             <form onSubmit={handleFinish} className="space-y-6 animate-fade-in-up">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Your Goal</h2>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                <div className="flex gap-3">
                   <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                   <div>
                      <p className="text-sm font-semibold text-blue-900 dark:text-blue-200">Recommended Target Weight</p>
                      <p className="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">
                        {calculateTargetWeight()} kg
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                        Based on a healthy BMI for your height.
                      </p>
                   </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Main Goal</label>
                <div className="grid grid-cols-1 gap-3">
                   {['Lose Weight', 'Maintain Weight', 'Gain Muscle'].map((g) => (
                      <label key={g} className={`
                        relative flex items-center p-3 rounded-xl border-2 cursor-pointer transition-all
                        ${formData.goal === g 
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
                          : 'border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500'}
                      `}>
                         <input 
                           type="radio" 
                           name="goal" 
                           className="hidden"
                           checked={formData.goal === g}
                           onChange={() => updateField('goal', g)}
                         />
                         <span className={`font-medium ${formData.goal === g ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-400'}`}>
                           {g}
                         </span>
                         {formData.goal === g && <div className="absolute right-4 w-2 h-2 rounded-full bg-indigo-500"></div>}
                      </label>
                   ))}
                </div>
              </div>

              <div className="flex gap-3">
                 <button type="button" onClick={() => setStep(3)} className="w-1/3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-semibold py-3 rounded-xl transition-all">Back</button>
                 <button type="submit" className="w-2/3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-purple-200 dark:shadow-none transition-all active:scale-95 flex items-center justify-center gap-2">
                  Launch FitGenie <Sparkles className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default Onboarding;
