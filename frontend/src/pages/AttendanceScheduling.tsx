import React, { useState, useEffect, useMemo } from 'react';
import { Calendar as CalendarIcon, Check, X, Loader2, User as UserIcon, Mic, MicOff, Filter, ArrowRight, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import { useVoiceRecognition } from '../hooks/useVoiceRecognition';

export const AttendanceScheduling = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Filters
  const [gradeFilter, setGradeFilter] = useState('10th');
  const [sectionFilter, setSectionFilter] = useState('A');

  // Voice Recognition
  const { isListening, transcript, startListening, stopListening } = useVoiceRecognition();
  const [lastAction, setLastAction] = useState<string>('');

  // Filter Options
  const [gradeOptions, setGradeOptions] = useState<string[]>([]);
  const [sectionOptions, setSectionOptions] = useState<string[]>([]);

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const response = await api.get('/students/filters');
        setGradeOptions(response.data.grades);
        setSectionOptions(response.data.sections);
        if (response.data.grades.length > 0) setGradeFilter(response.data.grades[0]);
        if (response.data.sections.length > 0) setSectionFilter(response.data.sections[0]);
      } catch (error) {
        console.error("Failed to fetch filters:", error);
      }
    };
    fetchFilters();
  }, []);

  useEffect(() => {
    const fetchStudents = async () => {
      if (!gradeFilter || !sectionFilter) return;
      setLoading(true);
      try {
        const response = await api.get('/students/', {
          params: { grade: gradeFilter, section: sectionFilter }
        });
        setStudents(response.data);
        
        // Initialize attendance state (all Present by default)
        const initialAttendance: Record<number, string> = {};
        response.data.forEach((s: any) => {
          initialAttendance[s.id] = 'Present';
        });
        setAttendance(initialAttendance);
      } catch (error) {
        console.error("Failed to fetch students:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [gradeFilter, sectionFilter]);

  const filteredStudents = students; // Already filtered by backend

  // Voice Command Parsing
  useEffect(() => {
    if (transcript) {
      const lowerTranscript = transcript.toLowerCase();
      
      // Pattern 1: Range Marking (e.g., "roll number 20 to 30 present")
      const rangeMatch = lowerTranscript.match(/(?:roll|rule|role)?\s*(?:num|number)?\s*(\d+)\s*to\s*(\d+)\s*(present|absent|late)/i);
      if (rangeMatch) {
        const start = parseInt(rangeMatch[1]);
        const end = parseInt(rangeMatch[2]);
        const status = rangeMatch[3].charAt(0).toUpperCase() + rangeMatch[3].slice(1);
        
        setAttendance(prev => {
          const next = { ...prev };
          filteredStudents.forEach(s => {
            const rollNum = parseInt(s.roll_number.replace(/\D/g, ''));
            if (rollNum >= start && rollNum <= end) {
              next[s.id] = status;
            }
          });
          return next;
        });
        setLastAction(`Marked Roll ${start} to ${end} as ${status}`);
      }

      // Pattern 2: Single Marking
      const singleMatch = lowerTranscript.match(/(?:roll|rule|role)?\s*(?:num|number)?\s*(\d+)\s*(present|absent|late)/i);
      if (singleMatch && !lowerTranscript.includes('to')) {
        const num = parseInt(singleMatch[1]);
        const status = singleMatch[2].charAt(0).toUpperCase() + singleMatch[2].slice(1);
        const student = filteredStudents.find(s => parseInt(s.roll_number.replace(/\D/g, '')) === num);
        if (student) {
          setAttendance(prev => ({ ...prev, [student.id]: status }));
          setLastAction(`Marked Roll ${num} as ${status}`);
        }
      }

      // Pattern 3: Global
      if (lowerTranscript.includes('all present')) {
        setAttendance(prev => {
          const next = { ...prev };
          filteredStudents.forEach(s => { next[s.id] = 'Present'; });
          return next;
        });
        setLastAction('Marked all students as Present');
      }
    }
  }, [transcript, filteredStudents]);

  const handleStatusChange = (studentId: number, status: string) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSaveAttendance = async () => {
    setIsSubmitting(true);
    try {
      const promises = Object.entries(attendance).map(([studentId, status]) => 
        api.post('/attendance/mark', {
          student_id: parseInt(studentId),
          status: status,
          date: selectedDate,
          schedule_id: 1 
        })
      );
      await Promise.all(promises);
      alert("Attendance records synced with production database!");
    } catch (error) {
      console.error("Failed to mark attendance:", error);
      alert("Error marking attendance.");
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
        className="flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Attendance Intelligence
          </h1>
          <p className="text-slate-400 mt-2 text-lg italic flex items-center gap-2">
            <Mic className="w-4 h-4 text-green-400" />
            Voice-enabled student tracking system active.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative group">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-500">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-[#0f172a] border border-white/10 text-white pl-10 pr-4 py-3 rounded-2xl focus:outline-none focus:border-green-500 transition-all font-bold"
            />
          </div>

          <button 
            onClick={handleSaveAttendance}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-8 py-3.5 bg-green-500 hover:bg-green-400 text-slate-900 font-black rounded-2xl transition-all shadow-xl shadow-green-500/20 disabled:opacity-50 active:scale-95"
          >
            {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Sync with DB'}
          </button>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Voice & Controls */}
        <div className="lg:col-span-4 space-y-6">
          <motion.div 
            className="glass-card p-8 border border-white/5 relative overflow-hidden h-full"
            whileHover={{ scale: 1.01 }}
          >
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <Mic className="w-5 h-5 text-green-400" />
                Voice Assistant
              </h3>
              <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-slate-700'}`}></div>
            </div>

            <div className="space-y-6">
              <div className="bg-black/40 p-6 rounded-3xl min-h-[120px] border border-white/5 flex flex-col justify-center text-center relative overflow-hidden">
                <AnimatePresence mode="wait">
                  {lastAction && (
                    <motion.div 
                      key={lastAction}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[10px] font-black text-green-400 uppercase tracking-widest bg-green-400/10 px-2 py-0.5 rounded-full border border-green-400/20"
                    >
                      <Check className="w-2.5 h-2.5" />
                      Command Executed
                    </motion.div>
                  )}
                </AnimatePresence>
                <p className="text-slate-400 text-sm italic">
                  {transcript || '"Roll number 2024001 to 2024010 present"'}
                </p>
                {lastAction && (
                  <p className="mt-4 text-green-400 font-bold text-base animate-pulse">
                    {lastAction}
                  </p>
                )}
              </div>

              <button 
                onClick={isListening ? stopListening : startListening}
                className={`w-full py-5 rounded-3xl flex items-center justify-center gap-4 font-black text-lg transition-all shadow-2xl ${
                  isListening ? 'bg-red-500 text-white' : 'bg-green-500 text-slate-900'
                }`}
              >
                {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                {isListening ? 'Stop Listening' : 'Start Voice Control'}
              </button>

              <div className="p-6 bg-white/5 rounded-3xl space-y-3">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Supported Commands:</h4>
                <ul className="text-xs text-slate-400 space-y-2">
                  <li className="flex items-center gap-2"><ArrowRight className="w-3 h-3 text-green-400" /> "Roll number 1 to 10 present"</li>
                  <li className="flex items-center gap-2"><ArrowRight className="w-3 h-3 text-green-400" /> "Roll number 5 absent"</li>
                  <li className="flex items-center gap-2"><ArrowRight className="w-3 h-3 text-green-400" /> "All present"</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Students Table */}
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-card overflow-hidden border border-white/5 shadow-2xl">
            <div className="px-8 py-6 bg-white/5 border-b border-white/10 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Grade</label>
                  <select value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)} className="bg-black/20 border border-white/10 text-white px-4 py-1.5 rounded-xl text-sm font-bold">
                    {gradeOptions.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Section</label>
                  <select value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)} className="bg-black/20 border border-white/10 text-white px-4 py-1.5 rounded-xl text-sm font-bold">
                    {sectionOptions.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase tracking-widest">
                <History className="w-4 h-4" />
                Records for {selectedDate}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs uppercase bg-[#0f172a]/80 text-slate-500 font-black tracking-widest border-b border-white/10">
                    <th className="px-8 py-5">Student Identity</th>
                    <th className="px-8 py-5 text-center">Mark Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-slate-400">
                            {student.name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-white font-bold">{student.name}</div>
                            <div className="text-[10px] text-green-500 font-mono">Roll: {student.roll_number}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex justify-center gap-3">
                          {['Present', 'Absent', 'Late'].map(status => (
                            <button
                              key={status}
                              onClick={() => handleStatusChange(student.id, status)}
                              className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all border-2 ${
                                attendance[student.id] === status
                                  ? status === 'Present' ? 'bg-green-500/10 text-green-400 border-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.1)]' :
                                    status === 'Absent' ? 'bg-red-500/10 text-red-400 border-red-500/30' :
                                    'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                                  : 'bg-transparent text-slate-600 border-white/5 hover:border-white/10'
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
