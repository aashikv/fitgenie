import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Lock, AlertCircle, ArrowRight } from 'lucide-react';

interface AuthProps {
  userProfile: UserProfile;
  onAuthenticated: () => void;
}

const Auth: React.FC<AuthProps> = ({ userProfile, onAuthenticated }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === userProfile.pin) {
      onAuthenticated();
    } else {
      setError(true);
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4 transition-colors duration-200">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl w-full max-w-md border border-slate-100 dark:border-slate-700 animate-fade-in-up">
        <div className="text-center mb-8">
           <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
             <Lock className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
           </div>
           <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome Back, {userProfile.name}</h2>
           <p className="text-slate-500 dark:text-slate-400 mt-2">Enter your 4-digit PIN to access FitGenie</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input 
              autoFocus
              type="password"
              value={pin}
              onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 4)); setError(false); }}
              placeholder="0000"
              className="w-full text-center text-4xl tracking-[1em] font-bold py-4 bg-transparent border-b-2 border-slate-200 dark:border-slate-600 focus:border-indigo-500 outline-none transition-all dark:text-white"
            />
          </div>

          {error && (
            <div className="flex items-center justify-center gap-2 text-red-500 text-sm animate-pulse">
               <AlertCircle className="w-4 h-4" /> Incorrect PIN. Please try again.
            </div>
          )}

          <button 
            type="submit" 
            disabled={pin.length !== 4}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Unlock <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
