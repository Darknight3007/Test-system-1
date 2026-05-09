import React, { useState, useEffect } from 'react';
import { Users, AlertTriangle, TrendingUp, Calendar, BrainCircuit, Loader2 } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { motion } from 'framer-motion';
import api from '../api';

export const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/analytics/dashboard');
        setStats(response.data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[400px]">
        <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Overview</h1>
          <p className="text-slate-400 mt-1">Welcome back, Dr. Jenkins. Here is today's intelligence report.</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-400 text-slate-900 font-semibold rounded-xl transition-all shadow-[0_0_15px_rgba(34,197,94,0.2)]">
          <BrainCircuit className="w-5 h-5" />
          Generate AI Report
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Students" value={stats?.total_students || 0} icon={Users} trend={stats?.total_students_trend} trendUp={true} />
        <StatCard title="Total Classes" value={stats?.total_classes || 124} icon={Calendar} trend={"+12%"} trendUp={true} />
        <StatCard title="Avg Attendance" value={`${stats?.avg_attendance || 0}%`} icon={Calendar} trend={stats?.avg_attendance_trend} trendUp={true} />
        <StatCard title="Academic Trend" value={`${stats?.avg_academic || 0}%`} icon={TrendingUp} trend={stats?.avg_academic_trend} trendUp={true} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Area */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="glass-card p-6 lg:col-span-2 min-h-[400px]"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white">Performance vs Attendance</h3>
            <select className="bg-[#0f172a] border border-white/10 text-slate-300 text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block p-2.5">
              <option>Last 30 days</option>
              <option>This Semester</option>
            </select>
          </div>
          <div className="flex items-center justify-center h-64 border-2 border-dashed border-white/10 rounded-xl mt-4">
            <p className="text-slate-500">Chart rendering area (Recharts will be implemented here)</p>
          </div>
        </motion.div>

        {/* AI Alerts Panel */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="glass-card p-6 flex flex-col"
        >
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-green-400" />
            AI Alerts
          </h3>
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {[
              { id: 1, student: 'Ravi Kumar', alert: 'Voice analysis shows emotional stress', level: 'high' },
              { id: 2, student: 'Sarah Smith', alert: 'Academic decline in Math (15%)', level: 'medium' },
              { id: 3, student: 'John Doe', alert: 'Missed 3 consecutive classes', level: 'high' },
            ].map(item => (
              <div key={item.id} className="p-4 rounded-xl bg-[#0f172a]/50 border border-white/5 hover:border-white/10 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-semibold text-slate-200">{item.student}</span>
                </div>
                <p className="text-sm text-slate-400">{item.alert}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
