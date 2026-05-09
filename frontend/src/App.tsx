import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { RoleSelection } from './pages/RoleSelection';
import { Layout } from './components/Layout';

import { DocumentUpload } from './pages/DocumentUpload';

import { Students } from './pages/Students';
import { AcademicDashboard } from './pages/AcademicDashboard';
import { AttendanceScheduling } from './pages/AttendanceScheduling';

import { Notes } from './pages/Notes';
import { StudentDashboard } from './pages/StudentDashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<RoleSelection />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />

        {/* Protected Routes Wrapper (mocked for now) */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/students" element={<Students />} />
          <Route path="/academics" element={<AcademicDashboard />} />
          <Route path="/upload" element={<DocumentUpload />} />
          <Route path="/attendance" element={<AttendanceScheduling />} />
          <Route path="/notes" element={<Notes />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
