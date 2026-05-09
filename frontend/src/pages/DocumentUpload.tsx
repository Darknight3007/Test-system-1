import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, File, X, CheckCircle2, Loader2, BrainCircuit } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api';

export const DocumentUpload = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles(Array.from(e.target.files));
    }
  };

  const removeFile = (idx: number) => {
    const newFiles = [...files];
    newFiles.splice(idx, 1);
    setFiles(newFiles);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setIsUploading(true);
    try {
      // Mocking the upload loop, in reality we'd send FormData per file
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);
        await api.post('/upload/document', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      }
      setUploadComplete(true);
    } catch (error) {
      console.error("Failed to upload files:", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Upload Reports</h1>
        <p className="text-slate-400 mt-1">Upload student academic reports, behavioral logs, or IEPs for AI analysis.</p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8"
      >
        <div 
          className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
            isDragging 
              ? 'border-green-500 bg-green-500/10' 
              : 'border-slate-600 hover:border-slate-500 hover:bg-[#0f172a]/50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <UploadCloud className={`w-16 h-16 mx-auto mb-4 ${isDragging ? 'text-green-400' : 'text-slate-400'}`} />
          <h3 className="text-xl font-semibold text-white mb-2">Drag and drop your files here</h3>
          <p className="text-slate-400 mb-6">Supports PDF, DOCX, CSV, TXT (up to 20MB)</p>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl border border-white/5 transition-colors"
          >
            Browse Files
          </button>
          <input 
            type="file" 
            multiple 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept=".pdf,.doc,.docx,.txt,.csv"
          />
        </div>

        {files.length > 0 && (
          <div className="mt-8">
            <h4 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-4">Selected Files</h4>
            <div className="space-y-3 mb-6">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-[#0f172a] border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-slate-800 rounded-lg">
                      {file.name.endsWith('.pdf') ? <FileText className="w-6 h-6 text-red-400" /> : <File className="w-6 h-6 text-blue-400" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{file.name}</p>
                      <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                  {!isUploading && !uploadComplete && (
                    <button onClick={() => removeFile(idx)} className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                  )}
                  {uploadComplete && <CheckCircle2 className="w-6 h-6 text-green-500" />}
                </div>
              ))}
            </div>

            {!uploadComplete ? (
              <button 
                onClick={handleUpload}
                disabled={isUploading}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-green-500 hover:bg-green-400 text-slate-900 font-semibold rounded-xl transition-all shadow-[0_0_15px_rgba(34,197,94,0.2)] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Uploading & Analyzing...
                  </>
                ) : (
                  <>
                    <BrainCircuit className="w-5 h-5" />
                    Upload and Analyze with AI
                  </>
                )}
              </button>
            ) : (
              <div className="w-full p-6 bg-green-500/10 border border-green-500/20 rounded-xl text-center">
                <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-3" />
                <h3 className="text-xl font-bold text-white mb-2">Analysis Complete</h3>
                <p className="text-slate-400 mb-6">The AI has processed your documents and generated insights.</p>
                <button className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl border border-white/5 transition-colors">
                  View Results
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};
