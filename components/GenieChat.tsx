import React, { useState, useEffect, useRef } from 'react';
import { createChatSession } from '../services/geminiService';
import { ChatMessage, UserProfile, ActivityLog, MealLog } from '../types';
import { Send, Bot, User, Loader2, Sparkles, MessageSquareText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface GenieChatProps {
  userProfile?: UserProfile;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  activityLogs: ActivityLog[];
  mealLogs: MealLog[];
}

const GenieChat: React.FC<GenieChatProps> = ({ userProfile, messages, setMessages, activityLogs, mealLogs }) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatSessionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Construct rich context about today's activities and logs
    const today = new Date().toDateString();
    
    const todaysMeals = mealLogs
        .filter(l => new Date(l.date).toDateString() === today)
        .map(l => `${l.mealName} (${l.calories}kcal)`)
        .join(', ');
        
    const todaysWorkouts = activityLogs
        .filter(l => new Date(l.date).toDateString() === today)
        .map(l => `${l.activityName} (${l.durationMinutes}m)`)
        .join(', ');

    const userName = userProfile?.name || 'User';
    
    // Detailed System Context
    const context = `
      User Details: Age ${userProfile?.age}, Weight ${userProfile?.currentWeight}kg, Height ${userProfile?.height}cm, 
      Goal "${userProfile?.goal}", Activity Level "${userProfile?.activityLevel}", 
      Cuisine Preference "${userProfile?.cuisinePreference}", Diet "${userProfile?.dietaryType}".
      
      TODAY'S LOGS:
      Meals Eaten: ${todaysMeals || "None yet"}.
      Workouts Done: ${todaysWorkouts || "None yet"}.
    `;

    // Initialize/Re-initialize chat session with updated context and existing history
    chatSessionRef.current = createChatSession(userName, context, messages);
    
  }, [userProfile, activityLogs, mealLogs]); // Re-create session if logs change to keep context fresh

  useEffect(() => {
    // Auto-scroll to bottom
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !chatSessionRef.current) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const result = await chatSessionRef.current.sendMessage({ message: userMsg.text });
      const responseText = result.text;

      if (responseText) {
        const botMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: responseText,
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, botMsg]);
      } else {
        throw new Error("Empty response");
      }
    } catch (error) {
      console.error("Chat Error", error);
       const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "I'm having trouble connecting to my knowledge base right now. Please check if your API Key is valid.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] md:h-[calc(100vh-4rem)] max-w-5xl mx-auto p-4 md:p-6 animate-fade-in">
       <div className="flex items-center gap-3 mb-6">
          <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-xl">
            <MessageSquareText className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Genie Coach</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Your context-aware AI fitness consultant</p>
          </div>
       </div>

      <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 dark:bg-slate-900/50">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-purple-600 text-white'
              }`}>
                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              
              <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-600 rounded-tl-none'
              }`}>
                <div className={`prose dark:prose-invert prose-sm max-w-none ${msg.role === 'user' ? 'text-white prose-p:text-white prose-headings:text-white prose-strong:text-white' : ''}`}>
                   <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
                <span className={`text-[10px] mt-2 block opacity-60 ${msg.role === 'user' ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            </div>
          ))}
          
          {isTyping && (
             <div className="flex gap-4">
               <div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center shrink-0">
                 <Bot className="w-5 h-5" />
               </div>
               <div className="bg-white dark:bg-slate-700 border border-slate-100 dark:border-slate-600 rounded-2xl rounded-tl-none p-4 shadow-sm flex items-center gap-2">
                 <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                 <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                 <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700">
          <form onSubmit={handleSend} className="relative flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about protein, rest days, or form tips..."
              className="flex-1 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all pr-12"
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isTyping}
              className="absolute right-2 p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:hover:bg-purple-600 transition-colors"
            >
              {isTyping ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </form>
          <div className="text-center mt-2">
             <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
               <Sparkles className="w-3 h-3" /> FitGenie is aware of your daily logs.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenieChat;
