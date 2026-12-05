import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const username = localStorage.getItem('dg_username');
  const avatar = localStorage.getItem('dg_avatar');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  function handleLogout() {
    localStorage.clear();
    navigate('/login');
  }

  const isReposActive = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/repo');
  const isDocsActive = location.pathname === '/docs';

  return (
    <header className="w-full bg-[#fafbfc] border-b border-[#26251e]/10">
      <div className="w-full max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-16 py-4 flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <Link to="/" className="flex items-center gap-2.5 no-underline group min-h-[44px]">
          <div className="w-9 h-9 rounded-full bg-[#26251e] flex items-center justify-center transition-transform duration-150 group-hover:scale-105">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#dfdedb" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <span className="font-bold text-xl tracking-tight text-[#26251e]">
            deployguard
          </span>
        </Link>

        {/* Right: Clean Contiant-style links + pill + dark button */}
        <div className="hidden md:flex items-center gap-5">
          <Link
            to="/dashboard"
            aria-current={isReposActive ? 'page' : undefined}
            className="dg-nav-link text-sm"
          >
            Dashboard
          </Link>

          <Link
            to="/docs"
            aria-current={isDocsActive ? 'page' : undefined}
            className="inline-flex items-center gap-2 px-4 min-h-[40px] rounded-full border border-[#26251e]/18 bg-white/80 hover:bg-white text-sm font-medium text-[#26251e] transition-colors"
          >
            <span>Docs</span>
          </Link>

          {username ? (
            <div className="flex items-center gap-3">
              {avatar && (
                <img
                  src={avatar}
                  alt={username}
                  className="w-7 h-7 rounded-full border border-[#26251e]/15"
                />
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="dg-btn dg-btn-dark text-sm px-5 min-h-[40px]"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link to="/login" className="dg-btn dg-btn-dark text-sm px-6 min-h-[40px]">
              Log in
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((p) => !p)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden dg-btn dg-btn-secondary px-3 min-h-[40px] text-xs"
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden px-6 pb-5 space-y-2 border-t border-[#26251e]/10 bg-[#f5f4f1]"
          >
            <Link to="/dashboard" className="block py-2.5 text-base font-medium text-[#26251e]">
              Dashboard
            </Link>
            <Link to="/docs" className="block py-2.5 text-base font-medium text-[#26251e]">
              Documentation
            </Link>
            <div className="pt-2">
              {username ? (
                <button type="button" onClick={handleLogout} className="dg-btn dg-btn-dark w-full">
                  Sign out ({username})
                </button>
              ) : (
                <Link to="/login" className="dg-btn dg-btn-dark w-full">
                  Log in
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
