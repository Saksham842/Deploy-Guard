import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Badge from './Badge';
import RepoCard from './RepoCard';

const PER_ROW = 5;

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

  const canPrev = safePage > 0;
  const canNext = safePage < totalPages - 1;

  return (
    <div className="space-y-4">
      {/* Row Controls when more than PER_ROW */}
      {repos.length > PER_ROW && (
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-[#5a5850]">
            Showing {safePage * PER_ROW + 1}–{Math.min((safePage + 1) * PER_ROW, repos.length)} of {repos.length} repositories
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canPrev}
              onClick={() => {
                setPage((p) => Math.max(0, p - 1));
                setActiveIndex(0);
              }}
              aria-label="Previous repositories"
              className="dg-btn dg-btn-secondary px-4 min-h-[40px] text-xs disabled:opacity-35 disabled:cursor-not-allowed"
            >
              ← Prev
            </button>
            <button
              type="button"
              disabled={!canNext}
              onClick={() => {
                setPage((p) => Math.min(totalPages - 1, p + 1));
                setActiveIndex(0);
              }}
              aria-label="Next repositories"
              className="dg-btn dg-btn-secondary px-4 min-h-[40px] text-xs disabled:opacity-35 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Desktop Skiper HoverExpand Accordion Row */}
      <div className="hidden md:flex h-[400px] w-full flex-row items-stretch rounded-[24px] border border-[#26251e]/12 bg-[#1b222a] p-3 gap-2.5 overflow-hidden shadow-lg">
        {visibleRepos.map((repo, index) => {
          const isActive = index === activeIndex;
          const lastCheck = repo.last_check;
          const status = lastCheck?.status;
          const timeAgo = lastCheck ? formatRelativeTime(new Date(lastCheck.created_at)) : 'Never checked';
          const statusDot =
            status === 'pass' ? 'bg-[#0fa86e]' : status === 'fail' ? 'bg-[#d92d20]' : 'bg-[#2456d6]';

          return (
            <div
              key={repo.id}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => setActiveIndex(index)}
              className={`relative flex flex-row items-stretch rounded-[18px] overflow-hidden cursor-pointer transition-all duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive
                  ? 'flex-[9_1_460px] bg-white text-[#26251e] shadow-xl cursor-default'
                  : 'flex-[1_1_68px] min-w-[60px] max-w-[84px] bg-[#242c35] hover:bg-[#2c3641] text-[#dfdedb]'
              }`}
            >
              {/* Vertical Rail */}
              <div
                className={`relative z-10 flex h-full w-[64px] min-w-[64px] flex-col justify-between items-center py-5 border-r ${
                  isActive ? 'border-[#26251e]/10' : 'border-white/10'
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${statusDot}`} />
                  <span
                    className={`text-[10px] font-mono uppercase tracking-wider [writing-mode:vertical-rl] rotate-180 ${
                      isActive ? 'text-[#5a5850]' : 'text-[#9e9d99]'
                    }`}
                  >
                    {repo.build_tool || 'CI'}
                  </span>
                </div>

                <span
                  className={`whitespace-nowrap text-sm font-semibold [writing-mode:vertical-rl] rotate-180 transition-colors ${
                    isActive ? 'text-[#26251e]' : 'text-[#dfdedb]/75'
                  }`}
                >
                  {repo.name}
                </span>
              </div>

              {/* Expanded Card Content */}
              <div
                className={`flex-1 p-6 flex flex-col justify-between min-w-[300px] transition-opacity duration-300 ${
                  isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="font-mono text-xs text-[#5a5850]">
                      {repo.owner} /
                    </span>
                    {lastCheck ? (
                      <Badge status={lastCheck.status} />
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#f1f3f5] text-[#5a5850]">
                        NO RUNS
                      </span>
                    )}
                  </div>

                  <h3 className="text-2xl font-bold tracking-tight text-[#26251e] mb-4 truncate">
                    {repo.name}
                  </h3>

                  {lastCheck?.results && (
                    <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-[#f1f3f5] border border-[#26251e]/10 mb-4">
                      <div>
                        <div className="text-[11px] font-semibold text-[#5a5850] uppercase">Bundle</div>
                        <div className="text-sm font-bold font-mono text-[#26251e] mt-0.5">
                          {lastCheck.results.bundle_kb?.after ?? '—'} <span className="text-[10px] font-normal">KB</span>
                        </div>
                        {lastCheck.results.bundle_kb?.delta !== undefined && (
                          <div
                            className={`text-xs font-mono font-semibold ${
                              lastCheck.results.bundle_kb.delta <= 0 ? 'text-[#0b7a50]' : 'text-[#b42318]'
                            }`}
                          >
                            {lastCheck.results.bundle_kb.delta > 0 ? '+' : ''}
                            {lastCheck.results.bundle_kb.delta}%
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="text-[11px] font-semibold text-[#5a5850] uppercase">Queries</div>
                        <div className="text-sm font-bold font-mono text-[#26251e] mt-0.5">
                          {lastCheck.results.query_count?.after ?? '—'}
                        </div>
                        {lastCheck.results.query_count?.delta !== undefined && (
                          <div
                            className={`text-xs font-mono font-semibold ${
                              lastCheck.results.query_count.delta <= 0 ? 'text-[#0b7a50]' : 'text-[#b42318]'
                            }`}
                          >
                            {lastCheck.results.query_count.delta > 0 ? '+' : ''}
                            {lastCheck.results.query_count.delta}%
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="text-[11px] font-semibold text-[#5a5850] uppercase">p95 API</div>
                        <div className="text-sm font-bold font-mono text-[#26251e] mt-0.5">
                          {lastCheck.results.api_p95_ms?.after ?? '—'} <span className="text-[10px] font-normal">ms</span>
                        </div>
                        {lastCheck.results.api_p95_ms?.delta !== undefined && (
                          <div
                            className={`text-xs font-mono font-semibold ${
                              lastCheck.results.api_p95_ms.delta <= 0 ? 'text-[#0b7a50]' : 'text-[#b42318]'
                            }`}
                          >
                            {lastCheck.results.api_p95_ms.delta > 0 ? '+' : ''}
                            {lastCheck.results.api_p95_ms.delta}%
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {lastCheck?.causes && lastCheck.causes.length > 0 && (
                    <div className="p-3 rounded-xl bg-[#2456d6]/[0.08] border border-[#2456d6]/20 text-xs">
                      <span className="font-mono font-semibold text-[#2456d6] uppercase block mb-0.5">
                        AI Root Cause
                      </span>
                      <span className="text-[#26251e] line-clamp-2">{lastCheck.causes[0].detail}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#26251e]/10 flex items-center justify-between">
                  <span className="font-mono text-xs text-[#5a5850]">
                    {lastCheck ? `PR #${lastCheck.pr_number} · ${timeAgo}` : 'No activity'}
                  </span>
                  <Link
                    to={`/repo/${repo.owner}/${repo.name}`}
                    className="dg-btn dg-btn-primary text-xs px-4 min-h-[38px]"
                  >
                    Inspect gate →
                  </Link>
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
