import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RepoDetail from './pages/RepoDetail';
import Settings from './pages/Settings';
import AuthCallback from './pages/AuthCallback';
import Docs from './pages/Docs';
import Navbar from './components/Navbar';
import './index.css';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('dg_token');
  return token ? children : <Navigate to="/login" replace />;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="w-full"
      >
        <Routes location={location}>
          <Route path="/docs" element={<Docs />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/repo/:owner/:name" element={<PrivateRoute><RepoDetail /></PrivateRoute>} />
          <Route path="/repo/:owner/:name/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route
          path="/*"
          element={
            <div className="min-h-screen flex flex-col dg-canvas">
              <Navbar />
              <main className="flex-1 w-full max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-16 pt-8 pb-16">
                <AnimatedRoutes />
              </main>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
