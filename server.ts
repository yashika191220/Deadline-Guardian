import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'db.json');

app.use(express.json());

// Initialize DB file if it doesn't exist
if (!fs.existsSync(DB_FILE)) {
  const initialData = {
    users: [
      {
        email: 'user@example.com',
        name: 'Alex Johnson',
        onboarded: true,
        preferences: {
          role: 'Professional',
          productiveTime: 'Morning',
          underestimateTasks: 'Sometimes',
          calendarConnected: true
        }
      }
    ],
    tasks: [
      {
        id: '1',
        title: 'Q3 Product Strategy Proposal',
        description: 'Draft the alignment roadmap and resource allocations for the upcoming product lines.',
        deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // 2 days from now
        priority: 'High',
        estimatedDuration: 8,
        category: 'Work',
        letAiEstimate: false,
        completed: false,
        progress: 15,
        riskScore: 68,
        successProbability: 58,
        reasons: [
          'Estimated duration (8h) consumes a high percentage of your remaining working hours before Saturday.',
          'You typically experience productivity dips in the afternoon where this project was originally scheduled.'
        ],
        recommendations: [
          'Block 3 focus hours tomorrow morning during your peak energy window.',
          'Postpone the low-priority alignment sync to clear up bandwidth.'
        ],
        rescuePlan: [
          { id: 'm1', phase: 'Today', title: 'Outline & Competitor Research', description: 'Brainstorm the strategic themes and outline core pillars.', durationHours: 2, completed: true },
          { id: 'm2', phase: 'Tomorrow', title: 'Draft Strategy Details', description: 'Write details for the key roadmap phases and estimate required engineering headcount.', durationHours: 4, completed: false },
          { id: 'm3', phase: 'Final Day', title: 'Polishing & Slides', description: 'Combine draft into a clean presentation deck and perform final proofread.', durationHours: 2, completed: false }
        ],
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        title: 'Redesign Landing Page UI',
        description: 'Complete high-fidelity Figma mockups for the pricing and hero section.',
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16), // 5 days from now
        priority: 'Medium',
        estimatedDuration: 12,
        category: 'Design',
        letAiEstimate: true,
        completed: false,
        progress: 40,
        riskScore: 25,
        successProbability: 88,
        reasons: [
          'You have ample lead time (5 days) before the final submission.',
          'The work chunks fit comfortably into your morning peak focus schedules.'
        ],
        recommendations: [
          'Work in steady 2-hour daily slots to maintain momentum.',
          'Complete peer review early on day 4 to implement tweaks smoothly.'
        ],
        rescuePlan: [
          { id: 'm4', phase: 'Days 1-2', title: 'Wireframes & Typography', description: 'Establish the layout grids, select type scales, and structure elements.', durationHours: 4, completed: true },
          { id: 'm5', phase: 'Days 3-4', title: 'High-Fi Visuals & Color', description: 'Apply real colors, build design library tokens, and finalize vector illustrations.', durationHours: 6, completed: false },
          { id: 'm6', phase: 'Final Day', title: 'Interactive Prototype', description: 'Link the screens with animations and prepare for user testing handoff.', durationHours: 2, completed: false }
        ],
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        title: 'Emergency Server Audit',
        description: 'Investigate the database slow query logs and patch indexes.',
        deadline: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString().slice(0, 16), // 18 hours from now
        priority: 'Critical',
        estimatedDuration: 6,
        category: 'DevOps',
        letAiEstimate: false,
        completed: false,
        progress: 10,
        riskScore: 89,
        successProbability: 25,
        reasons: [
          'The deadline is in less than 24 hours, triggering automatic Emergency Mode.',
          'You only have 3 hours of unallocated time on your schedule before this is due.'
        ],
        recommendations: [
          'Engage emergency rescue planning immediately.',
          'Disable notifications and execute deep focus block immediately.'
        ],
        rescuePlan: [
          { id: 'm7', phase: 'Hour 1-2', title: 'Log Profiling', description: 'Run analysis commands to identify queries that exceed 500ms execution times.', durationHours: 2, completed: false },
          { id: 'm8', phase: 'Hour 3-4', title: 'Index Application', description: 'Draft and run DDL statements to apply indexes on active user scopes.', durationHours: 2, completed: false },
          { id: 'm9', phase: 'Hour 5-6', title: 'Testing & Verification', description: 'Rerun slow tests and verify database CPU loads drop under 30%.', durationHours: 2, completed: false }
        ],
        createdAt: new Date().toISOString()
      }
    ],
    analytics: {
      completionRate: 75,
      missedDeadlinesCount: 2,
      completedCount: 9,
      totalCount: 12,
      averageDailyFocusMinutes: 145,
      productivityScore: 82,
      weeklyActivity: [
        { day: 'Mon', completed: 1, focusHours: 3.5 },
        { day: 'Tue', completed: 2, focusHours: 4.8 },
        { day: 'Wed', completed: 1, focusHours: 2.2 },
        { day: 'Thu', completed: 3, focusHours: 6.0 },
        { day: 'Fri', completed: 2, focusHours: 5.1 },
        { day: 'Sat', completed: 0, focusHours: 1.0 },
        { day: 'Sun', completed: 0, focusHours: 0.5 }
      ],
      monthlyActivity: [
        { name: 'Week 1', completed: 2 },
        { name: 'Week 2', completed: 3 },
        { name: 'Week 3', completed: 2 },
        { name: 'Week 4', completed: 2 }
      ],
      productiveTimeData: [
        { name: 'Morning', value: 45 },
        { name: 'Afternoon', value: 25 },
        { name: 'Evening', value: 20 },
        { name: 'Night', value: 10 }
      ]
    },
    chats: []
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
}

