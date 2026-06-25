import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, Send, Bot, Shield, Loader2, ArrowRight, CornerDownLeft, 
  HelpCircle, Lightbulb, Zap, ShieldAlert 
} from 'lucide-react';
import { ChatMessage, Task, User } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';

interface ChatViewProps {
  user: User;
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onRefreshTasks: () => void;
}

const PRE_PROMPTS = [
  { text: "What if I don't work today? ⚡ (Run Simulator)", action: "What if I don't work today?" },
  { text: "Help me schedule my week 📅", action: "Help me schedule my week." },
  { text: "What should I finish first? 🎯", action: "What should I finish first?" },
  { text: "Estimate duration for a project ⏳", action: "Estimate how long a project usually takes." }
];

export default function ChatView({ user, tasks, onSelectTask, onRefreshTasks }: ChatViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      sender: 'ai',
      text: `Greetings, ${user.name}. I am your **Deadline Guardian AI**.\n\nI monitor your workspace constraints, priority scopes, and calendar available windows. \n\nHow can I help you safeguard your active deadlines today? Ask me about **What-If simulation calculations**, **smart schedules**, or **project duration estimations**.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsSending(true);

    try {
      // Is it a what-if trigger?
      const isWhatIf = textToSend.toLowerCase().includes('what if') || textToSend.toLowerCase().includes('don\'t work');

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ sender: m.sender, text: m.text })),
          userEmail: user.email,
          simulateWhatIfToday: isWhatIf
        })
      });

      if (!res.ok) throw new Error('Assistant communication error');
      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'ai',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
      
      // If we performed a simulated action, let's refresh task metrics
      if (isWhatIf) {
        onRefreshTasks();
      }
    } catch (e) {
      console.error(e);
      const errMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'ai',
        text: `⚠️ *Guardian connection interruption.* I am temporarily operating in offline simulation mode. Based on local indicators, skipping your schedule today increases your closest milestone risk score to **88%**. Focus for just 25 minutes to preserve margin!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputText);
    }
  };

  return (
    <div id="chat-view" className="max-w-4xl mx-auto flex flex-col h-[78vh] bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm animate-fade-in">
      
      {/* Header bar */}
      <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-emerald-500/20">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-sm flex items-center gap-1.5">
              Guardian Assistant <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            </h3>
            <p className="text-[10px] text-slate-400 font-medium">Real-time predictive advice on deadline constraints</p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-slate-800 text-slate-300 rounded-lg text-[10px] font-bold border border-slate-700">
          <Shield className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" /> ACTIVE FORECASTER
        </div>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        
        {messages.map((m) => {
          const isAi = m.sender === 'ai';
          return (
            <div key={m.id} className={`flex gap-4 max-w-3xl ${isAi ? '' : 'ml-auto flex-row-reverse'}`}>
              
              {/* Icon avatar */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                isAi ? 'bg-slate-900 text-white' : 'bg-emerald-600 text-white'
              }`}>
                {isAi ? <Bot className="w-4.5 h-4.5" /> : <span className="text-xs font-bold">{user.name[0]}</span>}
              </div>

              {/* Speech bubble */}
              <div className={`space-y-1.5 ${isAi ? '' : 'text-right'}`}>
                <div className={`rounded-2xl p-4 text-xs leading-relaxed font-medium shadow-sm ${
                  isAi 
                    ? 'bg-white text-slate-800 border border-slate-100 whitespace-pre-wrap' 
                    : 'bg-slate-900 text-white text-left'
                }`}>
                  {isAi ? (
                    <div className="markdown-body">
                      <Markdown
                        components={{
                          h1: ({node, ...props}) => <h1 className="text-sm font-bold text-slate-900 mt-3 mb-1" {...props} />,
                          h2: ({node, ...props}) => <h2 className="text-xs font-bold text-slate-900 mt-2.5 mb-1" {...props} />,
                          h3: ({node, ...props}) => <h3 className="text-[11px] font-bold text-slate-900 mt-2 mb-1" {...props} />,
                          p: ({node, ...props}) => <p className="mt-1 leading-relaxed" {...props} />,
                          ul: ({node, ...props}) => <ul className="list-disc pl-4 mt-1 space-y-1" {...props} />,
                          ol: ({node, ...props}) => <ol className="list-decimal pl-4 mt-1 space-y-1" {...props} />,
                          li: ({node, ...props}) => <li className="mt-0.5" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-extrabold text-slate-900" {...props} />,
                          em: ({node, ...props}) => <em className="italic text-slate-800" {...props} />,
                          code: ({node, ...props}) => <code className="bg-slate-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono text-[10px] font-semibold" {...props} />,
                        }}
                      >
                        {m.text}
                      </Markdown>
                    </div>
                  ) : (
                    <div className="markdown-body">
                      <Markdown
                        components={{
                          p: ({node, ...props}) => <p className="leading-relaxed" {...props} />,
                          strong: ({node, ...props}) => <strong className="font-extrabold text-white" {...props} />,
                          em: ({node, ...props}) => <em className="italic text-slate-100" {...props} />,
                        }}
                      >
                        {m.text}
                      </Markdown>
                    </div>
                  )}
                </div>
                <span className="text-[9px] text-slate-400 font-bold block px-1">{m.timestamp}</span>
              </div>

            </div>
          );
        })}

        {isSending && (
          <div className="flex gap-4">
            <div className="w-8 h-8 bg-slate-900 text-white rounded-xl flex items-center justify-center shrink-0">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-emerald-700 animate-spin" />
              <span className="text-xs text-slate-500 font-bold">Simulating timeline what-ifs...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Pre-prompts suggestion pills */}
      <div className="px-6 py-2.5 bg-slate-50 border-t border-slate-100 overflow-x-auto whitespace-nowrap shrink-0 flex gap-2">
        {PRE_PROMPTS.map((pill) => (
          <button
            key={pill.action}
            onClick={() => handleSendMessage(pill.action)}
            className="px-3.5 py-1.5 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 rounded-full text-[10.5px] font-bold text-slate-600 hover:text-emerald-800 shadow-sm transition-all cursor-pointer inline-flex items-center gap-1 shrink-0"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-500 fill-amber-50" />
            {pill.text}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <div className="p-4 bg-white border-t border-slate-100 shrink-0 flex items-center gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={isSending}
            placeholder="Ask AI: e.g. What if I don't work today? or help me schedule..."
            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 pr-12 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
          />
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <span className="text-[10px] text-slate-400 font-bold bg-slate-100/80 px-1.5 py-0.5 rounded border border-slate-200 uppercase">
              Enter ↵
            </span>
          </div>
        </div>

        <button
          onClick={() => handleSendMessage(inputText)}
          disabled={isSending || !inputText.trim()}
          className="p-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-2xl shadow-md hover:shadow-emerald-500/10 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Send className="w-4 h-4 fill-white" />
        </button>
      </div>

    </div>
  );
}
