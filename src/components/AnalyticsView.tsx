import React, { useMemo } from 'react';
import { 
  TrendingUp, Calendar, CheckSquare, Clock, Zap, ShieldCheck, 
  HelpCircle, ChevronRight, BarChart3, AlertCircle 
} from 'lucide-react';
import { AnalyticsSummary, Task } from '../types';
import { motion } from 'motion/react';

interface AnalyticsViewProps {
  analytics: AnalyticsSummary;
  tasks: Task[];
}

export default function AnalyticsView({ analytics, tasks }: AnalyticsViewProps) {
  // Compute some auxiliary totals
  const totalCompleted = tasks.filter(t => t.completed).length;
  const totalOpen = tasks.filter(t => !t.completed).length;
  const criticalCount = tasks.filter(t => !t.completed && (t.riskScore || 0) >= 70).length;

  return (
    <div id="analytics-view" className="space-y-8 animate-fade-in pb-16">
      
      {/* Header */}
      <div>
        <span className="text-xs font-semibold text-emerald-700 tracking-wider uppercase">Performance Analytics</span>
        <h2 className="text-2xl font-bold text-slate-900 mt-1">Productivity Insights Dashboard</h2>
        <p className="text-sm text-slate-500">Historical performance index, deadline risk aggregates, and peak cognitive energy scopes.</p>
      </div>

      {/* Stats row Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Stat 1 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-1.5">
          <span className="text-[10px] text-slate-400 font-bold uppercase block pl-0.5">Completion Rate</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{analytics.completionRate}%</span>
            <span className="text-[10px] text-green-600 font-bold">▲ 4%</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">On-time delivery index</p>
        </div>

        {/* Stat 2 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-1.5">
          <span className="text-[10px] text-slate-400 font-bold uppercase block pl-0.5">Missed Deadlines</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{analytics.missedDeadlinesCount}</span>
            <span className="text-[10px] text-slate-400 font-medium">Safe baseline</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">Past 30 calendar days</p>
        </div>

        {/* Stat 3 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-1.5">
          <span className="text-[10px] text-slate-400 font-bold uppercase block pl-0.5">Average Focus</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-emerald-700">{(analytics.averageDailyFocusMinutes / 60).toFixed(1)}h</span>
            <span className="text-[10px] text-emerald-700 font-bold">▲ 12m</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">Daily focus segment hours</p>
        </div>

        {/* Stat 4 */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-1.5">
          <span className="text-[10px] text-slate-400 font-bold uppercase block pl-0.5">Guardian Score</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{analytics.productivityScore}/100</span>
            <span className="text-[10px] text-green-600 font-bold">Excellent</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">Predictive safety level</p>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Weekly Productivity SVG Chart */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <BarChart3 className="w-4.5 h-4.5 text-emerald-700" /> Focus Allocation vs Completed Tasks
            </h3>
            <p className="text-[10px] text-slate-400">Comparing focus hours spent and task deliverables resolved by day</p>
          </div>

          <div className="h-44 relative flex items-end justify-between pt-6 px-2">
            {/* Background grids */}
            <div className="absolute inset-0 border-b border-slate-100 flex flex-col justify-between pointer-events-none pb-6">
              <div className="w-full border-t border-slate-50/50" />
              <div className="w-full border-t border-slate-100" />
              <div className="w-full border-t border-slate-50/50" />
            </div>

            {/* Custom SVG bars representation */}
            {analytics.weeklyActivity.map((dayData) => {
              const focusHeight = Math.min(100, (dayData.focusHours / 8) * 100);
              const completedHeight = Math.min(100, (dayData.completed / 4) * 100);
              
              return (
                <div key={dayData.day} className="flex flex-col items-center gap-2 flex-1 z-10">
                  <div className="flex gap-1.5 items-end h-28">
                    {/* Focus Hours Bar */}
                    <div 
                      style={{ height: `${Math.max(12, focusHeight)}%` }}
                      className="w-4 bg-slate-900 hover:bg-slate-800 rounded-t-md transition-all shadow-sm relative group cursor-pointer"
                    >
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white rounded text-[8px] font-bold px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-20 whitespace-nowrap">
                        {dayData.focusHours}h Focus
                      </div>
                    </div>

                    {/* Completed Bar */}
                    <div 
                      style={{ height: `${Math.max(8, completedHeight)}%` }}
                      className="w-4 bg-green-500 hover:bg-green-600 rounded-t-md transition-all shadow-sm relative group cursor-pointer"
                    >
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white rounded text-[8px] font-bold px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-20 whitespace-nowrap">
                        {dayData.completed} Completed
                      </div>
                    </div>
                  </div>

                  <span className="text-[10px] text-slate-400 font-bold">{dayData.day}</span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-6 pt-3 border-t border-slate-50 text-[10px] text-slate-500 font-bold">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1.5 bg-slate-900 rounded" /> Focus Hours Spent
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1.5 bg-green-500 rounded" /> Completed Milestones
            </span>
          </div>
        </div>

        {/* Cognitive productivity energy times distribution */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-4.5 h-4.5 text-emerald-700" /> Productivity Efficiency distribution
            </h3>
            <p className="text-[10px] text-slate-400">Cognitive output thresholds grouped by time-block profiles</p>
          </div>

          <div className="space-y-4">
            {analytics.productiveTimeData.map((slot) => (
              <div key={slot.name} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-slate-700">
                  <span>{slot.name}</span>
                  <span className="text-emerald-700">{slot.value}% output yield</span>
                </div>
                
                <div className="w-full h-3 bg-slate-50 border border-slate-100 rounded-full overflow-hidden">
                  <div 
                    style={{ width: `${slot.value}%` }}
                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full transition-all duration-700"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-emerald-50/20 rounded-2xl p-4 border border-emerald-100/30 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
            <p className="text-[11px] text-emerald-800/80 leading-normal font-medium">
              We have adapted your AI analysis score weighting. Since your highest productivity falls in the <strong>Morning</strong> category, your rescue plans automatically suggest placing heaviest wireframe blocks inside morning focus targets.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
