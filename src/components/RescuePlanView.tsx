import React, { useState } from 'react';
import { 
  Sparkles, CheckCircle, Clock, Calendar, ChevronRight, Zap, Play, 
  HelpCircle, ArrowLeft, ArrowRight, ShieldCheck, ListTodo
} from 'lucide-react';
import { Task, RescueMilestone } from '../types';
import { motion } from 'motion/react';

interface RescuePlanViewProps {
  task: Task;
  onBackToDashboard: () => void;
  onLaunchFocus: (milestone: RescueMilestone) => void;
  onToggleMilestone: (milestoneId: string, completed: boolean) => void;
}

export default function RescuePlanView({ 
  task, 
  onBackToDashboard, 
  onLaunchFocus,
  onToggleMilestone 
}: RescuePlanViewProps) {
  const milestones = task.rescuePlan || [];

  return (
    <div id="rescue-plan-view" className="max-w-3xl mx-auto space-y-8 animate-fade-in pb-16">
      
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToDashboard}
          className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <span className="text-xs font-bold text-slate-400">
          Task: <span className="text-slate-900 font-black">{task.title}</span>
        </span>
      </div>

      {/* Header and summary info */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-[10px] font-extrabold rounded-md">
              ACTIVE RESCUE SCHEDULE
            </span>
            <span className="px-2.5 py-0.5 bg-green-50 text-green-600 text-[10px] font-extrabold rounded-md">
              COMMITTED
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Personalized Rescue Roadmap</h2>
          <p className="text-xs text-slate-500 max-w-md">
            Your task has been segmented into digestible micro-focused modules to absorb workload overhead efficiently.
          </p>
        </div>

        <div className="bg-slate-50 rounded-2xl p-4 text-center border border-slate-100 min-w-[150px]">
          <span className="text-2xl font-black text-slate-900">
            {milestones.filter(m => m.completed).length}/{milestones.length}
          </span>
          <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">Stages Finished</p>
        </div>
      </div>

      {/* Timeline List cards */}
      <div className="space-y-6 relative pl-6 before:absolute before:inset-y-2 before:left-[14px] before:w-0.5 before:bg-slate-100">
        
        {milestones.map((m, idx) => {
          const isNextActive = idx === 0 || milestones[idx - 1]?.completed;
          const isPlayable = !m.completed && isNextActive;

          return (
            <div key={m.id} className="relative group">
              {/* Timeline dot marker */}
              <div className={`absolute -left-[24px] top-4 w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center transition-all ${
                m.completed
                  ? 'bg-green-600 border-green-600'
                  : isPlayable
                  ? 'bg-emerald-600 border-emerald-600 animate-pulse'
                  : 'bg-white border-slate-200'
              }`}>
                {m.completed && <CheckCircle className="w-3.5 h-3.5 text-white fill-green-600" />}
              </div>

              {/* Milestone Box Card */}
              <div className={`bg-white rounded-2xl p-5 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                m.completed 
                  ? 'border-slate-100 opacity-75' 
                  : isPlayable
                  ? 'border-emerald-200 shadow-md ring-2 ring-emerald-500/5'
                  : 'border-slate-100 opacity-60'
              }`}>
                
                {/* Left information */}
                <div className="space-y-1.5 flex-1 pl-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider">
                      {m.phase}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {m.durationHours} Hours Dedicated
                    </span>
                  </div>

                  <h4 className={`font-extrabold text-sm ${m.completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                    {m.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-xl">
                    {m.description}
                  </p>
                </div>

                {/* Checkbox and Action buttons */}
                <div className="flex items-center gap-3 justify-end border-t sm:border-t-0 pt-3 sm:pt-0">
                  <button
                    onClick={() => onToggleMilestone(m.id, !m.completed)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      m.completed
                        ? 'border-green-200 bg-green-50 text-green-700'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    {m.completed ? 'Mark Unfinished' : 'Mark Complete'}
                  </button>

                  {isPlayable && (
                    <button
                      onClick={() => onLaunchFocus(m)}
                      className="px-4 py-1.5 bg-slate-900 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 hover:bg-slate-800 shadow-sm cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" /> Start Focus
                    </button>
                  )}
                </div>

              </div>
            </div>
          );
        })}

      </div>

      {/* Emergency Guidance footer help widget */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex items-start gap-3">
        <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center shrink-0">
          <HelpCircle className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <h5 className="text-xs font-bold text-slate-800">Need dynamic reschedule help?</h5>
          <p className="text-xs text-slate-500 leading-normal">
            If you skipped work or fall behind today, open the <strong>Guardian AI Assistant</strong> and ask, <em>"I missed today's schedule, help me reschedule."</em> The predictive engine will rebuild your timeline automatically!
          </p>
        </div>
      </div>

    </div>
  );
}
