import React from 'react';
import { Shield, Sparkles, LogOut, Calendar, Bell } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User;
  onLogout: () => void;
  currentPage: string;
  onChangePage: (page: string) => void;
  isEmergencyActive: boolean;
}

export default function Navbar({ user, onLogout, currentPage, onChangePage, isEmergencyActive }: NavbarProps) {
  return (
    <nav className="w-full bg-white border-b border-slate-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onChangePage('dashboard')}>
            <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center shadow-md shadow-slate-950/10">
              <Shield className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-900 leading-none">Deadline Guardian</span>
              <span className="text-[10px] text-emerald-700 font-extrabold tracking-widest uppercase mt-0.5 flex items-center gap-1">
                PREDICTIVE AI <Sparkles className="w-2.5 h-2.5 fill-emerald-600 text-emerald-600" />
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'analytics', label: 'Analytics' },
              { id: 'add-task', label: 'Add Task' },
              { id: 'chat', label: 'Guardian Assistant' },
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => onChangePage(link.id)}
                className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                  currentPage === link.id
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* User Status / Logout */}
          <div className="flex items-center gap-4">
            {isEmergencyActive && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-600 text-[10px] font-bold rounded-full border border-red-100 animate-pulse">
                <span className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                EMERGENCY MODE
              </span>
            )}

            {user.preferences?.calendarConnected && (
              <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-100 text-[10px] font-bold">
                <Calendar className="w-3.5 h-3.5" />
                CALENDAR SYNCED
              </div>
            )}

            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-600 rounded-full" />
            </button>

            <div className="flex items-center gap-2 border-l border-slate-100 pl-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-800">{user.name}</p>
                <p className="text-[10px] text-slate-400 font-medium">Model: Flash v3.5</p>
              </div>
              <button
                onClick={onLogout}
                title="Log Out"
                className="p-2 bg-slate-50 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
