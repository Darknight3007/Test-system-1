import React from 'react';
import { SpeechContextor } from '../components/SpeechContextor';
import { motion } from 'framer-motion';
import { BrainCircuit, Info } from 'lucide-react';

export const LiveSessions = () => {
  return (
    <div className="max-w-7xl mx-auto space-y-8 p-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-green-500/10 rounded-2xl border border-green-500/20">
            <BrainCircuit className="w-8 h-8 text-green-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Live AI Sessions
            </h1>
            <p className="text-slate-400 text-lg">Real-time speech-to-text intelligence for classroom observations.</p>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <SpeechContextor />
        </div>
        
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card p-6 border border-white/5 bg-white/[0.02]">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Info className="w-5 h-5 text-green-400" />
              How it works
            </h3>
            <div className="space-y-4">
              <div className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all">
                <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center font-bold text-xs shrink-0">1</div>
                <p className="text-sm text-slate-300 leading-relaxed">Click the microphone to start recording your class session or individual student observation.</p>
              </div>
              <div className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all">
                <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center font-bold text-xs shrink-0">2</div>
                <p className="text-sm text-slate-300 leading-relaxed">The AI Speech Contextor transcribes your voice in real-time with high accuracy.</p>
              </div>
              <div className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/[0.08] transition-all">
                <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center font-bold text-xs shrink-0">3</div>
                <p className="text-sm text-slate-300 leading-relaxed">Copy the transcript or use it in the Voice Intelligence tab for deep behavioral analysis.</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 bg-gradient-to-br from-green-500/20 to-transparent border border-green-500/20 relative overflow-hidden group">
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-green-500/10 rounded-full blur-3xl group-hover:bg-green-500/20 transition-all"></div>
            <h4 className="text-xl font-bold text-white mb-2">Crystal Clear Mic</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              We use advanced browser noise cancellation to ensure every word is captured perfectly, even in a busy classroom environment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
