import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Users, BrainCircuit, ArrowRight } from 'lucide-react';

export const RoleSelection = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-green-500/40 blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[20%] w-[500px] h-[500px] bg-emerald-500/30 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 text-center mb-16"
      >
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-green-500/10 rounded-3xl border border-green-500/20">
            <BrainCircuit className="w-12 h-12 text-green-400" />
          </div>
        </div>
        <h1 className="text-5xl font-extrabold text-white mb-4 tracking-tight">
          Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">InsightED</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-md mx-auto">
          The AI-powered intelligence platform for the next generation of education.
        </p>
      </motion.div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        {/* Student Card */}
        <motion.div
          whileHover={{ y: -8, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/student-dashboard')}
          className="glass-card group cursor-pointer p-10 flex flex-col items-center text-center border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-500"
        >
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-colors">
            <GraduationCap className="w-10 h-10 text-emerald-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-3">I am a Student</h2>
          <p className="text-slate-400 mb-8 leading-relaxed">
            Access AI learning tools, convert YouTube videos to quizzes, and track your intelligence metrics.
          </p>
          <div className="mt-auto flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-widest text-sm">
            Enter Student Portal <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </motion.div>

        {/* Teacher Card */}
        <motion.div
          whileHover={{ y: -8, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/dashboard')}
          className="glass-card group cursor-pointer p-10 flex flex-col items-center text-center border-green-500/20 hover:border-green-500/40 transition-all duration-500"
        >
          <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mb-6 group-hover:bg-green-500/20 transition-colors">
            <Users className="w-10 h-10 text-green-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-3">I am a Teacher</h2>
          <p className="text-slate-400 mb-8 leading-relaxed">
            Analyze classroom performance, detect risks early, and manage student intelligence data.
          </p>
          <div className="mt-auto flex items-center gap-2 text-green-400 font-bold uppercase tracking-widest text-sm">
            Enter Teacher Portal <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </motion.div>
      </div>

      <p className="relative z-10 mt-16 text-slate-500 text-sm">
        Powered by InsightED Intelligence Core v4.0
      </p>
    </div>
  );
};
