import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import App from './App.tsx';
import Layout from './pages/Layout.tsx';

const PersonalityQuiz = lazy(() => import('./pages/PersonalityQuiz.tsx'));
const AdminInsights = lazy(() => import('./pages/AdminInsights.tsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.tsx'));
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <HashRouter>
            <Routes>
              <Route path="" element={<Navigate to="/" replace />} />
              <Route path="/" element={<Layout />}>
                <Route index element={<App />} />
                <Route path="personality" element={<Suspense fallback={<div className="min-h-screen bg-gray-950 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500" /></div>}><PersonalityQuiz /></Suspense>} />
                <Route path="dashboard" element={<Suspense fallback={<div className="min-h-screen bg-gray-950 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500" /></div>}><Dashboard /></Suspense>} />
                <Route path="admin-insights" element={<Suspense fallback={<div className="min-h-screen bg-gray-950 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500" /></div>}><AdminInsights /></Suspense>} />
              </Route>
            </Routes>
          </HashRouter>
        </AuthProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  </StrictMode>
);
