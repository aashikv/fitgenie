import React from 'react';
import { UserProfile } from '../types';
import { User, Activity, ChefHat, Ruler, Scale, Heart, AlertOctagon, Trash2 } from 'lucide-react';

interface ProfileProps {
  userProfile: UserProfile;
  onReset?: () => void;
}

const Profile: React.FC<ProfileProps> = ({ userProfile, onReset }) => {
  const StatCard: React.FC<{ label: string; value: string; icon: any }> = ({ label, value, icon: Icon }) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex items-center gap-4">
      <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-xl">
        <Icon className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
      </div>
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-lg font-bold text-slate-800 dark:text-white">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 space-y-8 animate-fade-in max-w-4xl mx-auto">
       <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <User className="w-8 h-8 text-indigo-600" /> My Profile
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Manage your personal fitness data.</p>
          </div>
          {onReset && (
            <button 
                onClick={onReset}
                className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors text-sm font-semibold"
            >
                <Trash2 className="w-4 h-4" /> Reset App Data
            </button>
          )}
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StatCard label="Age" value={`${userProfile.age} Years`} icon={Activity} />
          <StatCard label="Height" value={`${userProfile.height} cm`} icon={Ruler} />
          <StatCard label="Current Weight" value={`${userProfile.currentWeight} kg`} icon={Scale} />
          <StatCard label="Target Weight" value={`${userProfile.targetWeight} kg`} icon={TargetIcon} />
          <StatCard label="Gender" value={userProfile.gender} icon={User} />
          <StatCard label="Activity Level" value={userProfile.activityLevel} icon={Activity} />
       </div>

       <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
             <ChefHat className="w-5 h-5 text-orange-500" /> Diet Preferences
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Dietary Type</p>
                <p className="text-slate-800 dark:text-slate-200 font-semibold mb-3">{userProfile.dietaryType}</p>

                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Cuisine Preference</p>
                <p className="text-slate-800 dark:text-slate-200 font-semibold">{userProfile.cuisinePreference}</p>
             </div>
             <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Allergies</p>
                {userProfile.allergies.length > 0 ? (
                   <div className="flex flex-wrap gap-2 mb-3">
                      {userProfile.allergies.map(a => (
                         <span key={a} className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 px-2 py-1 rounded text-sm font-medium flex items-center gap-1">
                            <AlertOctagon className="w-3 h-3" /> {a}
                         </span>
                      ))}
                   </div>
                ) : (
                   <p className="text-slate-800 dark:text-slate-200 font-semibold mb-3">None</p>
                )}
                
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Health Conditions</p>
                {userProfile.healthConditions.length > 0 && !userProfile.healthConditions.includes('None') ? (
                   <div className="flex flex-wrap gap-2">
                      {userProfile.healthConditions.map(a => (
                         <span key={a} className="bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-300 px-2 py-1 rounded text-sm font-medium flex items-center gap-1">
                            <Activity className="w-3 h-3" /> {a}
                         </span>
                      ))}
                   </div>
                ) : (
                   <p className="text-slate-800 dark:text-slate-200 font-semibold">None</p>
                )}
             </div>
          </div>
       </div>

       <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-800 flex items-start gap-4">
          <Heart className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0 mt-1" />
          <div>
             <h3 className="text-lg font-bold text-indigo-900 dark:text-indigo-200">Main Goal</h3>
             <p className="text-indigo-700 dark:text-indigo-300 mt-1">{userProfile.goal}</p>
          </div>
       </div>
    </div>
  );
};

const TargetIcon: React.FC<{className?: string}> = ({className}) => (
   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
   </svg>
);

export default Profile;