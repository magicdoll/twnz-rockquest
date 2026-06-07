import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import RockDetailPage from './pages/RockDetailPage';
import GamePage from './pages/GamePage';
import MysteryGamePage from './pages/MysteryGamePage';

function ProtectedRoute({ children }) {
  const { student } = useApp();
  return student ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
      <Route path="/rock/:slug" element={<ProtectedRoute><RockDetailPage /></ProtectedRoute>} />
      <Route path="/rock/:slug/game/:gameNumber" element={<ProtectedRoute><GamePage /></ProtectedRoute>} />
      <Route path="/mystery" element={<ProtectedRoute><MysteryGamePage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function AutoFullscreen() {
  useEffect(() => {
    function tryFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    }
    // Try immediately (works if page was opened via user gesture e.g. link click)
    tryFullscreen();
    // Fallback: also try on first user interaction
    document.addEventListener('click', tryFullscreen, { once: true });
    return () => document.removeEventListener('click', tryFullscreen);
  }, []);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AutoFullscreen />
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
