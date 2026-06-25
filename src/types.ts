export interface User {
  email: string;
  name: string;
  onboarded: boolean;
  preferences?: OnboardingPreferences;
}

export interface OnboardingPreferences {
  role: 'Student' | 'Professional' | 'Freelancer' | 'Entrepreneur' | '';
  productiveTime: 'Morning' | 'Afternoon' | 'Evening' | 'Night' | '';
  underestimateTasks: 'Yes' | 'No' | 'Sometimes' | '';
  calendarConnected: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string; // ISO String or YYYY-MM-DDTHH:mm
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  estimatedDuration: number; // in hours
  category: string;
  letAiEstimate: boolean;
  completed: boolean;
  progress: number; // 0 to 100
  riskScore?: number; // 0 to 100
  successProbability?: number; // 0 to 100
  reasons?: string[];
  recommendations?: string[];
  rescuePlan?: RescueMilestone[];
  attachmentName?: string;
  createdAt: string;
  completedAt?: string;
}

export interface RescueMilestone {
  id: string;
  phase: string; // e.g. "Today", "Tomorrow", "Next Day", "Final Day"
  title: string; // e.g. "Research & Outline"
  description: string;
  durationHours: number;
  completed: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface AnalyticsSummary {
  completionRate: number; // percentage
  missedDeadlinesCount: number;
  completedCount: number;
  totalCount: number;
  averageDailyFocusMinutes: number;
  productivityScore: number; // 0 to 100
  weeklyActivity: { day: string; completed: number; focusHours: number }[];
  monthlyActivity: { name: string; completed: number }[];
  productiveTimeData: { name: string; value: number }[];
}
