import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TrialsProvider } from './context/TrialsContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { TrialDetailPage } from './pages/TrialDetailPage';
import { DashboardPage } from './pages/DashboardPage';
import { AssistantPage } from './pages/AssistantPage';
import { ContactPage } from './pages/ContactPage';

function AuthLoadingGate() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
        <p className="mt-3 text-sm font-medium text-slate-600">Loading TrialconnectAI...</p>
      </div>
    </div>
  );
}

function PublicSignInRoute() {
  const { user, authReady } = useAuth();
  if (!authReady) return <AuthLoadingGate />;
  if (user) return <Navigate to="/home" replace />;
  return <AuthPage />;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, authReady } = useAuth();
  if (!authReady) return <AuthLoadingGate />;
  if (!user) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <TrialsProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<PublicSignInRoute />} />
              <Route
                path="/home"
                element={
                  <ProtectedRoute>
                    <HomePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/search"
                element={
                  <ProtectedRoute>
                    <SearchPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trials/:nctId"
                element={
                  <ProtectedRoute>
                    <TrialDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/assistant"
                element={
                  <ProtectedRoute>
                    <AssistantPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/contact"
                element={
                  <ProtectedRoute>
                    <ContactPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </TrialsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
