import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import RepoHoverExpand from '../components/RepoHoverExpand';
import GsapMagnetic from '../components/GsapMagnetic';

function StatCard({ label, value, delta, accentBar }) {
  return (
    <div className="dg-card p-5 relative overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${accentBar}`} />
      <div className="text-xs font-semibold uppercase tracking-wider text-[#5a5850] mb-2">
        {label}
      </div>
      <div className="text-3xl font-bold font-mono text-[#26251e] tracking-tight leading-none mb-2">
        {value}
      </div>
      {delta && (
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#5a5850]">
          <span className={`w-2 h-2 rounded-full ${delta.dot}`} />
          <span>{delta.text}</span>
        </div>
      )}
    </div>
  );
}

function SearchInput({ value, onChange }) {
  return (
    <div className="relative w-full sm:w-72">
      <svg
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5a5850] w-4 h-4 pointer-events-none"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
      <input
        type="text"
        placeholder="Filter repositories..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Filter repositories"
        className="w-full min-h-[44px] bg-[#f5f4f1] border border-[#26251e]/15 rounded-full pl-10 pr-9 text-sm font-medium text-[#26251e] placeholder:text-[#5a5850]/70 focus:outline-none focus:border-[#2456d6]"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a5850] hover:text-[#26251e] text-xs cursor-pointer p-1"
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}

function FilterTab({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 min-h-[38px] rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
        active
          ? 'bg-[#2456d6] text-white'
          : 'text-[#5a5850] hover:text-[#26251e] hover:bg-[#d3d2ce]/60'
      }`}
    >
      {label}
    </button>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="dg-card p-6 h-56 space-y-4">
          <div className="skeleton h-5 w-24" />
          <div className="skeleton h-6 w-44" />
          <div className="skeleton h-16 w-full" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ isSearch, onLoadDemo }) {
  if (isSearch) {
    return (
      <div className="dg-card p-10 text-center">
        <h3 className="text-lg font-bold text-[#26251e] mb-1">No matching repositories</h3>
        <p className="text-sm text-[#5a5850]">Clear your search query or switch the status filter tab.</p>
      </div>
    );
  }

  return (
    <div className="dg-card p-10 sm:p-14 text-center max-w-xl mx-auto">
      <h3 className="text-xl font-bold text-[#26251e] mb-2">No monitored repositories yet</h3>
      <p className="text-sm text-[#5a5850] mb-6 leading-relaxed">
        Install the DeployGuard GitHub App on a repository or load the sample workspace to inspect check runs and AI diagnostics.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <a
          href="https://github.com/apps/deployguard-saksham842"
          target="_blank"
          rel="noopener noreferrer"
          className="dg-btn dg-btn-primary w-full sm:w-auto"
        >
          Install GitHub App
        </a>
        {onLoadDemo && (
          <button type="button" onClick={onLoadDemo} className="dg-btn dg-btn-secondary w-full sm:w-auto">
            Load demo workspace
          </button>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveFilterTab] = useState('all');

  useEffect(() => {
    api.getRepos()
      .then((data) => {
        setRepos(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const passCount = repos.filter((r) => r.last_check?.status === 'pass').length;
  const failCount = repos.filter((r) => r.last_check?.status === 'fail').length;
  const needsSetupCount = repos.filter((r) => r.setup_status !== 'merged').length;
  const totalChecks = repos.reduce((acc, r) => acc + (r.check_count || 0), 0);

  const filteredRepos = repos.filter((repo) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = repo.name.toLowerCase().includes(q) || repo.owner.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (activeTab === 'passing') return repo.last_check?.status === 'pass';
    if (activeTab === 'failing') return repo.last_check?.status === 'fail';
    if (activeTab === 'setup') return repo.setup_status !== 'merged';
    return true;
  });

  const sortedRepos = [...filteredRepos].sort((a, b) => {
    const aT = a.last_check ? new Date(a.last_check.created_at).getTime() : 0;
    const bT = b.last_check ? new Date(b.last_check.created_at).getTime() : 0;
    return bT - aT;
  });
  const mostActiveId = sortedRepos[0]?.id;

  const stats = [
    {
      label: 'Monitored Repos',
      value: repos.length,
      accentBar: 'bg-[#2456d6]',
      delta: { text: `${repos.length} active workspaces`, dot: 'bg-[#2456d6]' },
    },
    {
      label: 'Passing Checks',
      value: passCount,
      accentBar: 'bg-[#0fa86e]',
      delta: { text: passCount > 0 ? 'Within thresholds' : 'No pass runs', dot: 'bg-[#0fa86e]' },
    },
    {
      label: 'Regressions Blocked',
      value: failCount,
      accentBar: 'bg-[#d92d20]',
      delta: {
        text: failCount > 0 ? `${failCount} PRs flagged` : 'Clean baseline',
        dot: failCount > 0 ? 'bg-[#d92d20]' : 'bg-[#0fa86e]',
      },
    },
    {
      label: 'Lifetime Checks',
      value: totalChecks,
      accentBar: 'bg-[#26251e]',
      delta: { text: 'Automated CI runs', dot: 'bg-[#0891b2]' },
    },
  ];

  function handleLoadDemo() {
    localStorage.setItem('dg_token', 'demo_token');
    setLoading(true);
    api.getRepos().then((data) => {
      setRepos(data);
      setLoading(false);
    });
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="pb-6 border-b border-[#26251e]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#26251e]">
              Workspaces
            </h1>
            {!loading && (
              <span className="px-3 py-1 rounded-full bg-[#2456d6]/10 text-[#2456d6] border border-[#2456d6]/25 text-xs font-mono font-semibold">
                {repos.length} Active
              </span>
            )}
          </div>
          <p className="text-sm sm:text-base text-[#5a5850]">
            Continuous baseline monitoring, bundle tracking, and PR quality gates.
          </p>
        </div>

        <GsapMagnetic strength={0.18}>
          <a
            href="https://github.com/apps/deployguard-saksham842"
            target="_blank"
            rel="noopener noreferrer"
            className="dg-btn dg-btn-primary w-full sm:w-auto"
          >
            <span>Add repository</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </a>
        </GsapMagnetic>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 rounded-full bg-[#d3d2ce]/70 border border-[#26251e]/10 overflow-x-auto">
          <FilterTab label={`All (${repos.length})`} active={activeTab === 'all'} onClick={() => setActiveFilterTab('all')} />
          <FilterTab label={`Passing (${passCount})`} active={activeTab === 'passing'} onClick={() => setActiveFilterTab('passing')} />
          <FilterTab label={`Failing (${failCount})`} active={activeTab === 'failing'} onClick={() => setActiveFilterTab('failing')} />
          <FilterTab label={`Setup (${needsSetupCount})`} active={activeTab === 'setup'} onClick={() => setActiveFilterTab('setup')} />
        </div>

        <SearchInput value={searchQuery} onChange={setSearchQuery} />
      </div>

      {loading && <SkeletonGrid />}
      {!loading && error && (
        <div className="dg-card p-6 border-[#d92d20]/30 text-sm text-[#b42318]">
          Error loading repositories: {error}
        </div>
      )}
      {!loading && !error && filteredRepos.length === 0 && (
        <EmptyState isSearch={Boolean(searchQuery) || activeTab !== 'all'} onLoadDemo={handleLoadDemo} />
      )}
      {!loading && !error && sortedRepos.length > 0 && (
        <RepoHoverExpand repos={sortedRepos} />
      )}
    </div>
  );
}
