import React, { useState, useEffect } from 'react';
import { Mic, Square, Loader2, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import { useVoiceRecognition } from '../hooks/useVoiceRecognition';
import { VoiceVisualizer } from '../components/VoiceVisualizer';

export const VoiceIntelligence = () => {
  const { isListening, transcript, error: voiceError, startListening, stopListening } = useVoiceRecognition();
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await api.get('/students/');
        setStudents(response.data);
      } catch (error) {
        console.error("Failed to fetch students:", error);
      }
    };
    fetchStudents();
  }, []);

  const handleToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      setResult(null);
      startListening();
    }
  };

  const handleAnalyze = async () => {
    if (!transcript) return;
    
    setIsProcessing(true);
    try {
      const response = await api.post('/ai/analyze-student', { 
        type: 'voice',
        text_content: transcript 
      });
      setResult({
        transcript,
        ...response.data
      });
    } catch (error) {
      console.error("Failed to analyze voice:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    setSaveStatus('saving');
    try {
      await api.post('/ai/save-voice-note', {
        student_id: selectedStudentId ? parseInt(selectedStudentId) : null,
        transcript: result.transcript,
        ai_insights: JSON.stringify({
          insights: result.insights,
          recommendations: result.recommendations
        })
      });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      console.error("Failed to save voice note:", error);
      setSaveStatus('idle');
      alert("Failed to save voice note to database.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-4">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            Voice Intelligence
          </h1>
          <p className="text-slate-400 mt-2 text-lg">Real-time student observation analysis powered by Gemini AI.</p>
        </div>
        <div className="flex items-center gap-4">
          <select 
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="px-4 py-3 bg-[#0f172a] border border-white/10 rounded-xl text-white focus:outline-none focus:border-green-500 min-w-[200px]"
          >
            <option value="">Select Student (Optional)</option>
            {students.map(s => (
              <option key={s.id} value={s.id}>{s.roll_number} - {s.name}</option>
            ))}
          </select>
          {transcript && !isListening && !result && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleAnalyze}
              className="px-8 py-3 bg-green-500 hover:bg-green-400 text-slate-900 font-bold rounded-xl transition-all shadow-lg shadow-green-500/20 flex items-center gap-2"
            >
              <Loader2 className={`w-5 h-5 ${isProcessing ? 'animate-spin' : 'hidden'}`} />
              {isProcessing ? 'AI Analyzing...' : 'Run AI Analysis'}
            </motion.button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Recording Section */}
        <div className="lg:col-span-5 space-y-6">
          <motion.div 
            className="glass-card p-8 flex flex-col items-center justify-center min-h-[450px] relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500/50 via-red-500/50 to-green-500/50 opacity-30"></div>
            
            <div className="relative mb-10">
              <AnimatePresence>
                {isListening && (
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    className="absolute inset-[-20px] rounded-full border-2 border-red-500/30 animate-pulse"
                  ></motion.div>
                )}
              </AnimatePresence>
              
              <button 
                onClick={handleToggle}
                className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center transition-all duration-500 ${
                  isListening 
                    ? 'bg-red-500 hover:bg-red-400 shadow-[0_0_50px_rgba(239,68,68,0.4)] text-white' 
                    : 'bg-green-500 hover:bg-green-400 shadow-[0_0_50px_rgba(34,197,94,0.3)] text-slate-900'
                }`}
              >
                {isListening ? (
                  <Square className="w-12 h-12" fill="currentColor" />
                ) : (
                  <Mic className="w-12 h-12" />
                )}
              </button>
            </div>

            <h3 className="text-2xl font-bold text-white mb-3">
              {isListening ? 'Listening...' : 'Ready to Record'}
            </h3>
            
            <div className="w-full max-w-sm">
              <VoiceVisualizer isListening={isListening} />
            </div>

            {voiceError && (
              <div className="mt-4 flex items-center gap-2 text-red-400 bg-red-400/10 px-4 py-2 rounded-lg border border-red-400/20">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm font-medium">{voiceError}</span>
              </div>
            )}

            <p className="text-slate-400 mt-6 text-center leading-relaxed">
              {isListening 
                ? 'Your speech is being transcribed in real-time. Speak clearly.' 
                : 'Capture teacher observations during or after class for instant behavioral insights.'}
            </p>
          </motion.div>
        </div>

        {/* Live Transcript & Result Section */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card p-8 min-h-[450px] flex flex-col">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <div className="w-2 h-8 bg-green-500 rounded-full"></div>
              {result ? 'AI Analysis Result' : 'Live Transcription'}
            </h3>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <AnimatePresence mode="wait">
                {isProcessing ? (
                  <motion.div 
                    key="processing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12"
                  >
                    <div className="relative">
                      <Loader2 className="w-16 h-16 text-green-400 animate-spin" />
                      <div className="absolute inset-0 blur-xl bg-green-400/20 animate-pulse"></div>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">Gemini AI is Thinking</h3>
                      <p className="text-slate-400 mt-2">Correlating speech patterns with behavioral data...</p>
                    </div>
                  </motion.div>
                ) : result ? (
                  <motion.div 
                    key="result"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-8"
                  >
                    <div className="bg-[#0f172a] p-6 rounded-2xl border border-white/5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-2 opacity-10">
                        <Mic className="w-12 h-12" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Verified Transcript</h4>
                      <p className="text-slate-300 text-lg leading-relaxed italic">"{result.transcript}"</p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-red-400"></div>
                          Behavioral Insights
                        </h4>
                        <ul className="space-y-3">
                          {result.insights.map((insight: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-3 text-slate-300 bg-white/5 p-3 rounded-xl border border-white/5">
                              <CheckCircle2 className="w-4 h-4 text-green-400 mt-1 flex-shrink-0" />
                              <span className="text-sm">{insight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-400"></div>
                          AI Recommendations
                        </h4>
                        <ul className="space-y-3">
                          {result.recommendations.map((rec: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-3 text-slate-300 bg-green-500/5 p-3 rounded-xl border border-green-500/10">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-2 flex-shrink-0"></span>
                              <span className="text-sm">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-white/10 flex justify-end items-center">
                      <button 
                        onClick={handleSave}
                        disabled={saveStatus !== 'idle'}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all ${
                          saveStatus === 'saved' ? 'bg-green-500 text-slate-900' : 'bg-white/10 hover:bg-white/20 text-white'
                        }`}
                      >
                        {saveStatus === 'saving' ? <Loader2 className="w-4 h-4 animate-spin" /> : 
                         saveStatus === 'saved' ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                        {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Saved' : 'Save to Profile'}
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="transcript"
                    className="relative"
                  >
                    {!transcript && !isListening && (
                      <div className="flex flex-col items-center justify-center py-24 text-slate-600 opacity-50">
                        <Mic className="w-16 h-16 mb-4" />
                        <p>Awaiting audio input for transcription...</p>
                      </div>
                    )}
                    <div className="text-slate-300 text-xl leading-relaxed whitespace-pre-wrap font-medium">
                      {transcript}
                      {isListening && (
                        <span className="inline-block w-2 h-6 bg-green-500 ml-1 animate-pulse align-middle"></span>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
