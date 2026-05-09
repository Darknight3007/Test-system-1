import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../api';
import { UploadCloud, FileText, File, X, CheckCircle2, Loader2, Search, Trash2, Download, SortAsc, SortDesc } from 'lucide-react';

interface Note {
  id: string;
  name: string;
  size: string;
  date: string;
  type: string;
}

export const Notes = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [notes, setNotes] = useState<Note[]>([]);

  const fetchNotes = async () => {
    try {
      const response = await api.get('/upload/documents');
      const mappedNotes = response.data.map((file: any) => ({
        id: file.id.toString(),
        name: file.filename,
        size: 'N/A',
        date: file.upload_date.split('T')[0],
        type: file.file_type.split('/').pop() || 'file'
      }));
      setNotes(mappedNotes);
    } catch (error) {
      console.error("Failed to fetch notes:", error);
    }
  };

  useEffect(() => {
    fetchNotes();
    const interval = setInterval(fetchNotes, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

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
      setTimeout(() => {
        setUploadComplete(false);
        setFiles([]);
      }, 2000);
      fetchNotes(); // Refresh list after upload
    } catch (error) {
      console.error("Failed to upload files:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(note => note.id !== id));
  };

  const filteredNotes = notes
    .filter(note => note.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Study Notes & Material</h1>
        <p className="text-slate-400 mt-1">Upload and manage notes for your students.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Section */}
        <div className="lg:col-span-1">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 sticky top-8"
          >
            <h2 className="text-xl font-semibold text-white mb-4">Upload New Notes</h2>
            <div 
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-300 ${
                isDragging 
                  ? 'border-green-500 bg-green-500/10' 
                  : 'border-slate-600 hover:border-slate-500 hover:bg-[#0f172a]/50'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <UploadCloud className={`w-12 h-12 mx-auto mb-3 ${isDragging ? 'text-green-400' : 'text-slate-400'}`} />
              <p className="text-sm text-slate-400 mb-4">Drag and drop or browse files</p>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-xl border border-white/5 transition-colors"
              >
                Browse
              </button>
              <input 
                type="file" 
                multiple 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".pdf,.doc,.docx,.txt"
              />
            </div>

            {files.length > 0 && (
              <div className="mt-6">
                <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Selected Files</h4>
                <div className="space-y-2 mb-4">
                  {files.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-[#0f172a] border border-white/5">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <FileText className="w-5 h-5 text-green-400 flex-shrink-0" />
                        <p className="text-xs font-medium text-white truncate">{file.name}</p>
                      </div>
                      <button onClick={() => removeFile(idx)} className="p-1 text-slate-500 hover:text-red-400 rounded-lg">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-500 hover:bg-green-400 text-slate-900 font-semibold rounded-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : uploadComplete ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Done!
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-4 h-4" />
                      Upload Notes
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Notes List Section */}
        <div className="lg:col-span-2">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-semibold text-white">Stored Notes</h2>
              
              <div className="flex items-center gap-3">
                {/* Search */}
                <div className="relative flex-1 md:flex-initial">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search notes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full md:w-64 pl-10 pr-4 py-2 bg-[#0f172a] border border-white/5 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-green-500/50 transition-colors"
                  />
                </div>
                
                {/* Sort */}
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="p-2 bg-[#0f172a] border border-white/5 rounded-xl text-slate-400 hover:text-white transition-colors"
                  title={sortOrder === 'asc' ? 'Sort Descending' : 'Sort Ascending'}
                >
                  {sortOrder === 'asc' ? <SortAsc className="w-5 h-5" /> : <SortDesc className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {filteredNotes.length > 0 ? (
                filteredNotes.map((note) => (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center justify-between p-4 rounded-xl bg-[#0f172a]/50 border border-white/5 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center gap-4 overflow-hidden">
                      <div className={`p-3 rounded-xl ${
                        note.type === 'pdf' ? 'bg-red-500/10 text-red-400' : 
                        note.type === 'doc' || note.type === 'docx' ? 'bg-blue-500/10 text-blue-400' : 
                        'bg-slate-700/50 text-slate-400'
                      }`}>
                        <FileText className="w-6 h-6" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-medium text-white truncate">{note.name}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-slate-500">{note.size}</span>
                          <span className="text-xs text-slate-500">•</span>
                          <span className="text-xs text-slate-500">{note.date}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                        <Download className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteNote(note.id)}
                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No notes found</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Notes;
