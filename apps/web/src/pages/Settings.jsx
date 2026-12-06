import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api';

function ThresholdField({ label, description, unit, id, value, onChange, min, max, presets }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <label htmlFor={id} className="text-base font-bold text-[#26251e] block">
            {label}
          </label>
          <p className="text-sm text-[#5a5850] mt-0.5 max-w-lg">{description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-24 min-h-[44px] px-3 rounded-xl bg-white border border-[#26251e]/20 font-mono text-sm font-bold text-[#26251e] text-right focus:outline-none focus:border-[#2456d6]"
          />
          <span className="text-xs font-mono text-[#5a5850]">{unit}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono text-[#5a5850] mr-1">Presets:</span>
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            className={`px-3 min-h-[34px] rounded-full text-xs font-mono font-semibold cursor-pointer transition-colors ${
              Number(value) === p
                ? 'bg-[#2456d6] text-white'
                : 'bg-[#dfdedb] text-[#26251e] hover:bg-[#d3d2ce]'
            }`}
          >
            {p}%
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Settings() {
  const { owner, name } = useParams();
  const [thresholds, setThresholds] = useState({
    bundle_kb: 10,
    query_count: 20,
    api_p95_ms: 200,
    query_tracking_enabled: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getThresholds(owner, name)
      .then((t) => {
        setThresholds(t);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [owner, name]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await api.updateThresholds(owner, name, thresholds);
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch (err) {
      setError(err.message || 'Failed to update threshold parameters.');
    } finally {
      setSaving(false);
    }
  }

  function handleChange(key, value) {
    setThresholds((prev) => ({
      ...prev,
      [key]: typeof value === 'boolean' ? value : Number(value),
    }));
  }

  return (
    <div className="max-w-[760px] mx-auto space-y-7">
      <div className="flex items-center gap-2 text-xs font-mono text-[#5a5850]">
        <Link to="/dashboard" className="hover:text-[#2456d6] underline">
          workspaces
        </Link>
        <span>/</span>
        <Link to={`/repo/${owner}/${name}`} className="hover:text-[#2456d6] underline">
          {owner}/{name}
        </Link>
        <span>/</span>
        <span className="text-[#26251e] font-semibold">thresholds</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="pb-5 border-b border-[#26251e]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#26251e] mb-1">
            Quality Gate Thresholds
          </h1>
          <p className="text-sm text-[#5a5850]">
            Pull requests exceeding these tolerances receive a blocking GitHub Check Run.
          </p>
        </div>

        <Link to={`/repo/${owner}/${name}`} className="dg-btn dg-btn-secondary text-xs min-h-[40px] self-start">
          ← Back to repo
        </Link>
      </motion.div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="dg-card p-6 h-36">
              <div className="skeleton h-5 w-48 mb-3" />
              <div className="skeleton h-4 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="dg-card p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#2456d6]" />
            <ThresholdField
              label="Bundle Size Regression Gate"
              description="Maximum allowable % increase in total client bundle size relative to the target branch baseline."
              unit="% tolerance"
              id="bundle_kb"
              value={thresholds.bundle_kb}
              onChange={(v) => handleChange('bundle_kb', v)}
              min={1}
              max={100}
              presets={[5, 10, 15, 25]}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="dg-card p-6 relative overflow-hidden space-y-5"
          >
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#0891b2]" />
            <ThresholdField
              label="Database Query Spike Gate"
              description="Maximum allowable % increase in database queries executed during integration test runs."
              unit="% tolerance"
              id="query_count"
              value={thresholds.query_count}
              onChange={(v) => handleChange('query_count', v)}
              min={1}
              max={100}
              presets={[10, 20, 30, 50]}
            />

            <div className="pt-4 border-t border-[#26251e]/10 flex items-center justify-between gap-4">
              <div>
                <span className="text-sm font-semibold text-[#26251e] block">
                  Enable query count tracking
                </span>
                <span className="text-xs text-[#5a5850]">
                  Instruments test suite runners with SQL query counting interceptors.
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={thresholds.query_tracking_enabled === true}
                  onChange={(e) => handleChange('query_tracking_enabled', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#d3d2ce] border border-[#26251e]/20 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2456d6]" />
              </label>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="dg-card p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#0fa86e]" />
            <ThresholdField
              label="API Latency Gate (p95 Response Time)"
              description="Maximum allowable % increase in 95th percentile endpoint response time across benchmark requests."
              unit="% tolerance"
              id="api_p95_ms"
              value={thresholds.api_p95_ms}
              onChange={(v) => handleChange('api_p95_ms', v)}
              min={1}
              max={200}
              presets={[25, 50, 100, 200]}
            />
          </motion.div>

          {error && (
            <div className="p-4 rounded-xl bg-[#d92d20]/10 border border-[#d92d20]/30 text-sm text-[#b42318]">
              {error}
            </div>
          )}

          {saved && (
            <div className="p-4 rounded-xl bg-[#0fa86e]/10 border border-[#0fa86e]/30 text-sm text-[#0b7a50]">
              Quality gate thresholds saved. New tolerances will apply to subsequent pull request runs.
            </div>
          )}

          <div className="pt-2">
            <button
              id="save-thresholds-btn"
              type="submit"
              disabled={saving}
              className="dg-btn dg-btn-primary w-full sm:w-auto disabled:opacity-50"
            >
              {saving ? 'Saving configuration...' : 'Save gate configuration'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
