import React from 'react';
import { Bell, Search, UserCircle } from 'lucide-react';

export const Navbar = () => {
  return (
    <header className="h-20 bg-transparent border-b border-white/5 flex items-center justify-between px-8 backdrop-blur-sm z-10 sticky top-0">
      <div className="relative w-96">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-400" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-3 py-2 border border-slate-700 rounded-xl leading-5 bg-[#0f172a]/50 text-slate-300 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500 sm:text-sm transition-all"
          placeholder="Search students, classes, or insights..."
        />
      </div>

      <div className="flex items-center gap-6">
        <button className="relative p-2 text-slate-400 hover:text-white transition-colors">
          <Bell className="w-6 h-6" />
          <span className="absolute top-1 right-1 block w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-[#0f172a]"></span>
        </button>
        
        <div className="flex items-center gap-3 pl-6 border-l border-white/10">
          <div className="text-right">
            <p className="text-sm font-medium text-white">Dr. Sarah Jenkins</p>
            <p className="text-xs text-slate-400">Head of Science</p>
          </div>
          <UserCircle className="w-10 h-10 text-green-400" />
        </div>
      </div>
    </header>
  );
};