// Read database helper
function getDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (e) {
    console.error('Error reading db.json, returning empty template', e);
    return { users: [], tasks: [], analytics: {}, chats: [] };
  }
}

// Write database helper
function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Error writing to db.json', e);
  }
}

// Lazy init Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      console.log('Gemini AI Client initialized successfully.');
    } else {
      console.warn('GEMINI_API_KEY env variable is missing. Running in simulated fallback mode.');
    }
  }
  return aiClient;
}

// --- API ROUTES ---

// 1. Authentication Simulators
app.post('/api/auth/signup', (req, res) => {
  const { email, name, password } = req.body;
  const db = getDB();
  const existingUser = db.users.find((u: any) => u.email === email);
  if (existingUser) {
    return res.status(400).json({ error: 'User already exists' });
  }

  const newUser = {
    email,
    name: name || email.split('@')[0],
    onboarded: false,
    preferences: {
      role: '',
      productiveTime: '',
      underestimateTasks: '',
      calendarConnected: false
    }
  };

  db.users.push(newUser);
  writeDB(db);
  res.json({ success: true, user: newUser });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = getDB();
  let user = db.users.find((u: any) => u.email === email);
  if (!user) {
    // Auto-create for ease of demo sandbox experience
    user = {
      email,
      name: email.split('@')[0],
      onboarded: false,
      preferences: {
        role: '',
        productiveTime: '',
        underestimateTasks: '',
        calendarConnected: false
      }
    };
    db.users.push(user);
    writeDB(db);
  }
  res.json({ success: true, user });
});

// 2. Onboarding
app.post('/api/user/onboard', (req, res) => {
  const { email, preferences } = req.body;
  const db = getDB();
  const userIndex = db.users.findIndex((u: any) => u.email === email);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  db.users[userIndex].onboarded = true;
  db.users[userIndex].preferences = {
    ...db.users[userIndex].preferences,
    ...preferences
  };

  // Update analytics baseline if preference matches
  if (preferences.productiveTime) {
    const timeIndex = db.analytics.productiveTimeData.findIndex((p: any) => p.name === preferences.productiveTime);
    if (timeIndex !== -1) {
      db.analytics.productiveTimeData[timeIndex].value += 15;
    }
  }

  writeDB(db);
  res.json({ success: true, user: db.users[userIndex] });
});

// 3. Tasks CRUD
app.get('/api/tasks', (req, res) => {
  const db = getDB();
  res.json(db.tasks);
});

