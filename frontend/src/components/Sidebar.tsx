import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, FileUp, Mic, Calendar, BrainCircuit, LogOut, Sparkles } from 'lucide-react';

export const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Students', path: '/students', icon: Users },
    { name: 'Academic Records', path: '/academics', icon: BrainCircuit },
    { name: 'Upload Reports', path: '/upload', icon: FileUp },
    { name: 'Voice Intelligence', path: '/voice', icon: Mic },
    { name: 'Live AI Session', path: '/live', icon: Sparkles },
    { name: 'Attendance Intelligence', path: '/attendance', icon: Calendar },
  ];

  return (
    <aside className="w-64 h-screen bg-[#1e293b]/50 backdrop-blur-xl border-r border-white/10 flex flex-col pt-6 pb-4">
      <div className="px-6 mb-8">
        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
          InsightED
        </h1>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">AI Intelligence</p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${isActive
                ? 'bg-green-500/10 text-green-400 border border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.1)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 mt-auto">
        <button className="flex items-center gap-3 px-4 py-3 w-full text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};
