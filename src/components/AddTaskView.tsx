import React, { useState, useRef } from 'react';
import { 
  Sparkles, Calendar, Clock, AlertTriangle, ArrowRight, UploadCloud, 
  Check, FileText, CheckSquare, Settings
} from 'lucide-react';
import { motion } from 'motion/react';

interface AddTaskViewProps {
  onTaskCreated: (taskData: any) => void;
  isSubmitting: boolean;
}

export default function AddTaskView({ onTaskCreated, isSubmitting }: AddTaskViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState(() => {
    // default to 3 days from now
    const d = new Date();
    d.setDate(d.getDate() + 3);
    d.setMinutes(0);
    return d.toISOString().slice(0, 16);
  });
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [estimatedDuration, setEstimatedDuration] = useState(4);
  const [category, setCategory] = useState('Work');
  const [letAiEstimate, setLetAiEstimate] = useState(false);
  
  // File upload state
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      alert('Task title is required');
      return;
    }

    onTaskCreated({
      title,
      description,
      deadline,
      priority,
      estimatedDuration: letAiEstimate ? 0 : Number(estimatedDuration),
      category,
      letAiEstimate,
      attachmentName: uploadedFile ? uploadedFile.name : undefined
    });
  };

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div id="add-task-view" className="max-w-2xl mx-auto space-y-8 animate-fade-in pb-16">
      <div>
        <span className="text-xs font-semibold text-emerald-700 tracking-wider uppercase">Workspace Command</span>
        <h2 className="text-2xl font-bold text-slate-900 mt-1">Diagnose a New Task</h2>
        <p className="text-sm text-slate-500">Inject parameters to let the predictive model evaluate deadlines.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6">
        
        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Task Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-semibold"
            placeholder="e.g. Design Landing Page Mockups"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Task Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            placeholder="Detail out the scope or attachment contents..."
          />
        </div>

        {/* Grid: Deadline, Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-700" /> Deadline DateTime
            </label>
            <input
              type="datetime-local"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-semibold"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Category Category</label>
            <input
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-semibold"
              placeholder="e.g. Work, Study, Side Project"
            />
          </div>
        </div>

        {/* Grid: Priority & Estimated Duration */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          
          {/* Priority */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block">Task Priority</label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['Low', 'Medium', 'High', 'Critical'] as const).map(prio => (
                <button
                  key={prio}
                  type="button"
                  onClick={() => setPriority(prio)}
                  className={`py-2.5 px-1.5 text-center text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                    priority === prio
                      ? prio === 'Critical'
                        ? 'border-red-600 bg-red-50 text-red-700'
                        : prio === 'High'
                        ? 'border-amber-500 bg-amber-50 text-amber-700'
                        : prio === 'Medium'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-green-600 bg-green-50 text-green-700'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  {prio}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-700" /> Work Needed (Hours)
              </label>
              
              <label className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={letAiEstimate}
                  onChange={(e) => setLetAiEstimate(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5"
                />
                Let AI Estimate
              </label>
            </div>

            <input
              type="number"
              min={1}
              max={120}
              disabled={letAiEstimate}
              value={letAiEstimate ? '' : estimatedDuration}
              onChange={(e) => setEstimatedDuration(Number(e.target.value))}
              placeholder={letAiEstimate ? '💡 AI will generate duration' : 'e.g. 6'}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-semibold disabled:opacity-50"
            />
          </div>

        </div>

        {/* File Drag and Drop upload (Usability Pattern Requirement) */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Context Reference File (Optional)</label>
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={triggerFileSelect}
            className={`border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
              dragActive 
                ? 'border-emerald-500 bg-emerald-50/20' 
                : uploadedFile 
                ? 'border-green-400 bg-green-50/10' 
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
            />

            {uploadedFile ? (
              <>
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600 shadow-inner">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">{uploadedFile.name}</p>
                  <p className="text-[10px] text-slate-400 font-medium">{(uploadedFile.size / 1024).toFixed(1)} KB • Attached context</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700 shadow-inner">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Drag & drop files, or browse local</p>
                  <p className="text-[10px] text-slate-400 font-medium">Supports prompt notes, outlines, briefing sheets</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="pt-4 border-t border-slate-50 flex justify-end gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-slate-900 text-white font-bold rounded-2xl shadow-md hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer text-sm"
          >
            <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400" />
            {isSubmitting ? 'Analyzing Task Parameters...' : 'Generate Rescue Plan'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </form>
    </div>
  );
}
