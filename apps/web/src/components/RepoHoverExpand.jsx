import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Badge from './Badge';
import RepoCard from './RepoCard';

const PER_ROW = 12;

function formatRelativeTime(date) {
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  if (diffMin > 0) return `${diffMin}m ago`;
  return 'Just now';
}

export default function RepoHoverExpand({ repos }) {
  const [page, setPage] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const lastWheelRef = useRef(0);

  const totalPages = Math.max(1, Math.ceil(repos.length / PER_ROW));
  const safePage = Math.min(page, totalPages - 1);
  const visibleRepos = repos.slice(safePage * PER_ROW, safePage * PER_ROW + PER_ROW);

  useEffect(() => {
    setPage(0);
    setActiveIndex(0);
  }, [repos.length]);

  useEffect(() => {
    if (activeIndex >= visibleRepos.length) {
      setActiveIndex(0);
    }
  }, [visibleRepos.length, activeIndex]);

  const handlePrevPage = useCallback(() => {
    setPage((p) => Math.max(0, p - 1));
    setActiveIndex(0);
  }, []);

  const handleNextPage = useCallback(() => {
    setPage((p) => Math.min(totalPages - 1, p + 1));
    setActiveIndex(0);
  }, [totalPages]);

  // Keyboard ← / → navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        if (activeIndex < visibleRepos.length - 1) {
          setActiveIndex((i) => i + 1);
        } else if (safePage < totalPages - 1) {
          handleNextPage();
        }
      } else if (e.key === 'ArrowLeft') {
        if (activeIndex > 0) {
          setActiveIndex((i) => i - 1);
        } else if (safePage > 0) {
          handlePrevPage();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, visibleRepos.length, safePage, totalPages, handleNextPage, handlePrevPage]);

  // Skiper-style wheel glide across columns
  const handleWheel = (e) => {
    const now = Date.now();
    if (now - lastWheelRef.current < 160) return;
    if (Math.abs(e.deltaY) > 12 || Math.abs(e.deltaX) > 12) {
      lastWheelRef.current = now;
      const dir = (e.deltaY || e.deltaX) > 0 ? 1 : -1;
      setActiveIndex((prev) => {
        const next = prev + dir;
        if (next < 0) return 0;
        if (next >= visibleRepos.length) return visibleRepos.length - 1;
        return next;
      });
    }
  };

  const canPrev = safePage > 0;
  const canNext = safePage < totalPages - 1;

  return (
    <div className="space-y-4 md:-mb-16">
      {/* Row Pagination Controls when more than PER_ROW */}
      {repos.length > PER_ROW && (
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-[#5a5850]">
            Row {safePage + 1} / {totalPages} · Showing {safePage * PER_ROW + 1}–{Math.min((safePage + 1) * PER_ROW, repos.length)} of {repos.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canPrev}
              onClick={handlePrevPage}
              className="dg-btn dg-btn-secondary px-4 min-h-[40px] text-xs disabled:opacity-35 disabled:cursor-not-allowed"
            >
              ← Prev
            </button>
            <button
              type="button"
              disabled={!canNext}
              onClick={handleNextPage}
              className="dg-btn dg-btn-secondary px-4 min-h-[40px] text-xs disabled:opacity-35 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Desktop Skiper HoverExpand Stage (full-bleed white/porcelain hairline accordion) */}
      <div
        onWheel={handleWheel}
        className="hidden md:flex md:w-screen md:relative md:left-1/2 md:-translate-x-1/2 h-[560px] flex-row items-stretch bg-[#f1f3f5] text-[#26251e] border-t border-[#26251e]/12 overflow-hidden select-none"
      >
        {visibleRepos.map((repo, index) => {
          const isActive = index === activeIndex;
          const lastCheck = repo.last_check;
          const status = lastCheck?.status;
          const timeAgo = lastCheck ? formatRelativeTime(new Date(lastCheck.created_at)) : 'No runs';
          const statusDot =
            status === 'pass' ? 'bg-[#0fa86e]' : status === 'fail' ? 'bg-[#d92d20]' : 'bg-[#2456d6]';

          return (
            <div
              key={repo.id}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => setActiveIndex(index)}
              style={{
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                transitionDuration: '420ms',
              }}
              className={`relative flex flex-row items-stretch border-r border-[#26251e]/10 last:border-r-0 overflow-hidden cursor-pointer transition-[flex-grow,background-color] will-change-[flex-grow] ${
                isActive
                  ? 'flex-[6_1_360px] max-w-[440px] bg-white cursor-default'
                  : 'flex-[1_1_48px] min-w-[44px] bg-[#f1f3f5] hover:bg-[#fafbfc]'
              }`}
            >
              {/* Skiper Vertical Typography Rail */}
              <div className="relative z-20 flex h-full w-[48px] min-w-[48px] flex-col justify-between items-center py-7 pointer-events-none shrink-0">
                <span
                  className={`text-[11px] font-mono tracking-widest [writing-mode:vertical-rl] rotate-180 transition-opacity duration-200 ${
                    isActive ? 'opacity-95 text-[#2456d6] font-semibold' : 'opacity-0'
                  }`}
                >
                  {lastCheck ? `PR #${lastCheck.pr_number}` : 'SETUP'}
                </span>

                <div className="mt-auto flex flex-col items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${statusDot}`} />
                  <span
                    className={`whitespace-nowrap [writing-mode:vertical-rl] rotate-180 transition-colors duration-200 ${
                      isActive
                        ? 'text-base font-semibold text-[#26251e]'
                        : 'text-sm font-normal text-[#5a5850] hover:text-[#26251e]'
                    }`}
                  >
                    {repo.name}
                  </span>
                </div>
              </div>

              {/* Expanded Card Content (GPU opacity/transform only — zero layout reflow) */}
              <div
                style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
                className={`relative flex-1 min-w-[290px] my-3.5 mr-3.5 ml-0.5 rounded-2xl overflow-hidden bg-[#1b222a] text-[#f5f4f1] border border-[#26251e]/15 p-6 flex flex-col justify-between transition-[opacity,transform] duration-300 ${
                  isActive
                    ? 'opacity-100 scale-100 translate-x-0'
                    : 'opacity-0 scale-[0.97] translate-x-3 pointer-events-none'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xs text-[#9e9d99]">
                      {repo.owner} / {repo.build_tool || 'ci'}
                    </span>
                    {lastCheck && <Badge status={lastCheck.status} />}
                  </div>

                  <h3 className="text-2xl font-semibold tracking-tight text-white mb-6 truncate">
                    {repo.name}
                  </h3>

                  {lastCheck?.results && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#242c35] border border-white/10">
                        <span className="text-xs font-mono text-[#9e9d99] uppercase">Bundle</span>
                        <div className="font-mono text-sm font-semibold text-white">
                          {lastCheck.results.bundle_kb?.after ?? '—'} KB{' '}
                          {lastCheck.results.bundle_kb?.delta != null && (
                            <span
                              className={`text-xs ml-1.5 ${
                                lastCheck.results.bundle_kb.delta <= 0 ? 'text-[#34d399]' : 'text-[#fb7185]'
                              }`}
                            >
                              ({lastCheck.results.bundle_kb.delta > 0 ? '+' : ''}
                              {Number(lastCheck.results.bundle_kb.delta).toFixed(1)}%)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#242c35] border border-white/10">
                        <span className="text-xs font-mono text-[#9e9d99] uppercase">SQL Queries</span>
                        <div className="font-mono text-sm font-semibold text-white">
                          {lastCheck.results.query_count?.after ?? '—'}
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#242c35] border border-white/10">
                        <span className="text-xs font-mono text-[#9e9d99] uppercase">API p95</span>
                        <div className="font-mono text-sm font-semibold text-white">
                          {lastCheck.results.api_p95_ms?.after ?? '—'} ms
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4">
                  <span className="font-mono text-[11px] text-[#9e9d99]">{timeAgo}</span>

                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.25, delay: 0.12 }}
                      >
                        <Link
                          to={`/repo/${repo.owner}/${repo.name}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#2456d6]/50 bg-[#2456d6] hover:bg-[#1d46b0] px-4 py-2 text-[11px] font-mono font-semibold uppercase tracking-wider text-white transition-colors"
                        >
                          <span>Inspect Gate</span>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="7" y1="17" x2="17" y2="7" />
                            <polyline points="7 7 17 7 17 17" />
                          </svg>
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Stack (390px) */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {visibleRepos.map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>
    </div>
  );
}
