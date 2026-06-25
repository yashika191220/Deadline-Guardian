import React from 'react';
import { Shield, Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface SplashViewProps {
  onGetStarted: () => void;
}

export default function SplashView({ onGetStarted }: SplashViewProps) {
  return (
    <div id="splash-view" className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background ambient blur elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-100/40 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-100/30 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse delay-75" />

      <div className="max-w-md w-full text-center z-10 space-y-8">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col items-center"
        >
          {/* Main Logo icon */}
          <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center shadow-lg shadow-slate-950/10 relative group">
            <Shield className="w-10 h-10 text-emerald-400" />
            <motion.div 
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-600 rounded-full flex items-center justify-center shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </motion.div>
          </div>
        </motion.div>

        <div className="space-y-3">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-4xl font-extrabold tracking-tight text-slate-900"
          >
            Deadline <span className="text-emerald-700 font-black">Guardian</span> AI
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-lg text-slate-600 font-medium tracking-wide"
          >
            Predict. Prevent. Perform.
          </motion.p>
        </div>

        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed"
        >
          The predictive companion that assesses workload density, detects delays before they happen, and builds emergency rescue plans in real time.
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="pt-4"
        >
          <button
            id="start-onboarding-btn"
            onClick={onGetStarted}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-slate-900 text-white font-semibold rounded-2xl shadow-lg hover:bg-slate-800 hover:shadow-slate-950/10 active:scale-[0.98] transition-all cursor-pointer group"
          >
            Enter Workspace
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-xs text-slate-400 flex items-center justify-center gap-2 font-medium"
        >
          <span>🔐 Offline Persistence Enabled</span>
          <span>•</span>
          <span>🌿 Live Gemini Forecasting</span>
        </motion.div>
      </div>
    </div>
  );
}
