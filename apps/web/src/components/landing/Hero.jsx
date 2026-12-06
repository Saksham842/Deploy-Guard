import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import GsapMagnetic from '../ui/GsapMagnetic';

const HEADLINES = [
  'Ship faster',
  'Zero bloat',
  'No N+1 SQL',
  'Fast APIs',
];

const STACK_LOGOS = [
  {
    name: 'Vite',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M21 3L12 21L3 3L12 7L21 3Z" fill="#2456d6" />
        <path d="M15.5 3L11.5 13L13.5 13L10.5 20L18 8.5L14.5 8.5L15.5 3Z" fill="#f59e0b" />
      </svg>
    ),
  },
  {
    name: 'Next.js',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#26251e" />
        <path d="M8.5 16V8L16.5 17.5M15.5 8V13" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Webpack',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2L20.66 7V17L12 22L3.34 17V7L12 2Z" stroke="#0891b2" strokeWidth="2" fill="#e0f2fe" />
        <path d="M12 7L16.33 9.5V14.5L12 17L7.67 14.5V9.5L12 7Z" fill="#0891b2" />
      </svg>
    ),
  },
  {
    name: 'PostgreSQL',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <ellipse cx="12" cy="6.5" rx="7" ry="3.5" fill="#2456d6" />
        <path d="M5 6.5V17.5C5 19.43 8.13 21 12 21C15.87 21 19 19.43 19 17.5V6.5" stroke="#2456d6" strokeWidth="2" />
        <path d="M5 12C5 13.93 8.13 15.5 12 15.5C15.87 15.5 19 13.93 19 12" stroke="#2456d6" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    name: 'GitHub Actions',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="#26251e" aria-hidden="true">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
      </svg>
    ),
  },
  {
    name: 'Groq AI',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" fill="#0fa86e" />
        <path d="M12 7L14.5 11.5L19 12L14.5 12.5L12 17L9.5 12.5L5 12L9.5 11.5L12 7Z" fill="#ffffff" />
      </svg>
    ),
  },
  {
    name: 'TypeScript',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="3" fill="#2456d6" />
        <path d="M7 10H13M10 10V17M14.5 16.5C15 17 16 17.2 17 17C18 16.8 18.5 16 18.2 15.2C17.9 14.5 16.5 14.2 15.5 13.8C14.7 13.5 14.5 12.6 15.1 12C15.8 11.3 17.2 11.4 18 12" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function ContiantHero({ onLogin }) {
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const [prPassed, setPrPassed] = useState(false);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const heroRef = useRef(null);
  const underlineRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeadlineIndex((prev) => (prev + 1) % HEADLINES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const validCards = cardsRef.current.filter(Boolean);
      if (validCards.length) {
        gsap.fromTo(
          validCards,
          { opacity: 0, scale: 0.9, y: 20 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.12,
            ease: 'power3.out',
            delay: 0.15,
          }
        );
      }

      if (underlineRef.current) {
        const paths = underlineRef.current.querySelectorAll('path');
        paths.forEach((p, idx) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(p, {
            strokeDashoffset: 0,
            duration: 0.75,
            delay: 0.45 + idx * 0.14,
            ease: 'power2.out',
          });
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e) => {
    if (!heroRef.current || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const y = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setMouseOffset({ x: x * 10, y: y * 10 });
  };

  return (
    <header
      id="top"
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setMouseOffset({ x: 0, y: 0 })}
      className="relative bg-[#fafbfc] text-[#26251e] min-h-[100svh] flex flex-col justify-between overflow-hidden"
    >
      {/* ── Contiant Top Bar ───────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-40 w-full max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-16 pt-5 pb-3 flex items-center justify-between"
      >
        <Link to="/" className="flex items-center gap-2.5 no-underline group min-h-[44px]">
          <div className="w-9 h-9 rounded-full bg-[#26251e] flex items-center justify-center transition-transform duration-150 group-hover:scale-105">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#dfdedb" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <span className="font-bold text-2xl tracking-tight text-[#26251e]">
            deployguard
          </span>
        </Link>

        {/* Desktop Right Nav: GitHub only */}
        <div className="hidden md:flex items-center gap-6">
          <button type="button" onClick={onLogin} className="dg-btn dg-btn-dark text-sm px-6 min-h-[40px]">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span>GitHub</span>
          </button>
        </div>

        {/* Mobile Menu Button (390px) */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          className="md:hidden dg-btn dg-btn-secondary px-3 text-xs"
        >
          {mobileMenuOpen ? 'Close' : 'Menu'}
        </button>
      </motion.div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden relative z-30 mx-6 mb-4 p-4 dg-card space-y-2"
          >
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 text-base font-medium text-[#26251e]">Product</a>
            <a href="#developers" onClick={() => setMobileMenuOpen(false)} className="block py-2.5 text-base font-medium text-[#26251e]">Developers</a>
            <div className="pt-2">
              <button type="button" onClick={onLogin} className="dg-btn dg-btn-primary w-full">Get started</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Hero Split (Larger Contiant Proportions) ────────── */}
      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-16 py-6 lg:py-8 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">

          {/* Left Column: Larger Rotating H1 + Double-Stroke Underline + Single Primary CTA */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 space-y-6"
          >
            <h1 className="text-[42px] sm:text-[52px] lg:text-[58px] font-normal leading-[1.08] tracking-[-0.04em] text-[#26251e]">
              <span className="block h-[50px] sm:h-[60px] lg:h-[66px] overflow-hidden relative">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={headlineIndex}
                    initial={{ y: 32, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -32, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="block font-normal text-[#26251e] whitespace-nowrap"
                  >
                    {HEADLINES[headlineIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="block font-normal mt-0.5 whitespace-nowrap">
                with{' '}
                <span className="relative inline-block font-medium">
                  DeployGuard
                  <svg
                    ref={underlineRef}
                    className="absolute -bottom-2.5 left-0 w-full h-[14px] overflow-visible pointer-events-none"
                    viewBox="0 0 360 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M 2 7 C 95 2, 250 1, 358 6" stroke="#2456d6" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M 20 12 C 120 8, 260 7, 342 11" stroke="#2456d6" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
                  </svg>
                </span>
              </span>
            </h1>

            <p className="text-base sm:text-[18px] text-[#5a5850] max-w-[460px] leading-[1.6]">
              Catch bundle bloat, N+1 SQL queries, and p95 latency spikes on every pull request—blocked in 60 seconds with Groq AI diagnostics.
            </p>

            <div className="pt-1">
              <GsapMagnetic strength={0.2}>
                <button
                  type="button"
                  onClick={onLogin}
                  className="dg-btn dg-btn-primary w-full sm:w-auto px-8 min-h-[52px] text-base shadow-[0_14px_30px_-8px_rgba(36,86,214,0.45)]"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  <span>GitHub</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
              </GsapMagnetic>
            </div>
          </motion.div>

          {/* Right Column: Evenly Centered 3D Tilted Isometric 5-Card Flow */}
          <div
            className="lg:col-span-7 lg:col-start-6 relative min-h-[440px] sm:min-h-[490px] flex items-center justify-center"
            style={{
              transform: `perspective(1100px) rotateY(-14deg) rotateX(6deg) rotateZ(1deg) scale(0.86) translate3d(${mouseOffset.x}px, ${mouseOffset.y}px, 0)`,
              transformOrigin: 'center center',
              transformStyle: 'preserve-3d',
              transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* 5 Spaced Isometric Cards + Matched SVG Connectors */}
            <div className="relative z-10 w-full max-w-[630px] grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-0 sm:h-[530px]">
              {/* Dashed Bezier Connectors + Traveling Pulses (z-20 so never hidden behind card shadows) */}
              <svg
                className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
                viewBox="0 0 630 530"
                fill="none"
                aria-hidden="true"
              >
                {/* Card 1 -> Card 2 */}
                <path d="M 162 110 C 175 110, 180 95, 192 95" stroke="#2456d6" strokeWidth="2.4" strokeDasharray="5 5" className="dg-flow-line" opacity="0.9" />
                <circle r="4.5" fill="#2456d6">
                  <animateMotion path="M 162 110 C 175 110, 180 95, 192 95" dur="1.6s" repeatCount="indefinite" />
                </circle>

                {/* Card 2 -> Card 3 */}
                <path d="M 412 105 C 445 105, 470 115, 480 132" stroke="#2456d6" strokeWidth="2.4" strokeDasharray="5 5" className="dg-flow-line" opacity="0.9" />
                <circle r="4.5" fill="#0891b2">
                  <animateMotion path="M 412 105 C 445 105, 470 115, 480 132" dur="1.8s" repeatCount="indefinite" />
                </circle>

                {/* Card 3 -> Card 4 */}
                <path d="M 495 270 C 460 335, 360 355, 275 365" stroke="#2456d6" strokeWidth="2.4" strokeDasharray="6 6" className="dg-flow-line" opacity="0.9" />
                <circle r="4.5" fill="#2456d6">
                  <animateMotion path="M 495 270 C 460 335, 360 355, 275 365" dur="2.2s" repeatCount="indefinite" />
                </circle>

                {/* Card 4 -> Card 5 */}
                <path d="M 275 445 C 295 445, 310 445, 325 445" stroke="#0fa86e" strokeWidth="2.4" strokeDasharray="5 5" className="dg-flow-line" opacity="0.95" />
                <circle r="4.5" fill="#0fa86e">
                  <animateMotion path="M 275 445 C 295 445, 310 445, 325 445" dur="1.6s" repeatCount="indefinite" />
                </circle>
              </svg>
              {/* Card 1: Developer Portrait Card */}
              <div
                ref={(el) => (cardsRef.current[0] = el)}
                className="sm:absolute sm:top-10 sm:left-0 sm:w-[162px] rounded-2xl bg-white border border-[#26251e]/12 p-3 shadow-xl"
              >
                <div className="relative h-24 rounded-xl overflow-hidden bg-[#f1f3f5] mb-2.5">
                  <img
                    src="https://avatars.githubusercontent.com/u/9919?s=240&v=4"
                    alt="GitHub PR Author"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-[#26251e]/90 text-[#dfdedb] text-[10px] font-mono font-semibold">
                    PR #142
                  </span>
                </div>
                <div className="text-xs font-bold text-[#26251e]">acme/web-app</div>
                <div className="text-[11px] font-mono text-[#5a5850]">checkout-split</div>
              </div>

              {/* Card 2: Bundle Visual + Stat Card */}
              <div
                ref={(el) => (cardsRef.current[1] = el)}
                className="sm:absolute sm:top-0 sm:left-[192px] sm:w-[220px] rounded-2xl bg-[#f1f3f5] border border-[#26251e]/12 p-4 shadow-2xl"
              >
                <div className="h-20 rounded-xl bg-white border border-[#26251e]/10 p-3 mb-3 flex items-end gap-1.5" aria-hidden="true">
                  <div className="flex-1 bg-[#2456d6]/25 rounded-t h-8" />
                  <div className="flex-1 bg-[#2456d6]/45 rounded-t h-11" />
                  <div className="flex-1 bg-[#2456d6]/70 rounded-t h-14" />
                  <div className="flex-1 bg-[#0fa86e] rounded-t h-10" />
                  <div className="flex-1 bg-[#0fa86e]/70 rounded-t h-8" />
                </div>
                <div className="text-[11px] font-mono text-[#5a5850] uppercase">Vite Bundle Diff</div>
                <div className="text-2xl font-bold font-mono text-[#26251e]">312.4 KB</div>
                <div className="text-xs font-mono text-[#0b7a50] font-semibold mt-0.5 mb-3">-4.2% vs main</div>
                <button
                  type="button"
                  onClick={() => setPrPassed((v) => !v)}
                  className="w-full py-2.5 px-3 rounded-full bg-[#26251e] text-[#dfdedb] text-xs font-semibold cursor-pointer hover:bg-[#36342b] transition-colors"
                >
                  {prPassed ? 'RESET CHECK' : 'RUN QUALITY GATE'}
                </button>
              </div>

              {/* Card 3: Stack Selector Grid */}
              <div
                ref={(el) => (cardsRef.current[2] = el)}
                className="sm:absolute sm:top-32 sm:left-[420px] sm:w-[162px] rounded-2xl bg-white border border-[#26251e]/12 p-3.5 shadow-xl"
              >
                <div className="text-xs font-semibold text-[#5a5850] mb-2.5">Active Gates</div>
                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  <span className="py-2 px-2 rounded-lg bg-[#f5f4f1] border border-[#26251e]/10 text-[#26251e] text-center font-semibold">Vite</span>
                  <span className="py-2 px-2 rounded-lg bg-[#f5f4f1] border border-[#26251e]/10 text-[#26251e] text-center font-semibold">SQL</span>
                  <span className="py-2 px-2 rounded-lg bg-[#f5f4f1] border border-[#26251e]/10 text-[#26251e] text-center font-semibold">p95</span>
                  <span className="py-2 px-2 rounded-lg bg-[#2456d6]/12 border border-[#2456d6]/25 text-[#2456d6] text-center font-semibold">Groq</span>
                </div>
              </div>

              {/* Card 4: Authorize / Check Evaluation Card */}
              <div
                ref={(el) => (cardsRef.current[3] = el)}
                className="sm:absolute sm:bottom-2 sm:left-0 sm:w-[275px] rounded-2xl bg-white border border-[#26251e]/12 p-5 shadow-2xl"
              >
                <div className="text-sm font-bold text-[#26251e] mb-3">Gate evaluation</div>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-[#5a5850]">Bundle Δ</span>
                    <span className="text-[#0b7a50] font-semibold">-13.8 KB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5a5850]">SQL Queries</span>
                    <span className="text-[#26251e] font-semibold">14 / 18</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5a5850]">Groq AI</span>
                    <span className="text-[#2456d6] font-semibold">0.94 conf</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPrPassed(true)}
                  className="mt-4 w-full py-2.5 rounded-full bg-[#26251e] text-[#dfdedb] text-xs font-semibold cursor-pointer"
                >
                  {prPassed ? '✓ CHECK PASSED' : 'APPROVE MERGE'}
                </button>
              </div>

              {/* Card 5: Successful Check Badge */}
              <div
                ref={(el) => (cardsRef.current[4] = el)}
                className={`sm:absolute sm:bottom-6 sm:left-[325px] sm:w-[148px] rounded-2xl p-5 border text-center transition-all duration-300 ${
                  prPassed
                    ? 'bg-[#0fa86e]/15 border-[#0fa86e]/40 shadow-xl scale-105'
                    : 'bg-[#2456d6]/12 border-[#2456d6]/30 shadow-lg'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full mx-auto mb-2.5 flex items-center justify-center text-white text-base font-bold ${
                    prPassed ? 'bg-[#0fa86e]' : 'bg-[#2456d6]'
                  }`}
                >
                  ✓
                </div>
                <div className="text-xs font-bold text-[#26251e]">
                  {prPassed ? 'Merge Ready' : 'Gate Active'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Contiant Bottom Marquee Bar ────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full border-t border-[#26251e]/8 bg-[#f1f3f5]/75 py-4 overflow-hidden"
      >
        <div className="w-full max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-16 flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="text-sm sm:text-[15px] font-medium text-[#5a5850] shrink-0 sm:pr-6 sm:border-r sm:border-[#26251e]/15">
            Zero code leaves your runner
          </div>
          <div className="overflow-hidden flex-1 py-2">
            <div className="dg-marquee-track items-center gap-20 pr-20">
              {[...STACK_LOGOS, ...STACK_LOGOS].map((item, i) => (
                <span
                  key={i}
                  title={item.name}
                  aria-label={item.name}
                  className="inline-flex items-center justify-center [&>svg]:w-7 [&>svg]:h-7 opacity-85 hover:opacity-100 transition-opacity"
                >
                  {item.icon}
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </header>
  );
}
