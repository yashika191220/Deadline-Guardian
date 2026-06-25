import { useState, useEffect } from 'react';
import SplashView from './components/SplashView';
import AuthView from './components/AuthView';
import OnboardingView from './components/OnboardingView';
import Navbar from './components/Navbar';
import DashboardView from './components/DashboardView';
import AddTaskView from './components/AddTaskView';
import AnalysisView from './components/AnalysisView';
import ResultsView from './components/ResultsView';
import RescuePlanView from './components/RescuePlanView';
import FocusView from './components/FocusView';
import AnalyticsView from './components/AnalyticsView';
import ChatView from './components/ChatView';
import { User, Task, AnalyticsSummary, RescueMilestone } from './types';
import { Shield, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  
  // App navigation state
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  
  // Data state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>({
    completionRate: 0,
    missedDeadlinesCount: 0,
    completedCount: 0,
    totalCount: 0,
    averageDailyFocusMinutes: 0,
    productivityScore: 0,
    weeklyActivity: [],
    monthlyActivity: [],
    productiveTimeData: []
  });

  // Selected tasks for prediction/rescue plan flow
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeFocusMilestone, setActiveFocusMilestone] = useState<RescueMilestone | null>(null);

  // Emergency Mode states
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);

  // Load initial tasks & analytics from server
  const loadData = async () => {
    try {
      const tasksRes = await fetch('/api/tasks');
      const tasksData = await tasksRes.json();
      setTasks(tasksData);

      const analyticsRes = await fetch('/api/analytics');
      const analyticsData = await analyticsRes.json();
      setAnalytics(analyticsData);
    } catch (e) {
      console.error('Error loading data from Express full-stack API, running fallback state', e);
    }
  };

  useEffect(() => {
    if (user && user.onboarded) {
      loadData();
    }
  }, [user]);

  // Auth helper
  const handleAuthSuccess = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    if (authenticatedUser.onboarded) {
      setCurrentPage('dashboard');
    } else {
      setCurrentPage('onboarding');
    }
  };

  // Onboarding complete
  const handleOnboardingComplete = (updatedUser: User) => {
    setUser(updatedUser);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setShowSplash(true);
    setCurrentPage('dashboard');
  };

  // Task creation handler
  const handleTaskCreated = async (taskInput: any) => {
    setCurrentPage('analysis-loader');
    
    try {
      // 1. Post to create standard task outline
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskInput)
      });
      const newTask = await res.json();
      
      // Update tasks array locally
      setTasks(prev => [...prev, newTask]);

      // 2. Trigger active analyze API on backend (Gemini will compute risk and rescue breakdown)
      const analyzeRes = await fetch(`/api/tasks/${newTask.id}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail: user?.email })
      });
      const analyzedTask = await analyzeRes.json();
      
      // Update with the rich data
      setSelectedTask(analyzedTask);
      setTasks(prev => prev.map(t => t.id === analyzedTask.id ? analyzedTask : t));
    } catch (e) {
      console.error('Error during automatic task diagnostics, creating simulated fallback metrics', e);
    }
  };

  // Diagnosis completed transition
  const handleDiagnosisComplete = () => {
    setCurrentPage('results');
  };

  // Commit and accept Rescue Plan
  const handleAcceptRescuePlan = () => {
    if (selectedTask) {
      setCurrentPage('rescue-plan');
    }
  };

  // Toggle completed state on server
  const handleToggleComplete = async (id: string, completed: boolean) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed })
      });
      const updated = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? updated : t));
      
      // Reload analytics totals
      const analyticsRes = await fetch('/api/analytics');
      const analyticsData = await analyticsRes.json();
      setAnalytics(analyticsData);
    } catch (e) {
      console.error(e);
    }
  };

  // Delete task completely on server
  const handleDeleteTask = async (id: string) => {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      setTasks(prev => prev.filter(t => t.id !== id));

      const analyticsRes = await fetch('/api/analytics');
      const analyticsData = await analyticsRes.json();
      setAnalytics(analyticsData);
    } catch (e) {
      console.error(e);
    }
  };

  // Diagnostic analyzer manual launch
  const handleAnalyzeTaskDirectly = async (id: string) => {
    setCurrentPage('analysis-loader');
    try {
      const analyzeRes = await fetch(`/api/tasks/${id}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail: user?.email })
      });
      const analyzedTask = await analyzeRes.json();
      
      setSelectedTask(analyzedTask);
      setTasks(prev => prev.map(t => t.id === analyzedTask.id ? analyzedTask : t));
    } catch (e) {
      console.error(e);
    }
  };

  // Milestone check toggles
  const handleToggleMilestone = (milestoneId: string, completed: boolean) => {
    if (!selectedTask) return;

    const updatedPlan = (selectedTask.rescuePlan || []).map(m => 
      m.id === milestoneId ? { ...m, completed } : m
    );

    const taskProgress = Math.round(
      (updatedPlan.filter(m => m.completed).length / updatedPlan.length) * 100
    );

    // Update on server
    handleToggleComplete(selectedTask.id, selectedTask.completed); // keep completion in sync
    
    fetch(`/api/tasks/${selectedTask.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        rescuePlan: updatedPlan,
        progress: taskProgress
      })
    })
    .then(res => res.json())
    .then(updatedTask => {
      setSelectedTask(updatedTask);
      setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
    });
  };

  // Start Focus session
  const handleLaunchFocus = (milestone: RescueMilestone) => {
    setActiveFocusMilestone(milestone);
    setCurrentPage('focus');
  };

  // Complete milestone from Focus mode
  const handleCompleteMilestone = (milestoneId: string) => {
    handleToggleMilestone(milestoneId, true);
    setCurrentPage('rescue-plan');
  };

  // Select a task to display its timeline
  const handleSelectTask = (task: Task) => {
    setSelectedTask(task);
    if (task.rescuePlan && task.rescuePlan.length > 0) {
      setCurrentPage('rescue-plan');
    } else {
      setCurrentPage('results');
    }
  };

  // Toggles urgent Emergency mode
  const handleToggleEmergency = () => {
    setIsEmergencyActive(!isEmergencyActive);
  };

  // Render view router helper
  const renderCurrentView = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <DashboardView
            tasks={tasks}
            user={user!}
            analytics={analytics}
            onSelectTask={handleSelectTask}
            onAddTaskClick={() => setCurrentPage('add-task')}
            onToggleComplete={handleToggleComplete}
            onAnalyzeTask={handleAnalyzeTaskDirectly}
            isEmergencyActive={isEmergencyActive}
            onToggleEmergency={handleToggleEmergency}
            onDeleteTask={handleDeleteTask}
          />
        );
      case 'add-task':
        return (
          <AddTaskView
            onTaskCreated={handleTaskCreated}
            isSubmitting={false}
          />
        );
      case 'analysis-loader':
        return <AnalysisView onLoadingComplete={handleDiagnosisComplete} />;
      case 'results':
        return (
          selectedTask && (
            <ResultsView
              task={selectedTask}
              onAcceptPlan={handleAcceptRescuePlan}
              onModifyPlan={() => setCurrentPage('chat')}
            />
          )
        );
      case 'rescue-plan':
        return (
          selectedTask && (
            <RescuePlanView
              task={selectedTask}
              onBackToDashboard={() => setCurrentPage('dashboard')}
              onLaunchFocus={handleLaunchFocus}
              onToggleMilestone={handleToggleMilestone}
            />
          )
        );
      case 'focus':
        return (
          selectedTask && activeFocusMilestone && (
            <FocusView
              task={selectedTask}
              milestone={activeFocusMilestone}
              onExitFocus={() => setCurrentPage('rescue-plan')}
              onCompleteMilestone={handleCompleteMilestone}
            />
          )
        );
      case 'analytics':
        return <AnalyticsView analytics={analytics} tasks={tasks} />;
      case 'chat':
        return (
          <ChatView
            user={user!}
            tasks={tasks}
            onSelectTask={handleSelectTask}
            onRefreshTasks={loadData}
          />
        );
      default:
        return <div>Diagnostic Router state exception.</div>;
    }
  };

  // APP INITIAL SPLASH & AUTH TRIGGERS
  if (showSplash) {
    return <SplashView onGetStarted={() => setShowSplash(false)} />;
  }

  if (user === null) {
    return <AuthView onAuthSuccess={handleAuthSuccess} />;
  }

  if (currentPage === 'onboarding') {
    return <OnboardingView user={user} onOnboardingComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar
        user={user}
        onLogout={handleLogout}
        currentPage={currentPage}
        onChangePage={setCurrentPage}
        isEmergencyActive={isEmergencyActive}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderCurrentView()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
