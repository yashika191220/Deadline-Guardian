import { 
  Sparkles, AlertTriangle, ShieldCheck, HelpCircle, ArrowRight, Clock, 
  CheckCircle, ChevronRight, Activity, Calendar, Zap, MessageSquare 
} from 'lucide-react';
import { Task } from '../types';
import { motion } from 'motion/react';

interface ResultsViewProps {
  task: Task;
  onAcceptPlan: () => void;
  onModifyPlan: () => void;
}

export default function ResultsView({ task, onAcceptPlan, onModifyPlan }: ResultsViewProps) {
  const riskScore = task.riskScore || 50;
  const successProb = task.successProbability || 50;

  const riskStatus = riskScore >= 75 
    ? { label: 'CRITICAL RISK', color: 'text-red-600 bg-red-50 border-red-100', text: 'You are predicted to miss this deadline if schedules remain unchanged.' }
    : riskScore >= 50 
    ? { label: 'HIGH RISK', color: 'text-orange-500 bg-orange-50 border-orange-100', text: 'Slight delay probability. Tight focus recommended.' }
    : riskScore >= 30 
    ? { label: 'MODERATE RISK', color: 'text-amber-500 bg-amber-50 border-amber-100', text: 'Safe profile, but guard against end-of-day workload swells.' }
    : { label: 'SAFE ZONE', color: 'text-green-600 bg-green-50 border-green-100', text: 'On track to submit ahead of schedule.' };

  return (
    <div id="results-view" className="max-w-3xl mx-auto space-y-8 animate-fade-in pb-16">
      
      {/* Header */}
      <div>
        <span className="text-xs font-semibold text-emerald-700 tracking-wider uppercase">Predictive Diagnostic Results</span>
        <h2 className="text-2xl font-bold text-slate-900 mt-1">Guardian Intelligence Analysis</h2>
        <p className="text-sm text-slate-500">Diagnostic models generated from Gemini-3.5-Flash parameters.</p>
      </div>

      {/* Grid: Task and Main Risk Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Task summary */}
        <div className="md:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
          <div>
            <span className="px-2.5 py-1 bg-slate-50 text-[10px] font-extrabold text-slate-500 rounded-lg">
              {task.category}
            </span>
            <h3 className="text-lg font-bold text-slate-900 mt-2">{task.title}</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{task.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-4">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Estimated Focus Hours</span>
              <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <Clock className="w-4 h-4 text-emerald-700" />
                {task.estimatedDuration} Hours
              </div>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Deadline Target</span>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Calendar className="w-4 h-4 text-emerald-700" />
                {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        </div>

        {/* Predictive scoring dials */}
        <div className="md:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Guardian Forecasting</span>
            <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-wide border ${riskStatus.color}`}>
              {riskStatus.label}
            </span>
          </div>

          <div className="flex items-center justify-around gap-2">
            {/* Risk Score */}
            <div className="text-center space-y-1">
              <span className="text-3xl sm:text-4xl font-black text-slate-900">{riskScore}%</span>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Risk Index</p>
            </div>

            {/* Split line */}
            <div className="h-10 w-px bg-slate-100" />

            {/* Success Prob */}
            <div className="text-center space-y-1">
              <span className="text-3xl sm:text-4xl font-black text-emerald-700">{successProb}%</span>
              <p className="text-[10px] font-bold text-emerald-700/70 uppercase">Success Chance</p>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 text-center leading-relaxed font-medium pt-2 border-t border-slate-50">
            {riskStatus.text}
          </p>
        </div>

      </div>

      {/* Predictions and recommendations details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Reasons */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 tracking-wider uppercase flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-500" /> Key Risk Factors Detected
          </h4>

          <div className="space-y-3">
            {task.reasons?.map((reason, idx) => (
              <div key={idx} className="flex gap-2.5 text-xs text-slate-600 font-medium leading-relaxed">
                <span className="w-5 h-5 bg-amber-50 rounded-lg flex items-center justify-center font-black text-amber-600 text-[10px] mt-0.5 shrink-0">
                  {idx + 1}
                </span>
                <span className="flex-1">{reason}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <h4 className="text-xs font-extrabold text-emerald-700 tracking-wider uppercase flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-emerald-600 fill-emerald-50" /> Suggested Mitigation Actions
          </h4>

          <div className="space-y-3">
            {task.recommendations?.map((rec, idx) => (
              <div key={idx} className="flex gap-2.5 text-xs text-slate-600 font-medium leading-relaxed">
                <span className="w-5 h-5 bg-emerald-50 rounded-lg flex items-center justify-center font-black text-emerald-700 text-[10px] mt-0.5 shrink-0">
                  {idx + 1}
                </span>
                <span className="flex-1">{rec}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Suggested pre-generated timeline summary */}
      {task.rescuePlan && task.rescuePlan.length > 0 && (
        <div className="bg-emerald-50/20 rounded-3xl p-6 border border-emerald-100/50 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs font-extrabold text-emerald-800 tracking-wider uppercase flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600 fill-emerald-100" /> Suggested Rescue Milestones
            </h4>
            <span className="text-[10px] text-emerald-700 font-bold">3 Phase Schedule</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {task.rescuePlan.map((m, idx) => (
              <div key={m.id} className="bg-white rounded-2xl p-4 border border-emerald-50 shadow-inner flex flex-col justify-between gap-2">
                <div className="space-y-1">
                  <span className="text-[9px] font-extrabold text-emerald-700 tracking-wide block">
                    {m.phase}
                  </span>
                  <span className="font-extrabold text-slate-900 text-xs block">{m.title}</span>
                  <p className="text-[10px] text-slate-500 leading-normal">{m.description}</p>
                </div>
                <span className="text-[9px] font-bold text-slate-400 block pt-1 border-t border-slate-50">
                  Estimated: {m.durationHours}h focus
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100">
        <button
          onClick={onModifyPlan}
          className="px-5 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
        >
          <MessageSquare className="w-4 h-4" /> Ask AI to Adjust Plan
        </button>

        <button
          onClick={onAcceptPlan}
          className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-slate-950/10"
        >
          Accept Rescue Plan & Initiate <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
