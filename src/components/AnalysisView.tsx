import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AnalysisViewProps {
  onLoadingComplete: () => void;
}

const STEPS = [
  'Analyzing Calendar constraints...',
  'Checking Available focused Time slots...',
  'Estimating Workload distribution overhead...',
  'Calculating Deadline Risk Score index...',
  'Generating Rescue Plan milestone timeline...'
];

export default function AnalysisView({ onLoadingComplete }: AnalysisViewProps) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  useEffect(() => {
    if (currentStepIdx < STEPS.length) {
      const interval = setTimeout(() => {
        setCurrentStepIdx(prev => prev + 1);
      }, 1300);
      return () => clearTimeout(interval);
    } else {
      const finishTimeout = setTimeout(() => {
        onLoadingComplete();
      }, 500);
      return () => clearTimeout(finishTimeout);
    }
  }, [currentStepIdx, onLoadingComplete]);

  return (
    <div id="analysis-view" className="min-h-[70vh] flex flex-col items-center justify-center p-6 space-y-10 animate-fade-in">
      
      {/* Outer ambient pulsing lights */}
      <div className="relative w-28 h-28 flex items-center justify-center">
        <div className="absolute inset-0 bg-emerald-500/10 rounded-full animate-ping pointer-events-none" />
        <div className="absolute inset-2 bg-emerald-600/5 rounded-full animate-pulse pointer-events-none" />
        
        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg border border-slate-100 z-10">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
      </div>

      <div className="max-w-md w-full text-center space-y-5">
        <div className="space-y-1.5">
          <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full uppercase tracking-widest inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" /> Deep Prediction Engine
          </span>
          <h3 className="text-xl font-bold text-slate-900">Assessing Deadline Feasibility</h3>
          <p className="text-xs text-slate-400 font-medium leading-relaxed">
            The neural predictive model is aligning your productivity peaks, calendar slots, and workload ratios.
          </p>
        </div>

        {/* Step Tickers */}
        <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-5 text-left space-y-3.5 max-w-sm mx-auto">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIdx;
            const isActive = idx === currentStepIdx;
            
            return (
              <div 
                key={step} 
                className={`flex items-center gap-3 text-xs transition-all duration-300 ${
                  isCompleted 
                    ? 'text-green-600 font-semibold' 
                    : isActive 
                    ? 'text-emerald-700 font-black' 
                    : 'text-slate-400 font-medium'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-green-600 fill-green-50 shrink-0" />
                ) : isActive ? (
                  <Loader2 className="w-4 h-4 text-emerald-600 animate-spin shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-slate-200 shrink-0" />
                )}
                <span>{step}</span>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