app.post('/api/tasks', (req, res) => {
  const taskData = req.body;
  const db = getDB();
  
  const id = Math.random().toString(36).substring(2, 9);
  const newTask = {
    id,
    title: taskData.title,
    description: taskData.description || '',
    deadline: taskData.deadline,
    priority: taskData.priority || 'Medium',
    estimatedDuration: Number(taskData.estimatedDuration) || 2,
    category: taskData.category || 'General',
    letAiEstimate: !!taskData.letAiEstimate,
    completed: false,
    progress: 0,
    createdAt: new Date().toISOString(),
    riskScore: 50, // default initial
    successProbability: 50, // default initial
    reasons: ['Initial diagnostic pending. Trigger deep prediction to run AI assessment.'],
    recommendations: ['Click "Generate Rescue Plan" to let the Deadline Guardian AI parse your workload.'],
    rescuePlan: []
  };

  db.tasks.push(newTask);
  
  // Update analytics counts
  db.analytics.totalCount += 1;
  db.analytics.completionRate = Math.round((db.analytics.completedCount / db.analytics.totalCount) * 100);

  writeDB(db);
  res.json(newTask);
});

app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const updatedFields = req.body;
  const db = getDB();
  
  const taskIndex = db.tasks.findIndex((t: any) => t.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const oldCompleted = db.tasks[taskIndex].completed;
  
  db.tasks[taskIndex] = {
    ...db.tasks[taskIndex],
    ...updatedFields
  };

  // Check completion transitions to update analytics
  if (updatedFields.completed !== undefined && updatedFields.completed !== oldCompleted) {
    if (updatedFields.completed) {
      db.tasks[taskIndex].completedAt = new Date().toISOString();
      db.analytics.completedCount += 1;
      
      // Add visual productivity metric
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const currentDay = days[new Date().getDay()];
      const dayData = db.analytics.weeklyActivity.find((w: any) => w.day === currentDay);
      if (dayData) {
        dayData.completed += 1;
        dayData.focusHours += Number(db.tasks[taskIndex].estimatedDuration) || 1;
      }
    } else {
      delete db.tasks[taskIndex].completedAt;
      db.analytics.completedCount = Math.max(0, db.analytics.completedCount - 1);
    }
    
    db.analytics.completionRate = Math.round((db.analytics.completedCount / db.analytics.totalCount) * 100);
    db.analytics.productivityScore = Math.min(100, Math.round(db.analytics.completionRate * 0.9 + 15));
  }

  writeDB(db);
  res.json(db.tasks[taskIndex]);
});

app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const db = getDB();
  
  const taskIndex = db.tasks.findIndex((t: any) => t.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const wasCompleted = db.tasks[taskIndex].completed;
  db.tasks.splice(taskIndex, 1);

  db.analytics.totalCount = Math.max(0, db.analytics.totalCount - 1);
  if (wasCompleted) {
    db.analytics.completedCount = Math.max(0, db.analytics.completedCount - 1);
  }
  
  db.analytics.completionRate = db.analytics.totalCount > 0 
    ? Math.round((db.analytics.completedCount / db.analytics.totalCount) * 100)
    : 100;

  writeDB(db);
  res.json({ success: true });
});

