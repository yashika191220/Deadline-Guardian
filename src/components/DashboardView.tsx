import { useState, useMemo } from 'react';
import { 
  Sparkles, ShieldAlert, Calendar, CheckCircle, Clock, AlertTriangle, 
  ArrowRight, Plus, HelpCircle, Activity, ChevronRight, Zap, RefreshCw
} from 'lucide-react';
import { Task, User, AnalyticsSummary } from '../types';
import { motion } from 'motion/react';

interface DashboardViewProps {
  tasks: Task[];
  user: User;
  analytics: AnalyticsSummary;
  onSelectTask: (task: Task) => void;
  onAddTaskClick: () => void;
  onToggleComplete: (id: string, completed: boolean) => void;
  onAnalyzeTask: (id: string) => void;
  isEmergencyActive: boolean;
  onToggleEmergency: () => void;
  onDeleteTask: (id: string) => void;
}

export default function DashboardView({
  tasks,
  user,
  analytics,
  onSelectTask,
  onAddTaskClick,
  onToggleComplete,
  onAnalyzeTask,
  isEmergencyActive,
  onToggleEmergency,
  onDeleteTask
}: DashboardViewProps) {
  const [filterCategory, setFilterCategory] = useState('All');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }, []);

  const categories = useMemo(() => {
    const list = new Set(tasks.map(t => t.category));
    return ['All', ...Array.from(list)];
  }, [tasks]);

  // Compute stats
  const activeTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  const highRiskTasks = useMemo(() => {
    return activeTasks.filter(t => (t.riskScore || 0) >= 60).sort((a, b) => (b.riskScore || 0) - (a.riskScore || 0));
  }, [activeTasks]);

  const generalTasks = useMemo(() => {
    let list = activeTasks;
    if (isEmergencyActive) {
      // In emergency mode, hide low priority tasks and show only high or critical due within 48h
      list = activeTasks.filter(t => t.priority === 'Critical' || t.priority === 'High' || (t.riskScore || 0) >= 60);
    }
    if (filterCategory !== 'All') {
      list = list.filter(t => t.category === filterCategory);
    }
    return list.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }, [activeTasks, isEmergencyActive, filterCategory]);

  const deadlineHealth = useMemo(() => {
    if (activeTasks.length === 0) return 100;
    const avgRisk = activeTasks.reduce((sum, t) => sum + (t.riskScore || 50), 0) / activeTasks.length;
    return Math.max(0, Math.round(100 - avgRisk));
  }, [activeTasks]);

  const healthColor = useMemo(() => {
    if (deadlineHealth >= 80) return 'text-green-600 border-green-200 bg-green-50/50';
    if (deadlineHealth >= 50) return 'text-amber-500 border-amber-200 bg-amber-50/50';
    return 'text-red-500 border-red-200 bg-red-50/50';
  }, [deadlineHealth]);

  const aiSuggestionText = useMemo(() => {
    if (isEmergencyActive) {
      return "🚨 EMERGENCY MODE ENGAGED. Focus purely on completing the server audit logs and стратегия outlines. We've temporarily deferred low-priority tasks to keep your schedule free.";
    }
    if (highRiskTasks.length > 0) {
      const topRisk = highRiskTasks[0];
      return `⚠️ Guardian Prediction alert: "${topRisk.title}" has a ${topRisk.riskScore}% risk of being missed. I recommend allocating 2 hours tonight during your peak productive zone to draft the skeleton outline.`;
    }
    return "✨ Workspace is stable. Your current schedules line up perfectly with your peak focus morning windows. Maintain steady focus cycles to preserve high scores.";
  }, [isEmergencyActive, highRiskTasks]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  return (
    <div id="dashboard-view" className="space-y-8 animate-fade-in pb-16">
      {/* Header Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-emerald-700 tracking-wider uppercase">Productivity Command</span>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">Hello, {user.name} 👋</h2>
          <p className="text-sm text-slate-500">{formattedDate} • Model configured for {user.preferences?.role || 'Professional'}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onToggleEmergency}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 border transition-all cursor-pointer ${
              isEmergencyActive
                ? 'bg-red-600 text-white border-red-700 shadow-md shadow-red-500/10'
                : 'bg-white text-red-600 border-red-100 hover:bg-red-50'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            {isEmergencyActive ? 'Disable Emergency' : 'Trigger Emergency (24h)'}
          </button>

          <button
            onClick={onAddTaskClick}
            className="px-4 py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 hover:bg-slate-800 shadow-md shadow-slate-950/10 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Task
          </button>
        </div>
      </div>

      {/* Grid: Health Gauge & AI Suggestion */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Deadline Health Score Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[220px]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50/20 rounded-full mix-blend-multiply filter blur-2xl pointer-events-none" />
          
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-xs font-bold text-slate-700 tracking-wide uppercase">Workspace Health</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Aggregate safety index</p>
            </div>
            <button onClick={handleRefresh} className="p-1.5 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition-all">
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="my-4 flex items-center gap-5">
            <div className="relative w-20 h-20 flex items-center justify-center">
              {/* Simple beautiful SVG circular gauge */}
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="40" cy="40" r="34" className="stroke-slate-100 fill-none" strokeWidth="6" />
                <circle 
                  cx="40" 
                  cy="40" 
                  r="34" 
                  className={`fill-none transition-all duration-700`}
                  strokeDasharray={`${2 * Math.PI * 34}`}
                  strokeDashoffset={`${2 * Math.PI * 34 * (1 - deadlineHealth / 100)}`}
                  strokeWidth="6"
                  strokeLinecap="round"
                  stroke={deadlineHealth >= 80 ? '#22C55E' : deadlineHealth >= 50 ? '#F59E0B' : '#EF4444'}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-black text-slate-900">{deadlineHealth}%</span>
              </div>
            </div>

            <div>
              <span className={`inline-block px-2.5 py-1 text-[10px] font-bold rounded-lg border ${healthColor}`}>
                {deadlineHealth >= 80 ? 'SAFE ZONE' : deadlineHealth >= 50 ? 'WARNING STATE' : 'CRITICAL THREAT'}
              </span>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-medium">
                {deadlineHealth >= 80 
                  ? 'All core submission lines are currently well safeguarded.' 
                  : 'Workloads overlap; AI recommends clearing low-priority hours.'}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-50 pt-3 flex justify-between text-[11px] font-semibold text-slate-500">
            <span>Completed: {analytics.completedCount}</span>
            <span>Unfinished: {activeTasks.length}</span>
          </div>
        </div>

        {/* AI Guardian Suggestion Card */}
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-850 text-white rounded-3xl p-6 shadow-md relative overflow-hidden flex flex-col justify-between min-h-[220px]">
          {/* Accent decoration */}
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full mix-blend-overlay filter blur-3xl" />
          
          <div className="flex justify-between items-center z-10">
            <span className="text-[10px] font-extrabold tracking-widest bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full uppercase flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" /> AI Forecaster Recommendation
            </span>
            <span className="text-[10px] text-emerald-300 font-semibold">Active Model: Flash-3.5</span>
          </div>

          <div className="my-4 z-10">
            <p className="text-sm sm:text-base font-medium leading-relaxed">
              "{aiSuggestionText}"
            </p>
          </div>

          <div className="flex justify-between items-center z-10">
            <p className="text-xs text-slate-300 font-medium">
              Based on your: <span className="underline font-bold text-emerald-300">{user.preferences?.productiveTime || 'Morning'} productive</span> schedules.
            </p>
            <button 
              onClick={() => onSelectTask(tasks[0])}
              className="px-4 py-2 bg-white text-slate-900 font-bold text-xs rounded-xl hover:bg-slate-50 active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1 shadow-md shadow-slate-950/10"
            >
              Examine Closest <ChevronRight className="w-3.5 h-3.5 text-slate-900" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid: High-Risk Highlights / Today's Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: Tasks List (Lg Span 8) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900">Task Timeline Checklist</h3>
              {isEmergencyActive && (
                <span className="px-2 py-0.5 bg-red-50 text-red-600 text-[9px] font-black rounded-md border border-red-100">
                  CRITICAL FILTER
                </span>
              )}
            </div>

            {/* Simple Category Badges */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-[200px] sm:max-w-none">
              {categories.slice(0, 4).map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    filterCategory === cat
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {generalTasks.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
              <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-600">All caught up! No active tasks matching.</p>
              <button onClick={onAddTaskClick} className="text-xs text-emerald-700 font-bold hover:underline">
                Add a new task to track
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {generalTasks.map(task => {
                const hoursLeft = Math.max(1, (new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60));
                const isCritical = task.priority === 'Critical' || (task.riskScore || 0) >= 70;
                
                return (
                  <motion.div
                    key={task.id}
                    layoutId={`task-card-${task.id}`}
                    className={`bg-white rounded-2xl p-5 border shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      isCritical ? 'border-red-100 hover:border-red-200 bg-red-50/5' : 'border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    {/* Left: Checkbox and Info */}
                    <div className="flex items-start gap-3.5 flex-1">
                      <button
                        onClick={() => onToggleComplete(task.id, !task.completed)}
                        className={`mt-1 w-5.5 h-5.5 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer ${
                          task.completed
                            ? 'bg-green-600 border-green-600 text-white'
                            : 'border-slate-300 hover:border-emerald-500'
                        }`}
                      >
                        {task.completed && <CheckCircle className="w-4 h-4 fill-green-600" />}
                      </button>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-slate-900 text-sm hover:text-emerald-700 cursor-pointer" onClick={() => onSelectTask(task)}>
                            {task.title}
                          </h4>
                          <span className="px-2 py-0.5 bg-slate-100 text-[10px] font-bold text-slate-500 rounded-md">
                            {task.category}
                          </span>
                          {task.priority === 'Critical' && (
                            <span className="px-2 py-0.5 bg-red-100 text-[9px] font-extrabold text-red-600 rounded-md">
                              CRITICAL
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1 max-w-xl">{task.description}</p>
                        
                        {/* Task parameters indicator */}
                        <div className="flex items-center gap-4 text-[11px] text-slate-400 font-medium pt-1.5">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Est: {task.estimatedDuration}h
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            Due: {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className="text-slate-500 font-semibold">
                            Progress: {task.progress}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: AI Prediction Stats & Actions */}
                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 border-slate-50 pt-3 md:pt-0 gap-3">
                      
                      {/* Risk Indicator badge */}
                      <div className="text-right">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                          (task.riskScore || 0) >= 70
                            ? 'bg-red-50 text-red-600 border border-red-100'
                            : (task.riskScore || 0) >= 40
                            ? 'bg-amber-50 text-amber-600 border border-amber-100'
                            : 'bg-green-50 text-green-600 border border-green-100'
                        }`}>
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Risk Score: {task.riskScore !== undefined ? `${task.riskScore}%` : 'Pending'}
                        </span>
                      </div>

                      {/* Main action triggers */}
                      <div className="flex items-center gap-2">
                        {task.riskScore !== undefined && task.riskScore > 0 ? (
                          <button
                            onClick={() => onSelectTask(task)}
                            className="px-3.5 py-1.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                          >
                            Rescue Plan <ArrowRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <button
                            onClick={() => onAnalyzeTask(task.id)}
                            className="px-3.5 py-1.5 bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                          >
                            <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Diagnose Risk
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="px-2 py-1 text-slate-300 hover:text-red-500 text-xs"
                          title="Delete Task"
                        >
                          ✕
                        </button>
                      </div>

                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column: Highlights and Charts (Lg Span 4) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Quick Analytics / Productivity SVG Chart */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-600" /> Weekly Focus Activity
              </h3>
              <p className="text-[10px] text-slate-400">Total deep focus hours this week</p>
            </div>

            {/* Beautiful Custom Responsive SVG line/area chart */}
            <div className="h-36 relative">
              <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#059669" stopOpacity="0.25"/>
                    <stop offset="100%" stopColor="#059669" stopOpacity="0"/>
                  </linearGradient>
                </defs>
                {/* Horizontal reference lines */}
                <line x1="0" y1="10" x2="100" y2="10" stroke="#F1F5F9" strokeWidth="0.5" />
                <line x1="0" y1="20" x2="100" y2="20" stroke="#F1F5F9" strokeWidth="0.5" />
                <line x1="0" y1="30" x2="100" y2="30" stroke="#F1F5F9" strokeWidth="0.5" />

                {/* Draw gradient area */}
                <path 
                  d="M 0 40 L 0 32 L 16 12 L 32 30 L 48 8 L 64 16 L 80 38 L 100 39 L 100 40 Z" 
                  fill="url(#chartGradient)" 
                />

                {/* Draw active stroke line */}
                <path 
                  d="M 0 32 L 16 12 L 32 30 L 48 8 L 64 16 L 80 38 L 100 39" 
                  fill="none" 
                  stroke="#059669" 
                  strokeWidth="1.5" 
                  strokeLinecap="round"
                />

                {/* Key data points dots */}
                <circle cx="16" cy="12" r="1.2" fill="#059669" stroke="#FFFFFF" strokeWidth="0.5" />
                <circle cx="48" cy="8" r="1.2" fill="#22C55E" stroke="#FFFFFF" strokeWidth="0.5" />
                <circle cx="64" cy="16" r="1.2" fill="#059669" stroke="#FFFFFF" strokeWidth="0.5" />
              </svg>

              <div className="absolute top-1 right-2 bg-slate-900/90 text-white rounded px-1.5 py-0.5 text-[9px] font-black tracking-wide">
                PEAK FOCUS: THUR
              </div>
            </div>

            <div className="flex justify-between text-[10px] text-slate-400 font-bold px-1">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
          </div>

          {/* High-Risk Warning Sidebar Highlight list */}
          {highRiskTasks.length > 0 && (
            <div className="bg-red-50/40 rounded-3xl p-5 border border-red-100/60 space-y-3">
              <h4 className="text-xs font-bold text-red-700 tracking-wider uppercase flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-600" /> High-Risk Warnings ({highRiskTasks.length})
              </h4>
              <p className="text-[11px] text-red-600/80 leading-relaxed font-medium">
                The AI predicts a high chance of failure if action is postponed.
              </p>

              <div className="space-y-2.5">
                {highRiskTasks.map(t => (
                  <div 
                    key={t.id} 
                    onClick={() => onSelectTask(t)}
                    className="p-3 bg-white hover:bg-red-50/10 rounded-xl border border-red-100 shadow-sm cursor-pointer transition-all flex items-center justify-between"
                  >
                    <div className="space-y-0.5">
                      <span className="font-bold text-slate-900 text-xs line-clamp-1">{t.title}</span>
                      <span className="text-[10px] text-slate-400">Estimate: {t.estimatedDuration} Focus Hours</span>
                    </div>
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded-lg">
                      {t.riskScore}% Risk
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Logs (Recent Activity) */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-800 tracking-wider uppercase">Recent Activity Logs</h4>
            
            <div className="space-y-3.5">
              {[
                { time: '10m ago', text: 'Task analyzed: Strategy Proposal Risk recalculated', type: 'risk' },
                { time: '1h ago', text: 'Completed milestone: wireframes on Pricing', type: 'complete' },
                { time: '3h ago', text: 'Connected external Google Calendar feeds', type: 'calendar' }
              ].map((act, idx) => (
                <div key={act.time} className="flex gap-2.5 items-start text-xs text-slate-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800 line-clamp-1">{act.text}</p>
                    <span className="text-[10px] text-slate-400">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
