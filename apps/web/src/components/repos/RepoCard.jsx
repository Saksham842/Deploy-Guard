import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';

export function formatRelativeTime(date) {
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) return `${diffDays}d ago`;
  if (diffHours > 0) return `${diffHours}h ago`;
  if (diffMin > 0) return `${diffMin}m ago`;
  return 'Just now';
}

export default function RepoCard({ repo, isMostActive = false }) {
  const lastCheck = repo.last_check;
  const timeAgo = lastCheck ? formatRelativeTime(new Date(lastCheck.created_at)) : 'Never checked';
  const setupStatus = repo.setup_status || 'pending';
  const needsSetup = setupStatus !== 'merged';
  const status = lastCheck?.status;

  const topLineClass =
    status === 'pass'
      ? 'bg-[#0fa86e]'
      : status === 'fail'
      ? 'bg-[#d92d20]'
      : 'bg-[#2456d6]';

  return (
    <Link to={`/repo/${repo.owner}/${repo.name}`} className="no-underline block group h-full">
      <div
        className={`h-full dg-card dg-card-interactive p-5 sm:p-6 relative overflow-hidden flex flex-col justify-between ${
          isMostActive ? 'border-[#2456d6]/45' : ''
        }`}
      >
        <div className={`absolute top-0 left-0 right-0 h-[3px] ${topLineClass}`} />

        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            {isMostActive ? (
              <span className="inline-flex items-center gap-1.5 bg-[#2456d6]/10 border border-[#2456d6]/25 text-[#2456d6] text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2456d6]" />
                ACTIVE
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold uppercase bg-[#d3d2ce]/70 text-[#26251e] border border-[#26251e]/12">
                {repo.build_tool || 'Custom CI'}
              </span>
            )}

            {lastCheck ? (
              <Badge status={lastCheck.status} />
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#d3d2ce]/70 text-[#5a5850] border border-[#26251e]/12">
                NO RUNS
              </span>
            )}
          </div>

          {needsSetup && (
            <div
              className={`flex items-center justify-between mb-4 px-3 py-2 rounded-lg text-xs border ${
                setupStatus === 'pr_open'
                  ? 'bg-[#d97706]/10 border-[#d97706]/30 text-[#92400e]'
                  : 'bg-[#2456d6]/10 border-[#2456d6]/25 text-[#1d46b0]'
              }`}
            >
              <span className="truncate font-medium">
                {setupStatus === 'pr_open' ? 'Setup PR pending merge' : 'Workflow awaiting setup'}
              </span>
              {setupStatus === 'pr_open' && repo.setup_pr_url && (
                <span
                  onClick={(e) => {
                    e.preventDefault();
                    window.open(repo.setup_pr_url, '_blank', 'noopener,noreferrer');
                  }}
                  className="ml-2 font-semibold underline whitespace-nowrap cursor-pointer"
                >
                  View PR →
                </span>
              )}
            </div>
          )}

          <div className="mb-4">
            <div className="text-xs text-[#5a5850] font-mono truncate mb-0.5">{repo.owner} /</div>
            <h3 className="text-lg font-bold text-[#26251e] group-hover:text-[#2456d6] transition-colors truncate">
              {repo.name}
            </h3>
          </div>

          {lastCheck?.results && (
            <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#dfdedb]/70 border border-[#26251e]/10 mb-4">
              <div>
                <div className="text-[11px] font-semibold text-[#5a5850] uppercase">Bundle</div>
                <div className="text-xs font-bold font-mono text-[#26251e] mt-0.5">
                  {lastCheck.results.bundle_kb?.after ?? '—'} <span className="text-[10px] font-normal">KB</span>
                </div>
                {lastCheck.results.bundle_kb?.delta !== undefined && (
                  <div
                    className={`text-[11px] font-mono font-semibold ${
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
                <div className="text-xs font-bold font-mono text-[#26251e] mt-0.5">
                  {lastCheck.results.query_count?.after ?? '—'}
                </div>
                {lastCheck.results.query_count?.delta !== undefined && (
                  <div
                    className={`text-[11px] font-mono font-semibold ${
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
                <div className="text-xs font-bold font-mono text-[#26251e] mt-0.5">
                  {lastCheck.results.api_p95_ms?.after ?? '—'} <span className="text-[10px] font-normal">ms</span>
                </div>
                {lastCheck.results.api_p95_ms?.delta !== undefined && (
                  <div
                    className={`text-[11px] font-mono font-semibold ${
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
            <div className="p-3 rounded-xl bg-[#2456d6]/[0.07] border border-[#2456d6]/20 text-xs mb-3">
              <div className="text-[11px] font-mono font-semibold text-[#2456d6] uppercase mb-0.5">
                AI Root Cause
              </div>
              <div className="text-xs text-[#26251e] leading-snug line-clamp-2">
                {lastCheck.causes[0].detail}
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-[#26251e]/10 flex items-center justify-between text-xs text-[#5a5850]">
          <span className="font-mono">
            {lastCheck ? `PR #${lastCheck.pr_number} · ${timeAgo}` : 'No activity'}
          </span>
          <span className="font-semibold text-[#26251e] group-hover:text-[#2456d6] transition-colors flex items-center gap-1">
            <span>Inspect gate</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="transition-transform group-hover:translate-x-0.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