// 4. Smart AI Predictions and Rescue Planning using Gemini API
app.post('/api/tasks/:id/analyze', async (req, res) => {
  const { id } = req.params;
  const { userEmail } = req.body;
  
  const db = getDB();
  const taskIndex = db.tasks.findIndex((t: any) => t.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const task = db.tasks[taskIndex];
  const user = db.users.find((u: any) => u.email === userEmail) || db.users[0];
  const ai = getGeminiClient();

  const currentTime = new Date().toLocaleString();

  if (!ai) {
    // Standard high-quality simulated prediction if Gemini is not set up yet
    console.log('Gemini API is not active. Using offline high-fidelity simulator.');
    
    // Simulate smart calculation
    const hoursRemaining = Math.max(1, (new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60));
    const demandRatio = task.estimatedDuration / hoursRemaining;
    
    let baseRisk = Math.round(demandRatio * 75);
    if (task.priority === 'Critical') baseRisk += 25;
    if (task.priority === 'High') baseRisk += 15;
    if (user?.preferences?.underestimateTasks === 'Yes') baseRisk += 12;
    
    const riskScore = Math.min(98, Math.max(8, baseRisk));
    const successProbability = 100 - riskScore;

    const reasons = [
      `Deadline is ${Math.round(hoursRemaining)} hours away. Working 1-on-1 would absorb ${Math.round((task.estimatedDuration / hoursRemaining) * 100)}% of total available wall-clock hours.`,
      user?.preferences?.underestimateTasks === 'Yes' 
        ? 'You indicated a regular tendency to underestimate task efforts, which compounds the risk profile.'
        : 'Task priority requires higher cognitive overhead than standard general items.',
      `Target timeline overlaps with your specified off-peak focus times (${user?.preferences?.productiveTime === 'Morning' ? 'Night' : 'Morning'}).`
    ];

    const recommendations = [
      `Execute a prompt 2-hour focus block within the next 4 hours to build initial escape velocity.`,
      `Shift minor administrative tasks to after the deadline to safeguard your calendar focus.`,
      `Set up focus countdown targets for each individual sub-component.`
    ];

    const rescuePlan = [
      { id: 'm_s1', phase: 'Stage 1 (ASAP)', title: 'Structural Skeleton', description: 'Deconstruct requirements and map structural blocks.', durationHours: Math.round(task.estimatedDuration * 0.25 * 10) / 10 || 1, completed: false },
      { id: 'm_s2', phase: 'Stage 2 (Mid-way)', title: 'Heaviest Construction', description: 'Draft the meat of the requirements, code, or content elements.', durationHours: Math.round(task.estimatedDuration * 0.5 * 10) / 10 || 1, completed: false },
      { id: 'm_s3', phase: 'Stage 3 (Final Lap)', title: 'Review & Proofing', description: 'Perform sanity audits and deliver polished version before threshold.', durationHours: Math.round(task.estimatedDuration * 0.25 * 10) / 10 || 1, completed: false }
    ];

    task.riskScore = riskScore;
    task.successProbability = successProbability;
    task.reasons = reasons;
    task.recommendations = recommendations;
    task.rescuePlan = rescuePlan;

    db.tasks[taskIndex] = task;
    writeDB(db);
    return res.json(task);
  }

  try {
    const prompt = `You are the core predictive engine for "Deadline Guardian AI". Your job is to predict whether a user will miss their deadline before it's too late.

Task details:
- Title: "${task.title}"
- Description: "${task.description || 'No description provided.'}"
- Deadline: "${task.deadline}" (Current System Time: ${currentTime})
- Priority: "${task.priority}"
- Estimated work duration required: ${task.estimatedDuration} hours
- Category: "${task.category}"

User Details:
- Role: "${user?.preferences?.role || 'User'}"
- Productive energy window: "${user?.preferences?.productiveTime || 'Varies'}"
- Underestimates tasks: "${user?.preferences?.underestimateTasks || 'Sometimes'}"

Calculate:
1. A real "riskScore" (0 to 100), based on workload density, available lead hours, and priority.
2. A "successProbability" (0 to 100) percentage.
3. 2-3 specific, analytical, text-based "reasons" explaining the risk profile, including mathematical reality (e.g. comparing estimated hours to remaining hours).
4. 2-3 specific, actionable, creative "recommendations" on how to organize time, defer minor tasks, or leverage their peak energy window.
5. A custom rescue plan timeline divided into 3 milestones, mapping out specific action segments starting immediately. Each milestone should contain:
   - "phase" (string, e.g. "Stage 1 (Today)", "Stage 2 (Tomorrow)", "Stage 3 (Final Day)")
   - "title" (string, e.g. "Structural Setup", "Feature Build-out", "Final QA")
   - "description" (string, specific guidelines for this task)
   - "durationHours" (number, representing the breakdown of the total hours)

Return your output strictly in JSON format. Do not include markdown codeblocks, triple backticks (e.g. \`\`\`json), or any leading/trailing explanations. Return only a single valid stringified JSON object following this format:
{
  "riskScore": number,
  "successProbability": number,
  "reasons": string[],
  "recommendations": string[],
  "rescuePlan": [
    {
      "phase": "string",
      "title": "string",
      "description": "string",
      "durationHours": number
    }
  ]
}
`;

    console.log('Sending task to Gemini model gemini-2.5-flash for predictive analysis...');
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let resultText = response.text || '';
    console.log('Raw output received from Gemini API:', resultText);

    // Clean up markdown block if present
    if (resultText.includes('```')) {
      resultText = resultText.replace(/```json/g, '').replace(/```/g, '').trim();
    }

    const aiOutput = JSON.parse(resultText);

    task.riskScore = aiOutput.riskScore !== undefined ? Math.round(Number(aiOutput.riskScore)) : 50;
    task.successProbability = aiOutput.successProbability !== undefined ? Math.round(Number(aiOutput.successProbability)) : 50;
    task.reasons = aiOutput.reasons || ['Workload dynamics indicate medium risk.'];
    task.recommendations = aiOutput.recommendations || ['Initiate focus schedules early to guard your margin.'];
    task.rescuePlan = (aiOutput.rescuePlan || []).map((m: any, idx: number) => ({
      id: `m_ai_${idx}`,
      phase: m.phase,
      title: m.title,
      description: m.description,
      durationHours: Number(m.durationHours) || 1,
      completed: false
    }));

    db.tasks[taskIndex] = task;
    writeDB(db);

    res.json(task);
  } catch (error: any) {
    console.error('Error during Gemini API task analysis:', error);
    // Graceful fallback to prevent user blockage
    const hoursRemaining = Math.max(1, (new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60));
    const demandRatio = task.estimatedDuration / hoursRemaining;
    const baseRisk = Math.min(95, Math.max(10, Math.round(demandRatio * 75 + (task.priority === 'Critical' ? 20 : 5))));
    
    task.riskScore = baseRisk;
    task.successProbability = 100 - baseRisk;
    task.reasons = [
      `Analyzed remaining available time: ${Math.round(hoursRemaining)} hours remain until deadline.`,
      `Work ratio of ${task.estimatedDuration}h required vs available time requires tight focus.`
    ];
    task.recommendations = [
      'Eliminate micro-distractions and activate a pomodoro timer block now.',
      'Postpone any general review meetings to prioritize core outputs.'
    ];
    task.rescuePlan = [
      { id: 'fb_1', phase: 'Immediate Step', title: 'Foundational Scaffold', description: 'Carve out outlines and identify primary sources or layouts.', durationHours: Math.round(task.estimatedDuration * 0.3), completed: false },
      { id: 'fb_2', phase: 'Subsequent Block', title: 'Main Construction Work', description: 'Assemble parts and build high-effort aspects directly.', durationHours: Math.round(task.estimatedDuration * 0.5), completed: false },
      { id: 'fb_3', phase: 'Wrapping Up', title: 'Verification Check', description: 'Proofread and optimize file deliverables.', durationHours: Math.round(task.estimatedDuration * 0.2), completed: false }
    ];

    db.tasks[taskIndex] = task;
    writeDB(db);
    res.json(task);
  }
});

// 5. Chat assistant and "What-If" simulator via Gemini API
app.post('/api/chat', async (req, res) => {
  const { messages, userEmail, currentTaskId, simulateWhatIfToday } = req.body;
  const db = getDB();
  const user = db.users.find((u: any) => u.email === userEmail) || db.users[0];
  const activeTasks = db.tasks.filter((t: any) => !t.completed);
  
  const ai = getGeminiClient();
  const chatContextText = activeTasks.map((t: any) => {
    const hoursRemaining = Math.round((new Date(t.deadline).getTime() - Date.now()) / (1000 * 60 * 60));
    return `- "${t.title}" (${t.category}): Priority ${t.priority}, Estimated ${t.estimatedDuration}h required, Due in approx ${hoursRemaining} hours. Current Risk: ${t.riskScore || 'Unknown'}%`;
  }).join('\n');

  let currentTaskDetails = '';
  if (currentTaskId) {
    const activeTask = db.tasks.find((t: any) => t.id === currentTaskId);
    if (activeTask) {
      currentTaskDetails = `Currently focused/selected Task: "${activeTask.title}" (${activeTask.category}). Priority: ${activeTask.priority}. Work: ${activeTask.estimatedDuration} hours. Risk: ${activeTask.riskScore || 'Pending'}%`;
    }
  }

  // Last user message
  const lastUserMessage = messages[messages.length - 1]?.text || '';

  if (!ai) {
    console.log('Gemini offline. Delivering simulation answer.');
    // Simulated chat responses
    let text = "I'm currently running in local offline safety mode. Based on your tasks:\n\n";
    if (simulateWhatIfToday || lastUserMessage.toLowerCase().includes('what if') || lastUserMessage.toLowerCase().includes('don\'t work')) {
      text += `🚨 **Simulation Results: Skipping Work Today**\n\n` +
        `If you take today off, your deadline risk profiles will degrade substantially:\n` +
        `- **Overall Health Score** would slide from **84%** down to **62%**.\n` +
        `- Tasks due tomorrow or the next day (e.g. *${activeTasks[0]?.title || 'your pending submissions'}*) would climb into the **CRITICAL (90%+) Risk Zone**.\n` +
        `- To recover, your required daily focus time for tomorrow will double from **${(db.analytics.averageDailyFocusMinutes / 60).toFixed(1)} hours** to **5.5 hours**.\n\n` +
        `💡 *Recommendation*: Work for just 45 minutes today on your high-risk outline. It preserves 80% of your current success probability!`;
    } else if (lastUserMessage.toLowerCase().includes('schedule') || lastUserMessage.toLowerCase().includes('finish first')) {
      text += `📅 **Personalized Smart Priority Guide**:\n\n` +
        `1. **${activeTasks.find((t: any) => t.priority === 'Critical' || t.priority === 'High')?.title || 'High Priority Items'}** should be tackled first. It holds your highest risk score.\n` +
        `2. Block out a 90-minute focus window during your peak period (${user?.preferences?.productiveTime || 'Morning'}) tomorrow.\n` +
        `3. Delegate or reschedule general low-priority categories.\n\n` +
        `Would you like me to map out a microscopic emergency timeline for your closest deadline?`;
    } else {
      text += `I am your **Deadline Guardian AI**. I monitor your workload density, priority, and focus schedules.\n\n` +
        `You currently have **${activeTasks.length} uncompleted tasks** on your plate.\n` +
        `Ask me things like:\n` +
        `- *"What if I don't work today?"* to see a simulation.\n` +
        `- *"Help me schedule my week."*\n` +
        `- *"Which task should I finish first?"*`;
    }
    return res.json({ text });
  }

  try {
    let systemInstruction = `You are "Deadline Guardian AI" - a premium, helpful, smart productivity assistant that helps users predict and prevent missed deadlines. 
The user's current profile:
- Role: ${user?.preferences?.role || 'Professional'}
- Peak Productive Time: ${user?.preferences?.productiveTime || 'Morning'}
- Propensity to underestimate tasks: ${user?.preferences?.underestimateTasks || 'Sometimes'}

Current Active Task List:
${chatContextText || 'No current active tasks.'}
${currentTaskDetails}

Core Philosophy:
- Do not let the user fail. Be honest, urgent but encouraging, and highly specific about hours and times.
- If they ask "What if I don't work today?" or "What-if Simulator" or "skip today", run a simulator output:
  Calculate how their risk scores would climb, what success probabilities would drop, and how many hours they'd have to make up tomorrow. Present this in a highly structured, beautiful format with markdown bold headers, lists, and numbers.
- If they ask what to finish first, run a Smart Prioritization list.
- Keep responses friendly, practical, and action-oriented. Provide precise action targets.`;

    const promptWithHistory = `
System Context: ${systemInstruction}

Conversation History:
${messages.slice(-5, -1).map((m: any) => `${m.sender.toUpperCase()}: ${m.text}`).join('\n')}

User's Latest Query: "${lastUserMessage}"
Response (formatted with clear Markdown headers, bullet points, and highly professional layout):`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: promptWithHistory,
    });

    const text = response.text || "I was unable to compile a guardian forecast. Please try describing your task constraint again.";
    res.json({ text });
  } catch (err: any) {
    console.error('Error in chat assistant Gemini completion:', err);
    res.json({
      text: `⚠️ *Guardian Connection Notice*: I experienced an interruption while analyzing your real-time workload. \n\nHowever, from my cached state, delaying your current focus today will increase your overall workload risk index by **18%**. I suggest dedicating a micro-slot of 30 minutes to safeguard your momentum.`
    });
  }
});

// 6. Analytics Fetch
app.get('/api/analytics', (req, res) => {
  const db = getDB();
  res.json(db.analytics);
});

// Serve frontend assets and pages
if (process.env.NODE_ENV !== 'production') {
  createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  }).then((vite) => {
    app.use(vite.middlewares);
    
    // Fallback route for SPA
    app.get('*', (req, res, next) => {
      const indexHtml = path.join(process.cwd(), 'index.html');
      res.sendFile(indexHtml);
    });
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Development full-stack server active at http://localhost:${PORT}`);
    });
  });
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
  
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Production full-stack server active on port ${PORT}`);
  });
}
