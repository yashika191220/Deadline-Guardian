import React, { useState } from 'react';
import { Calendar, Shield, Clock, AlertTriangle, ArrowRight, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { User, OnboardingPreferences } from '../types';

interface OnboardingViewProps {
  user: User;
  onOnboardingComplete: (updatedUser: User) => void;
}

export default function OnboardingView({ user, onOnboardingComplete }: OnboardingViewProps) {
  const [role, setRole] = useState<'Student' | 'Professional' | 'Freelancer' | 'Entrepreneur' | ''>('');
  const [productiveTime, setProductiveTime] = useState<'Morning' | 'Afternoon' | 'Evening' | 'Night' | ''>('');
  const [underestimateTasks, setUnderestimateTasks] = useState<'Yes' | 'No' | 'Sometimes' | ''>('');
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!role || !productiveTime || !underestimateTasks) {
      alert('Please fill out all the assessment options so our AI can personalize your parameters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/user/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          preferences: {
            role,
            productiveTime,
            underestimateTasks,
            calendarConnected
          }
        })
      });

      if (!res.ok) throw new Error('Onboarding update failed');
      const data = await res.json();
      onOnboardingComplete(data.user);
    } catch (e) {
      console.error(e);
      // fallback progress on exception
      onOnboardingComplete({
        ...user,
        onboarded: true,
        preferences: { role, productiveTime, underestimateTasks, calendarConnected }
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="onboarding-view" className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative">
      <div className="absolute top-10 left-10 w-72 h-72 bg-emerald-100/30 rounded-full mix-blend-multiply filter blur-3xl opacity-30 pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-green-100/30 rounded-full mix-blend-multiply filter blur-3xl opacity-30 pointer-events-none" />

      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl w-full bg-white rounded-3xl p-8 border border-slate-100 shadow-xl relative z-10 space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-emerald-50 text-emerald-800 rounded-2xl flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Configure Your Guardian Model</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Our predictive analysis engine adapts its deadline models to your specific behavioral traits and work style.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Question 1 */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block pl-1">Primary Role</label>
            <div className="grid grid-cols-2 gap-2">
              {(['Student', 'Professional', 'Freelancer', 'Entrepreneur'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-3.5 px-3 text-center text-sm font-semibold rounded-2xl border transition-all cursor-pointer ${
                    role === r
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800 shadow-sm'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Question 2 */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block pl-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-700" /> Peak Productive Time
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Morning', 'Afternoon', 'Evening', 'Night'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setProductiveTime(t)}
                  className={`py-3.5 px-3 text-center text-sm font-semibold rounded-2xl border transition-all cursor-pointer ${
                    productiveTime === t
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800 shadow-sm'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Question 3 */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block pl-1 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Underestimate Task Efforts?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Yes', 'No', 'Sometimes'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnderestimateTasks(u)}
                  className={`py-3.5 px-2 text-center text-sm font-semibold rounded-2xl border transition-all cursor-pointer ${
                    underestimateTasks === u
                      ? 'border-emerald-600 bg-emerald-50/50 text-emerald-800 shadow-sm'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          {/* Question 4: Connect Calendar */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 tracking-wide uppercase block pl-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-green-500" /> Calendar Integration
            </label>
            <button
              type="button"
              onClick={() => setCalendarConnected(!calendarConnected)}
              className={`w-full py-3.5 px-4 rounded-2xl border transition-all flex items-center justify-between text-left cursor-pointer ${
                calendarConnected
                  ? 'border-green-500 bg-green-50/30 text-green-700'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="text-sm font-semibold">Google Calendar API</span>
              </div>
              <div className="flex items-center gap-1.5">
                {calendarConnected ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-600 fill-green-100" />
                    <span className="text-xs font-bold">Connected</span>
                  </>
                ) : (
                  <span className="text-xs font-bold text-emerald-700 hover:underline">Connect API</span>
                )}
              </div>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs text-slate-400 font-medium">
            * You can adjust these learning model thresholds anytime in the settings.
          </p>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || !role || !productiveTime || !underestimateTasks}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-900 text-white font-semibold rounded-2xl shadow-md hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-40 cursor-pointer text-sm"
          >
            {isSubmitting ? 'Optimizing model...' : 'Compile & Launch'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
