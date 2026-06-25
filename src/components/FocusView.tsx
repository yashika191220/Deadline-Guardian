import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, Play, Pause, RotateCcw, CheckCircle, Flame, 
  HelpCircle, VolumeX, Volume2, ShieldCheck, HelpCircle as HelpIcon, Sparkles
} from 'lucide-react';
import { Task, RescueMilestone } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface FocusViewProps {
  task: Task;
  milestone: RescueMilestone;
  onExitFocus: () => void;
  onCompleteMilestone: (milestoneId: string) => void;
}

const MOTIVATIONAL_TIPS = [
  "Stay focused! Clean, single-tasking beats cluttered multi-tasking every single time.",
  "Your peak productive morning hours are active. Let's make this milestone count!",
  "Take a deep breath. Focus solely on the current visual element in front of you.",
  "The predictive risk score drops by 12% for every 25 minutes of steady focus you deliver.",
  "You've got this! Guardian AI is safeguarding your schedule boundaries in the background."
];

export default function FocusView({ 
  task, 
  milestone, 
  onExitFocus, 
  onCompleteMilestone 
}: FocusViewProps) {
  // Convert hours to seconds for countdown (we can use 25 minutes pomodoro format for demo purposes, representing the milestone segment)
  const defaultFocusSeconds = 25 * 60; // 25 minutes
  const [secondsLeft, setSecondsLeft] = useState(defaultFocusSeconds);
  const [isActive, setIsActive] = useState(false);
  const [tipIdx, setTipIdx] = useState(0);
  const [helpResponse, setHelpResponse] = useState('');
  const [isRequestingHelp, setIsRequestingHelp] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      setIsActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft]);

  // Rotates motivational tips every 45 seconds
  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipIdx(prev => (prev + 1) % MOTIVATIONAL_TIPS.length);
    }, 15000);
    return () => clearInterval(tipInterval);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = ((defaultFocusSeconds - secondsLeft) / defaultFocusSeconds) * 100;

  const handlePauseToggle = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setSecondsLeft(defaultFocusSeconds);
  };

  const handleTriggerHelp = async () => {
    setIsRequestingHelp(true);
    setHelpResponse('');
    try {
      // Prompt server to generate an emergency short focus advice
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ sender: 'user', text: `I need help and micro-guidance right now on completing my focus task: "${milestone.title}" for project: "${task.title}". Provide 2 short, bullet-point focus tips.` }]
        })
      });
      const data = await res.json();
      setHelpResponse(data.text);
    } catch (e) {
      setHelpResponse("🔥 **Micro-milestone breakdown:** \n1. Turn off your notifications completely.\n2. Work for exactly 10 minutes on writing just the introductory lines.");
    } finally {
      setIsRequestingHelp(false);
    }
  };

  return (
    <div id="focus-view" className="min-h-[80vh] flex flex-col items-center justify-center max-w-2xl mx-auto space-y-8 animate-fade-in pb-16">
      
      {/* Back link header */}
      <div className="w-full flex justify-between items-center px-4">
        <button
          onClick={onExitFocus}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Exit Focus State
        </button>
        <span className="text-[10px] bg-slate-900 text-white font-extrabold px-3 py-1 rounded-full flex items-center gap-1">
          <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> DEEP COGNITIVE ZONE
        </span>
      </div>

      {/* Main Focus Box Panel */}
      <div className="w-full bg-slate-900 text-white rounded-3xl p-8 border border-slate-800 shadow-2xl relative overflow-hidden flex flex-col items-center text-center space-y-8">
        
        {/* Glow ambient circle background */}
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-emerald-600/10 rounded-full filter blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-green-500/10 rounded-full filter blur-3xl pointer-events-none" />

        {/* Header Metadata */}
        <div className="space-y-1.5 z-10">
          <span className="text-[10px] font-extrabold text-emerald-400 tracking-wider uppercase block">
            {task.title}
          </span>
          <h3 className="text-xl font-bold text-white">{milestone.title}</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">{milestone.description}</p>
        </div>

        {/* Big Circular Countdown Indicator */}
        <div className="relative w-56 h-56 flex items-center justify-center z-10">
          {/* Circular progress track */}
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="112" cy="112" r="94" className="stroke-slate-800 fill-none" strokeWidth="6" />
            <circle 
              cx="112" 
              cy="112" 
              r="94" 
              className="fill-none stroke-emerald-500 transition-all duration-1000" 
              strokeWidth="6"
              strokeDasharray={`${2 * Math.PI * 94}`}
              strokeDashoffset={`${2 * Math.PI * 94 * (1 - progressPercentage / 100)}`}
              strokeLinecap="round"
            />
          </svg>
          
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl sm:text-5xl font-black tracking-tight font-mono">{formatTime(secondsLeft)}</span>
            <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mt-1">
              {isActive ? 'Ticking...' : 'Paused'}
            </span>
          </div>
        </div>

        {/* Timers triggers controls */}
        <div className="flex items-center gap-4 z-10">
          <button
            onClick={handleReset}
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-2xl transition-all cursor-pointer"
            title="Reset Countdown"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={handlePauseToggle}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isActive 
                ? 'bg-amber-500 hover:bg-amber-600 text-slate-900 shadow-lg shadow-amber-500/10' 
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/15'
            }`}
          >
            {isActive ? <Pause className="w-6 h-6 fill-slate-900 text-slate-900" /> : <Play className="w-6 h-6 fill-white text-white ml-1" />}
          </button>

          <button
            onClick={() => onCompleteMilestone(milestone.id)}
            className="p-3 bg-green-600/20 hover:bg-green-600 text-green-400 hover:text-white rounded-2xl transition-all cursor-pointer"
            title="Mark Milestone Complete"
          >
            <CheckCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Tip display */}
        <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 w-full text-center max-w-md z-10 min-h-[64px] flex items-center justify-center">
          <p className="text-xs text-emerald-300 font-medium italic leading-relaxed">
            "{MOTIVATIONAL_TIPS[tipIdx]}"
          </p>
        </div>

      </div>

      {/* Emergency Assistance Gemini panel */}
      <div className="w-full bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HelpIcon className="w-4 h-4 text-amber-500" />
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Focus Obstacles? Emergency Advice</h4>
          </div>

          <button
            onClick={handleTriggerHelp}
            disabled={isRequestingHelp}
            className="px-3.5 py-1.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
            {isRequestingHelp ? 'Drafting tip...' : 'Acquire AI Focus Tip'}
          </button>
        </div>

        {helpResponse && (
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs text-slate-700 leading-relaxed font-medium">
            {helpResponse}
          </div>
        )}
      </div>

    </div>
  );
}
