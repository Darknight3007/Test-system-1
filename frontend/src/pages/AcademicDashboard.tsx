import React, { useState, useEffect } from 'react';
import { BrainCircuit, Loader2, Save, User as UserIcon, TrendingUp, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';

export const AcademicDashboard = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scores, setScores] = useState({
    maths: 0,
    evs: 0,
    sst: 0,
    science: 0,
    english: 0,
    language: 0
  });

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get('/students/');
        setStudents(response.data);
      } catch (error) {
        console.error("Failed to fetch students:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const fetchHistory = async (studentId: string) => {
    if (!studentId) return;
    setHistoryLoading(true);
    try {
      const response = await api.get(`/academics/${studentId}`);
      setHistory(response.data.reverse()); // Show newest first
    } catch (error) {
      console.error("Failed to fetch academic history:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (selectedStudentId) {
      fetchHistory(selectedStudentId);
    } else {
      setHistory([]);
    }
  }, [selectedStudentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    
    setIsSubmitting(true);
    try {
      await api.post('/academics/', {
        student_id: parseInt(selectedStudentId),
        ...scores
      });
      // Reset form and refresh history
      setScores({ maths: 0, evs: 0, sst: 0, science: 0, english: 0, language: 0 });
      fetchHistory(selectedStudentId);
      alert("Academic records saved successfully!");
    } catch (error) {
      console.error("Failed to save academic records:", error);
      alert("Failed to save records.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[400px]">
        <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 p-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          Academic Intelligence
        </h1>
        <p className="text-slate-400 mt-2 text-lg">Input and track academic performance with real-time database persistence.</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Section */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 glass-card p-8 border-t-4 border-t-green-500/50"
        >
          <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <BrainCircuit className="w-6 h-6 text-green-400" />
            Enter New Records
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-500 uppercase tracking-widest">Select Student</label>
              <select 
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-4 py-3.5 bg-[#0f172a] border border-white/10 rounded-2xl text-white focus:outline-none focus:border-green-500 transition-colors"
              >
                <option value="">Choose a student...</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.roll_number} - {s.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {[
                { id: 'maths', label: 'Mathematics' },
                { id: 'evs', label: 'EVS' },
                { id: 'sst', label: 'SST' },
                { id: 'science', label: 'Science' },
                { id: 'english', label: 'English' },
                { id: 'language', label: 'Language' },
              ].map(subj => (
                <div key={subj.id} className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">{subj.label}</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      min="0" 
                      max="100"
                      value={scores[subj.id as keyof typeof scores]}
                      onChange={(e) => setScores({...scores, [subj.id]: parseFloat(e.target.value) || 0})}
                      className="w-full px-4 py-3 bg-[#0f172a] border border-white/10 rounded-xl text-white focus:outline-none focus:border-green-500 text-lg font-semibold"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 font-bold text-sm">%</div>
                  </div>
                </div>
              ))}
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting || !selectedStudentId}
              className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-green-500 hover:bg-green-400 text-slate-900 font-bold rounded-2xl transition-all shadow-lg shadow-green-500/20 disabled:opacity-50 mt-4 group"
            >
              {isSubmitting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Save className="w-6 h-6 group-hover:scale-110 transition-transform" /> 
                  Confirm & Save to DB
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* History Section */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-7 glass-card p-8 flex flex-col min-h-[500px]"
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
              <History className="w-6 h-6 text-green-400" />
              Academic History
            </h2>
            {selectedStudentId && (
              <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 rounded-full border border-green-500/20">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <span className="text-xs font-bold text-green-400 uppercase">Live Sync</span>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-hidden flex flex-col">
            <AnimatePresence mode="wait">
              {historyLoading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col items-center justify-center text-center py-20"
                >
                  <Loader2 className="w-12 h-12 text-green-400 animate-spin mb-4" />
                  <p className="text-slate-400">Fetching student records...</p>
                </motion.div>
              ) : history.length > 0 ? (
                <motion.div 
                  key="history"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="overflow-x-auto"
                >
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-xs uppercase text-slate-500 font-bold border-b border-white/5">
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Math</th>
                        <th className="px-4 py-3">Sci</th>
                        <th className="px-4 py-3">Eng</th>
                        <th className="px-4 py-3">Avg</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {history.map((record) => {
                        const avg = (record.maths + record.science + record.english + record.evs + record.sst + record.language) / 6;
                        return (
                          <tr key={record.id} className="hover:bg-white/5 transition-colors group">
                            <td className="px-4 py-4 text-slate-300 text-sm">
                              {new Date(record.date).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-4 text-white font-semibold">{record.maths}%</td>
                            <td className="px-4 py-4 text-white font-semibold">{record.science}%</td>
                            <td className="px-4 py-4 text-white font-semibold">{record.english}%</td>
                            <td className="px-4 py-4">
                              <span className={`px-2 py-1 rounded-lg text-xs font-bold ${
                                avg >= 80 ? 'bg-green-500/20 text-green-400' :
                                avg >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                                'bg-red-500/20 text-red-400'
                              }`}>
                                {avg.toFixed(1)}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex-1 flex flex-col items-center justify-center text-center py-20 opacity-40"
                >
                  <UserIcon className="w-20 h-20 text-slate-700 mb-6" />
                  <p className="text-slate-500 text-lg max-w-xs">
                    {selectedStudentId ? 'No academic records found for this student.' : 'Select a student to view their academic performance history.'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
