'use client';

import React from 'react';
import { Search, Bell, ShieldCheck, User, Sparkles } from 'lucide-react';

export function AdminHeader() {
  return (
    <header className="h-16 bg-[#07090E]/90 border-b border-white/10 px-6 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md">
      
      {/* Search Input */}
      <div className="relative w-72">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search CMS catalog, edits, users..."
          className="w-full pl-9 pr-4 py-1.5 bg-slate-900 border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        
        {/* Status indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-emerald-300 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Production Node Online</span>
        </div>

        {/* Notifications */}
        <button className="p-2 bg-slate-900 hover:bg-slate-800 border border-white/10 rounded-xl text-slate-300 relative">
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 bg-cyan-400 rounded-full absolute top-1 right-1" />
        </button>

        {/* Admin Profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-white/10">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center font-bold text-xs text-white">
            AD
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-bold text-white leading-tight">Admin Moderator</div>
            <div className="text-[10px] text-cyan-400">Chief Content Officer</div>
          </div>
        </div>

      </div>

    </header>
  );
}
