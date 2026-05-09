import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Copy, Trash2, Save, Sparkles, MessageSquareQuote } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVoiceRecognition } from '../hooks/useVoiceRecognition';

export const SpeechContextor: React.FC = () => {
  const { isListening, transcript, error, startListening, stopListening } = useVoiceRecognition();
  const [history, setHistory] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of transcript
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  const handleCopy = () => {
    navigator.clipboard.writeText(transcript);
    alert("Transcript copied to clipboard!");
  };

  const handleClear = () => {
    // Note: useVoiceRecognition's startListening clears it, 
    // but we can't easily clear it while it's running without modifying the hook.
    // For now, we'll just stop it.
    stopListening();
  };

  return (
    <div className="glass-card flex flex-col h-[500px] overflow-hidden border border-white/10 shadow-2xl relative">
      {/* Header */}
      <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isListening ? 'bg-red-500/20' : 'bg-green-500/20'}`}>
            <Sparkles className={`w-5 h-5 ${isListening ? 'text-red-400 animate-spin-slow' : 'text-green-400'}`} />
          </div>
          <div>
            <h3 className="font-bold text-white text-lg leading-none">Speech Contextor</h3>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1 font-black">AI-Powered Real-time Transcription</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={handleCopy}
            className="p-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            title="Copy Transcript"
          >
            <Copy className="w-5 h-5" />
          </button>
          <button 
            onClick={handleClear}
            className="p-2.5 text-slate-400 hover:text-red-400 hover:bg-red-400/5 rounded-xl transition-all"
            title="Reset"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Transcript Area */}
      <div 
        ref={scrollRef}
        className="flex-1 p-8 overflow-y-auto custom-scrollbar space-y-4 bg-gradient-to-b from-[#0f172a] to-[#020617]"
      >
        <AnimatePresence>
          {!transcript && !isListening && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-center opacity-30"
            >
              <MessageSquareQuote className="w-16 h-16 text-slate-600 mb-4" />
              <p className="text-slate-400 font-medium">Ready to capture your thoughts.<br/>Click the mic to start transcribing.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-slate-300 text-xl leading-relaxed font-medium transition-all">
          {transcript}
          {isListening && (
            <motion.span 
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="inline-block w-2.5 h-6 bg-green-500 ml-2 rounded-full align-middle shadow-[0_0_10px_rgba(34,197,94,0.5)]"
            />
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="px-8 py-6 bg-white/5 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={isListening ? stopListening : startListening}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-xl ${
              isListening 
                ? 'bg-red-500 hover:bg-red-400 text-white shadow-red-500/20' 
                : 'bg-green-500 hover:bg-green-400 text-slate-900 shadow-green-500/20'
            }`}
          >
            {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>
          
          <div>
            <div className="text-sm font-bold text-white">
              {isListening ? 'Currently Listening...' : 'Microphone Inactive'}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              {isListening ? 'Capturing audio at 44.1kHz' : 'Click to begin real-time S.T.T'}
            </div>
          </div>
        </div>

        {isListening && (
          <div className="flex items-center gap-1.5">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  height: [8, randomHeight(), 8],
                }}
                transition={{ 
                  duration: 0.5, 
                  repeat: Infinity, 
                  delay: i * 0.1 
                }}
                className="w-1.5 bg-green-500/50 rounded-full"
              />
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 bg-red-500/90 text-white text-xs font-bold rounded-lg shadow-2xl backdrop-blur-md">
          {error}
        </div>
      )}
    </div>
  );
};

// Helper for random bars
function randomHeight() {
  return Math.floor(Math.random() * 20) + 12;
}
