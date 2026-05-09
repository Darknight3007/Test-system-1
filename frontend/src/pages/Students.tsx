import React, { useState, useEffect, useMemo } from 'react';
import { Users, Loader2, Plus, X, GraduationCap, Calendar, BarChart3, Filter, Sparkles, BrainCircuit, Activity, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';

export const Students = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showInsightModal, setShowInsightModal] = useState<any>(null);
  const [newStudent, setNewStudent] = useState({ name: '', roll_number: '', grade_class: '', section: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Filters
  const [gradeFilter, setGradeFilter] = useState('All');
  const [sectionFilter, setSectionFilter] = useState('All');

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/students/', {
        params: { 
          grade: gradeFilter === 'All' ? undefined : gradeFilter, 
          section: sectionFilter === 'All' ? undefined : sectionFilter 
        }
      });
      setStudents(response.data);
    } catch (error) {
      console.error("Failed to fetch students:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [gradeFilter, sectionFilter]);

  const filteredStudents = students; // Sorted and filtered by backend

  // Filter Options
  const [gradeOptions, setGradeOptions] = useState<string[]>(['All']);
  const [sectionOptions, setSectionOptions] = useState<string[]>(['All']);

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const response = await api.get('/students/filters');
        setGradeOptions(['All', ...response.data.grades]);
        setSectionOptions(['All', ...response.data.sections]);
      } catch (error) {
        console.error("Failed to fetch filters:", error);
      }
    };
    fetchFilters();
  }, []);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/students/', newStudent);
      setShowAddModal(false);
      setNewStudent({ name: '', roll_number: '', grade_class: '', section: '' });
      fetchStudents(); // Refresh the list
    } catch (error) {
      console.error("Failed to add student:", error);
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
    <div className="max-w-7xl mx-auto space-y-8 p-4 relative">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Students Directory
          </h1>
          <p className="text-slate-400 mt-2 text-lg">Centralized record management with real-time academic tracking.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-6 py-3.5 bg-green-500 hover:bg-green-400 text-slate-900 font-bold rounded-2xl transition-all shadow-lg shadow-green-500/20 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Enroll Student
          </button>
        </div>
      </motion.div>

      {/* Filters Bar */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap gap-4 items-center bg-white/5 p-6 rounded-3xl border border-white/5"
      >
        <div className="flex items-center gap-2 text-slate-400 mr-4">
          <Filter className="w-5 h-5" />
          <span className="text-sm font-bold uppercase tracking-widest">Filter By:</span>
        </div>
        
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Grade/Class</label>
          <select 
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="bg-[#0f172a] border border-white/10 text-white px-4 py-2 rounded-xl focus:outline-none focus:border-green-500 min-w-[120px]"
          >
            {gradeOptions.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Section</label>
          <select 
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="bg-[#0f172a] border border-white/10 text-white px-4 py-2 rounded-xl focus:outline-none focus:border-green-500 min-w-[100px]"
          >
            {sectionOptions.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="ml-auto text-slate-500 text-sm font-medium italic">
          Showing {filteredStudents.length} of {students.length} students
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card overflow-hidden border border-white/5 shadow-2xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs uppercase bg-[#0f172a]/80 text-slate-500 font-black tracking-widest border-b border-white/10">
                <th className="px-8 py-5">Student Identity</th>
                <th className="px-8 py-5">Roll Number</th>
                <th className="px-8 py-5">Grade & Section</th>
                <th className="px-8 py-5">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3 h-3" />
                    Attendance
                  </div>
                </th>
                <th className="px-8 py-5">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-3 h-3" />
                    Academic Score
                  </div>
                </th>
                <th className="px-8 py-5 text-right">Insights</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredStudents.map((student, idx) => (
                <motion.tr 
                  key={student.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * idx }}
                  className="hover:bg-white/[0.02] transition-colors group"
                >
                  <td className="px-8 py-5 font-semibold text-white">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-700 text-white flex items-center justify-center font-bold shadow-lg shadow-green-500/10">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-base">{student.name}</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">UID: 2024-{1000 + student.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="font-mono text-green-400 font-bold">{student.roll_number}</span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-slate-500" />
                      <span className="text-slate-300 font-medium">{student.grade_class}</span>
                      <span className="px-2 py-0.5 rounded bg-white/5 text-slate-400 text-[10px] font-bold border border-white/10">{student.section}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className={student.attendance_percentage >= 75 ? 'text-green-400' : 'text-red-400 font-bold'}>
                          {student.attendance_percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ${
                            student.attendance_percentage >= 75 ? 'bg-green-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${student.attendance_percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className={`text-lg font-bold ${
                        student.academic_score >= 80 ? 'text-green-400' :
                        student.academic_score >= 60 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {student.academic_score.toFixed(1)}
                      </div>
                      <div className="text-xs text-slate-500 font-medium">/ 100.0</div>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => setShowInsightModal(student)}
                      className="px-4 py-2 bg-green-500/10 hover:bg-green-500 hover:text-slate-900 text-green-400 font-bold text-xs rounded-lg transition-all border border-green-500/20 hover:border-green-500 flex items-center gap-2 ml-auto"
                    >
                      <Sparkles className="w-3 h-3" />
                      Demo Insight
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      <AnimatePresence>
        {/* Enrollment Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            ></motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-md p-8 relative z-10 border border-white/10 shadow-2xl"
            >
              <button onClick={() => setShowAddModal(false)} className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
              <h2 className="text-3xl font-bold text-white mb-2">Enrollment</h2>
              <p className="text-slate-400 mb-8 text-sm">Add a new student to the InsightED database.</p>
              
              <form onSubmit={handleAddStudent} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
                    <input type="text" required value={newStudent.name} onChange={(e) => setNewStudent({...newStudent, name: e.target.value})} className="w-full px-5 py-4 bg-[#0f172a] border border-white/10 rounded-2xl text-white focus:outline-none focus:border-green-500 transition-all font-semibold" placeholder="e.g. Alex" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Roll No</label>
                    <input type="text" required value={newStudent.roll_number} onChange={(e) => setNewStudent({...newStudent, roll_number: e.target.value})} className="w-full px-5 py-4 bg-[#0f172a] border border-white/10 rounded-2xl text-white focus:outline-none focus:border-green-500 transition-all font-semibold" placeholder="e.g. 2024001" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Grade</label>
                    <input type="text" required value={newStudent.grade_class} onChange={(e) => setNewStudent({...newStudent, grade_class: e.target.value})} className="w-full px-5 py-4 bg-[#0f172a] border border-white/10 rounded-2xl text-white focus:outline-none focus:border-green-500 transition-all font-semibold" />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Section</label>
                    <input type="text" required value={newStudent.section} onChange={(e) => setNewStudent({...newStudent, section: e.target.value})} className="w-full px-5 py-4 bg-[#0f172a] border border-white/10 rounded-2xl text-white focus:outline-none focus:border-green-500 transition-all font-semibold" />
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full mt-4 flex items-center justify-center gap-3 px-8 py-5 bg-green-500 hover:bg-green-400 text-slate-900 font-black rounded-2xl transition-all shadow-xl shadow-green-500/20 disabled:opacity-70 active:scale-95">
                  {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Complete Enrollment'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Demo Insight Modal */}
        {showInsightModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowInsightModal(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            ></motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-2xl p-0 relative z-10 border border-white/10 shadow-[0_0_100px_rgba(34,197,94,0.1)] overflow-hidden"
            >
              <div className="bg-gradient-to-r from-green-500 to-emerald-700 p-8 flex justify-between items-start">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-4xl font-black text-white shadow-2xl">
                    {showInsightModal.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-white leading-tight">{showInsightModal.name}</h2>
                    <p className="text-green-100 font-bold uppercase tracking-widest text-xs mt-1">
                      Roll Number: {showInsightModal.roll_number} • Class {showInsightModal.grade_class} {showInsightModal.section}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowInsightModal(null)} className="p-2 bg-black/20 hover:bg-black/40 rounded-full text-white transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-8 grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <BrainCircuit className="w-4 h-4 text-green-400" />
                      Cognitive Profile
                    </h4>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300 text-sm font-medium">Logical Reasoning</span>
                        <span className="text-green-400 font-bold">Excellent</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300 text-sm font-medium">Verbal Fluency</span>
                        <span className="text-yellow-400 font-bold">Developing</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300 text-sm font-medium">Creative Output</span>
                        <span className="text-emerald-400 font-bold">Strong</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Activity className="w-4 h-4 text-blue-400" />
                      Engagement Metrics
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
                        <div className="text-2xl font-black text-white">84%</div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase">Attention</div>
                      </div>
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
                        <div className="text-2xl font-black text-white">12</div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase">Participations</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Heart className="w-4 h-4 text-red-400" />
                      AI Observations
                    </h4>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-3">
                      <p className="text-xs text-slate-400 leading-relaxed italic">
                        "Arjun shows a high aptitude for Mathematics but occasionally disengages during peer discussions. Recommend increasing group leading opportunities to boost collaborative confidence."
                      </p>
                      <div className="pt-3 flex gap-2">
                        <span className="px-2 py-1 bg-green-500/10 text-green-400 text-[10px] font-bold rounded border border-green-500/20">Independent</span>
                        <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-[10px] font-bold rounded border border-blue-500/20">Analytical</span>
                      </div>
                    </div>
                  </div>

                  <button className="w-full py-4 bg-[#0f172a] hover:bg-slate-800 text-white font-bold rounded-2xl transition-all border border-white/5 flex items-center justify-center gap-3 group">
                    <Sparkles className="w-5 h-5 text-green-400 group-hover:scale-110 transition-transform" />
                    Generate Full AI Report
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
