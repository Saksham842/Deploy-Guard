import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api';
import MetricChart from '../components/repos/MetricChart';
import CheckRow from '../components/repos/CheckRow';
import Badge from '../components/ui/Badge';
import AIReviewCard from '../components/repos/AIReviewCard';

export default function RepoDetail() {
  const { owner, name } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getRepoChecks(owner, name)
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [owner, name]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="skeleton h-52 lg:col-span-1" />
          <div className="skeleton h-52 lg:col-span-3" />
        </div>
        <div className="skeleton h-64 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="dg-card p-6 border-[#d92d20]/30 text-sm text-[#b42318]">
        Error loading repository: {error}
      </div>
    );
  }

  const { repo, checks } = data;
  const lastCheck = checks[0];
  const passCount = checks.filter((c) => c.status === 'pass').length;
  const passRate = checks.length ? Math.round((passCount / checks.length) * 100) : null;

  const bundleLimit = lastCheck?.results?.bundle_kb?.before
    ? Math.round(lastCheck.results.bundle_kb.before * (1 + (repo.threshold_config?.bundle_kb ?? 10) / 100))
    : undefined;
  const baselineValue = lastCheck?.results?.bundle_kb?.before ?? undefined;

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="pb-6 border-b border-[#26251e]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#5a5850] mb-1.5">
            <Link to="/dashboard" className="hover:text-[#2456d6] underline">
              workspaces
            </Link>
            <span>/</span>
            <span>{owner}</span>
            <span>/</span>
            <span className="text-[#26251e] font-semibold">{name}</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#26251e]">
              {owner}/{name}
            </h1>
            {lastCheck && <Badge status={lastCheck.status} />}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to={`/repo/${owner}/${name}/settings`} className="dg-btn dg-btn-secondary text-xs min-h-[40px]">
            Thresholds
          </Link>
          <a
            href={`https://github.com/${owner}/${name}`}
            target="_blank"
            rel="noopener noreferrer"
            className="dg-btn dg-btn-primary text-xs min-h-[40px]"
          >
            Open on GitHub
          </a>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 lg:grid-cols-4 gap-6"
      >
        <div className="lg:col-span-1 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
          <div className="dg-card p-5">
            <div className="text-xs font-mono uppercase text-[#5a5850]">Latest Bundle Size</div>
            <div className="font-mono text-2xl font-bold text-[#26251e] mt-1">
              {lastCheck?.results?.bundle_kb?.after != null ? `${lastCheck.results.bundle_kb.after} KB` : '—'}
            </div>
            {lastCheck?.results?.bundle_kb?.delta != null && (
              <div
                className={`font-mono text-xs font-semibold mt-1.5 inline-block px-2 py-0.5 rounded-full ${
                  lastCheck.results.bundle_kb.delta > 0
                    ? 'bg-[#d92d20]/10 text-[#b42318]'
                    : 'bg-[#0fa86e]/10 text-[#0b7a50]'
                }`}
              >
                {lastCheck.results.bundle_kb.delta > 0 ? '+' : ''}
                {Number(lastCheck.results.bundle_kb.delta).toFixed(1)}% vs baseline
              </div>
            )}
          </div>

          <div className="dg-card p-5">
            <div className="text-xs font-mono uppercase text-[#5a5850]">
              Pass Rate ({checks.length})
            </div>
            <div className="font-mono text-2xl font-bold text-[#0b7a50] mt-1">
              {passRate !== null ? `${passRate}%` : '—'}
            </div>
            <div className="text-xs text-[#5a5850] mt-1 font-mono">
              {passCount} passed · {checks.length - passCount} failed
            </div>
          </div>

          <div className="dg-card p-5">
            <div className="text-xs font-mono uppercase text-[#5a5850]">Budget Tolerance</div>
            <div className="font-mono text-base font-bold text-[#2456d6] mt-1">
              ±{repo.threshold_config?.bundle_kb ?? 10}% bundle
            </div>
            <div className="text-xs text-[#5a5850] mt-1 font-mono">
              {repo.threshold_config?.query_tracking_enabled ? 'SQL tracking ON' : 'SQL tracking OFF'}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 dg-card p-5 sm:p-6">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#26251e]">
              Bundle Size Trend (KB)
            </h2>
            <span className="text-xs font-mono text-[#5a5850] bg-[#dfdedb] px-3 py-1 rounded-full">
              {checks.length} checks recorded
            </span>
          </div>
          <MetricChart
            checks={checks}
            metric="bundle_kb"
            label="Bundle"
            threshold={bundleLimit}
            baselineValue={baselineValue}
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="dg-card overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#26251e]/10 flex justify-between items-center bg-[#dfdedb]/50">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#26251e]">
            Check Execution History
          </h2>
          <span className="text-xs font-mono text-[#5a5850]">
            Latest {Math.min(checks.length, 15)} runs
          </span>
        </div>

        {checks.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#5a5850] font-mono">
            No checks yet — open a PR to record your first run.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#26251e]/12 bg-[#dfdedb]/40 text-xs font-mono uppercase text-[#5a5850]">
                  <th className="py-3 px-4">PR</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Bundle Δ</th>
                  <th className="py-3 px-4">Primary Cause</th>
                  <th className="py-3 px-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {checks.slice(0, 15).map((c) => (
                  <CheckRow key={c.id} check={c} owner={owner} name={name} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
      >
        <AIReviewCard repoId={{ owner, name }} />
      </motion.div>
    </div>
  );
}
