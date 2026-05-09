import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, Sparkles, LineChart, ShieldCheck, ArrowRight } from 'lucide-react';

export const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0f172a] overflow-hidden relative">
      {/* Background Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-green-500/50 to-transparent blur-[100px] rounded-full"></div>
      </div>
      
      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-8 h-8 text-green-400" />
          <span className="text-2xl font-bold text-white tracking-tight">InsightED</span>
        </div>
        <div className="flex items-center gap-6">
          <button onClick={() => navigate('/login')} className="text-slate-300 hover:text-white font-medium transition-colors">
            Login
          </button>
          <button onClick={() => navigate('/dashboard')} className="px-5 py-2.5 bg-green-500 hover:bg-green-400 text-slate-900 font-semibold rounded-xl transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)]">
            Open Dashboard
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 pt-20 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 mb-8">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">The Future of EdTech is Here</span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-extrabold text-white leading-tight mb-8">
            AI Student <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">Intelligence</span> Platform
          </h1>
          
          <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            Helping teachers detect academic decline, attendance risks, and emotional patterns through AI-powered analytics and voice intelligence.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={() => navigate('/dashboard')} className="group flex items-center gap-2 px-8 py-4 bg-green-500 hover:bg-green-400 text-slate-900 text-lg font-semibold rounded-2xl transition-all shadow-[0_0_30px_rgba(34,197,94,0.4)]">
              Start Analyzing
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="flex items-center gap-2 px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white text-lg font-medium rounded-2xl border border-white/5 transition-all">
              View Demo
            </button>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-32">
          {[
            { icon: LineChart, title: 'Predictive Analytics', desc: 'Identify at-risk students before they fall behind using advanced AI models.' },
            { icon: BrainCircuit, title: 'Voice Intelligence', desc: 'Upload audio notes and let AI transcribe and extract emotional indicators.' },
            { icon: ShieldCheck, title: 'Smart Scheduling', desc: 'Automated attendance tracking and intervention planning system.' }
          ].map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + idx * 0.1 }}
              className="glass-card p-8 text-left"
            >
              <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
};
