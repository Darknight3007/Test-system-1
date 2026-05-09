import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { Layout } from './components/Layout';

import { DocumentUpload } from './pages/DocumentUpload';
import { VoiceIntelligence } from './pages/VoiceIntelligence';
import { Students } from './pages/Students';
import { AcademicDashboard } from './pages/AcademicDashboard';
import { AttendanceScheduling } from './pages/AttendanceScheduling';
import { LiveSessions } from './pages/LiveSessions';

// Placeholders for other pages
const Login = () => <div className="text-white text-2xl font-bold">Login Page</div>;

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        {/* Protected Routes Wrapper (mocked for now) */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/students" element={<Students />} />
          <Route path="/academics" element={<AcademicDashboard />} />
          <Route path="/upload" element={<DocumentUpload />} />
          <Route path="/voice" element={<VoiceIntelligence />} />
          <Route path="/live" element={<LiveSessions />} />
          <Route path="/attendance" element={<AttendanceScheduling />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
