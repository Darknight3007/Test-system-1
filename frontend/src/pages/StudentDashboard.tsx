import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../api';
import { BrainCircuit, BookOpen, Video, Award, Clock, ArrowRight, Star, Zap } from 'lucide-react';

export const StudentDashboard = () => {
  // Mock data
  const metrics = [
    { title: 'Intelligence Score', value: '84', unit: '/100', icon: BrainCircuit, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { title: 'Quizzes Completed', value: '12', unit: '', icon: Award, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { title: 'Video Hours', value: '8.5', unit: 'hrs', icon: Video, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { title: 'Study Time', value: '24', unit: 'hrs', icon: Clock, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  ];

  const [recentMaterials, setRecentMaterials] = useState<any[]>([]);

  const fetchMaterials = async () => {
    try {
      const response = await api.get('/upload/documents');
      const mappedMaterials = response.data.map((file: any) => ({
        title: file.filename,
        type: file.file_type.split('/').pop()?.toUpperCase() || 'FILE',
        date: file.upload_date.split('T')[0],
        size: 'N/A'
      }));
      setRecentMaterials(mappedMaterials);
    } catch (error) {
      console.error("Failed to fetch materials:", error);
    }
  };

  useEffect(() => {
    fetchMaterials();
    const interval = setInterval(fetchMaterials, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold tracking-tight"
          >
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Student</span>!
          </motion.h1>
          <p className="text-slate-400 mt-1">Here is your intelligence overview for today.</p>
        </div>

        <button 
          onClick={() => window.location.href = '/login'}
          className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-xl border border-white/5 transition-colors"
        >
          Logout
        </button>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content (Left 3 Columns) */}
        <div className="lg:col-span-3 space-y-8">
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric, index) => (
              <motion.div
                key={metric.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 border-white/5 hover:border-blue-500/20 transition-all duration-300"
              >
                <div className={`p-3 rounded-xl w-fit ${metric.bg} mb-4`}>
                  <metric.icon className={`w-6 h-6 ${metric.color}`} />
                </div>
                <h3 className="text-sm font-medium text-slate-400">{metric.title}</h3>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-3xl font-bold text-white">{metric.value}</span>
                  <span className="text-sm text-slate-500">{metric.unit}</span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* AI Recommendations Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="p-8 rounded-2xl bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/20 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 blur-[60px] rounded-full"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-purple-400 font-bold uppercase tracking-widest text-xs mb-3">
                <Zap className="w-4 h-4" /> AI Recommendation
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Boost your score in Calculus</h2>
              <p className="text-slate-300 max-w-2xl mb-6">
                Based on your last quiz, we recommend reviewing "Integration by Parts". We've prepared a custom 10-minute quiz for you.
              </p>
              <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold rounded-xl transition-all shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                Start Custom Quiz <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          {/* Recent Material */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-white">Recent Study Material</h2>
            <div className="space-y-3">
              {recentMaterials.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-[#0f172a]/50 border border-white/5 rounded-xl hover:border-slate-700 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-800 rounded-lg">
                      <BookOpen className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{item.title}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                        <span>{item.type}</span>
                        <span>•</span>
                        <span>{item.size}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500">{item.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar/Activity (Right 1 Column) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 border-white/5">
            <h2 className="text-lg font-bold text-white mb-4">Intelligence Path</h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500 flex items-center justify-center text-blue-400 text-xs font-bold">
                    1
                  </div>
                  <div className="w-0.5 h-full bg-slate-700 my-1"></div>
                </div>
                <div className="pb-6">
                  <h3 className="text-sm font-medium text-white">Complete Onboarding</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Done 3 days ago</p>
                </div>
              </div>
              
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500 flex items-center justify-center text-purple-400 text-xs font-bold">
                    2
                  </div>
                  <div className="w-0.5 h-full bg-slate-700 my-1"></div>
                </div>
                <div className="pb-6">
                  <h3 className="text-sm font-medium text-white">Take First Assessment</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Scored 84/100</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-500 text-xs font-bold">
                    3
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-400">Unlock Mastery Badge</h3>
                  <p className="text-xs text-slate-600 mt-0.5">Complete 5 more quizzes</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 border-white/5 text-center">
            <Star className="w-10 h-10 text-yellow-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white mb-1">Join the Beta</h3>
            <p className="text-sm text-slate-400 mb-4">
              Try our new AI voice tutor and give feedback.
            </p>
            <button className="w-full px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-xl border border-white/5 transition-colors">
              Request Access
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
