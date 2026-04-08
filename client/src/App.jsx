import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import JobMatcher from './pages/JobMatcher';
import ResumeBuilder from './pages/ResumeBuilder';
import InterviewCoach from './pages/InterviewCoach';
import CareerAnalytics from './pages/CareerAnalytics';
import Applications from './pages/Applications';
import Settings from './pages/Settings';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-teal-400 flex items-center justify-center text-2xl animate-pulse">🧠</div>
        <p className="text-white/40 text-sm font-mono">Loading OmIntelligence...</p>
      </div>
    </div>
  );
  return user ? children : <Navigate to="/auth" replace />;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/auth" element={user ? <Navigate to="/" replace /> : <AuthPage />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="analyzer"  element={<ResumeAnalyzer />} />
        <Route path="jobs"      element={<JobMatcher />} />
        <Route path="builder"   element={<ResumeBuilder />} />
        <Route path="interview" element={<InterviewCoach />} />
        <Route path="analytics" element={<CareerAnalytics />} />
        <Route path="applications" element={<Applications />} />
        <Route path="settings"  element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="bg-orbs">
          <AppRoutes />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
