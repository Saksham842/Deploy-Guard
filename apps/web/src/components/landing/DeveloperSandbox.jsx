import { useState } from 'react';
import { motion } from 'framer-motion';

const WORKFLOW_YAML = `name: DeployGuard Quality Gate
on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  performance-gate:
    name: Check Runs & Diagnostics
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install & Build
        run: |
          npm ci
          npm run build

      - name: DeployGuard Check Run
        uses: deployguard/action@v2
        with:
          github-token: \${{ secrets.GITHUB_TOKEN }}
          bundler: auto
          bundle-threshold: "10%"
          sql-detect-n-plus-one: true
          groq-ai-diagnostics: true`;

const PASS_LOGS = [
  { text: '$ deployguard run --bundler=vite --strict', color: 'text-[#dfdedb]' },
  { text: '› [git] Ingested PR #142 (feature/checkout-split vs main)', color: 'text-[#9e9d99]' },
  { text: '› [bundler] Auto-detected Vite 6.0 (dist/assets)', color: 'text-[#38bdf8]' },
  { text: '✔ [bundle] 34 chunks: 312.4 KB (-13.8 KB / -4.2% vs main)', color: 'text-[#34d399]' },
  { text: '✔ [database] Test queries: 14 SQL executions (baseline: 18 · -4 queries)', color: 'text-[#34d399]' },
  { text: '✔ [latency] Endpoint p95 latency: 42ms (-8ms / -16% vs main)', color: 'text-[#34d399]' },
  { text: '🤖 [groq-ai] LLaMA 3.1-8b: Dead code elimination verified (0.94 confidence).', color: 'text-[#60a5fa]' },
  { text: '✔ GitHub Check Run: PASSED (842ms) · Status: 200 OK', color: 'text-[#34d399] font-semibold' },
];

const FAIL_LOGS = [
  { text: '$ deployguard run --bundler=vite --strict', color: 'text-[#dfdedb]' },
  { text: '› [git] Ingested PR #89 (feature/table-sync vs main)', color: 'text-[#9e9d99]' },
  { text: '› [bundler] Auto-detected Next.js 15 (.next/static)', color: 'text-[#38bdf8]' },
  { text: '✖ [bundle] Alert: 845.2 KB (+109.2 KB / +14.8% bloat detected)', color: 'text-[#fb7185]' },
  { text: '✖ [database] Warning: 36 queries detected (baseline: 24 · +50% N+1 loop)', color: 'text-[#fbbf24]' },
  { text: '🤖 [groq-ai] Root Cause Causation Engine (0.92 confidence):', color: 'text-[#60a5fa] font-semibold' },
  { text: '   Cause: new_dependency (@octokit/rest + moment) imported in client bundle.', color: 'text-[#dfdedb]' },
  { text: '   Fix: Lazy-load via dynamic import() or replace moment with native Intl.', color: 'text-[#9e9d99]' },
  { text: '✖ GitHub Check Run: FAILED (Quality gate blocked merge)', color: 'text-[#fb7185] font-semibold' },
];

const TABS = [
  { id: 'simulation', label: 'Live Check Simulation' },
  { id: 'yaml', label: 'GitHub Action YAML' },
  { id: 'comment', label: 'PR Bot Comment' },
  { id: 'cli', label: 'CLI & API' },
];

export default function ContiantTerminal() {
  const [activeTab, setActiveTab] = useState('simulation');
  const [scenario, setScenario] = useState('pass');
  const [copied, setCopied] = useState(false);
  const [simRunning, setSimRunning] = useState(false);
  const [visibleLines, setVisibleLines] = useState(PASS_LOGS.length);

  const runSimulation = (scenarioType = scenario) => {
    setSimRunning(true);
    setVisibleLines(0);
    const logs = scenarioType === 'pass' ? PASS_LOGS : FAIL_LOGS;

    logs.forEach((_, idx) => {
      setTimeout(() => {
        setVisibleLines(idx + 1);
        if (idx === logs.length - 1) {
          setSimRunning(false);
        }
      }, (idx + 1) * 180);
    });
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeLogs = scenario === 'pass' ? PASS_LOGS : FAIL_LOGS;

  return (
      <section
        id="developers"
        className="relative bg-[#1e1d18] text-[#dfdedb] dg-dark-grid py-20 lg:py-28 border-t border-[#dfdedb]/10"
      >
        <div className="w-full max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-16">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl mb-12"
          >
            <div className="text-xs font-mono font-semibold uppercase tracking-wider text-[#60a5fa] mb-3">
              Developer Sandbox
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.1] tracking-[-0.035em] text-[#dfdedb] mb-4">
              Built in mind for developers.
            </h2>
            <p className="text-base sm:text-lg text-[#9e9d99] leading-[1.6]">
              Drop <code className="text-sm font-mono bg-[#282721] px-2 py-0.5 rounded text-[#dfdedb] border border-[#dfdedb]/10">.github/workflows/deployguard.yml</code> into your repository and inspect live check runs below.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap gap-2 mb-6"
            role="tablist"
            aria-label="Developer sandbox views"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2.5 min-h-[44px] rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#1e1d18]'
                      : 'text-[#9e9d99] hover:text-[#dfdedb] bg-[#282721] border border-[#dfdedb]/10'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sandbox-tab-pill"
                      transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                      className="absolute inset-0 rounded-full bg-[#dfdedb]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl bg-[#151410] border border-[#dfdedb]/14 overflow-hidden shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#282721] border-b border-[#dfdedb]/10">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#dfdedb]/20" />
                <span className="w-3 h-3 rounded-full bg-[#dfdedb]/20" />
                <span className="w-3 h-3 rounded-full bg-[#dfdedb]/20" />
                <span className="ml-2 font-mono text-xs text-[#9e9d99]">
                  {activeTab === 'simulation' && 'deployguard-runner — bash'}
                  {activeTab === 'yaml' && '.github/workflows/deployguard.yml'}
                  {activeTab === 'comment' && 'github.com/acme-corp/web-app/pull/142'}
                  {activeTab === 'cli' && 'deployguard-cli — v2.4.0'}
                </span>
              </div>

              {activeTab === 'simulation' && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setScenario('pass');
                      runSimulation('pass');
                    }}
                    className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-mono font-semibold cursor-pointer transition-colors ${
                      scenario === 'pass'
                        ? 'bg-[#0fa86e] text-white'
                        : 'bg-[#1e1d18] text-[#9e9d99] border border-[#dfdedb]/15'
                    }`}
                  >
                    Pass Scenario
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScenario('fail');
                      runSimulation('fail');
                    }}
                    className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-mono font-semibold cursor-pointer transition-colors ${
                      scenario === 'fail'
                        ? 'bg-[#d92d20] text-white'
                        : 'bg-[#1e1d18] text-[#9e9d99] border border-[#dfdedb]/15'
                    }`}
                  >
                    Regression Blocked
                  </button>
                  <button
                    type="button"
                    onClick={() => runSimulation(scenario)}
                    disabled={simRunning}
                    className="px-3 py-1.5 min-h-[36px] rounded-full text-xs font-mono font-semibold bg-[#2456d6] text-white cursor-pointer disabled:opacity-50"
                  >
                    {simRunning ? 'Running...' : 'Replay'}
                  </button>
                </div>
              )}

              {activeTab === 'yaml' && (
                <button
                  type="button"
                  onClick={() => handleCopy(WORKFLOW_YAML)}
                  className="px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-mono font-semibold bg-[#2456d6] text-white cursor-pointer"
                >
                  {copied ? 'Copied' : 'Copy YAML'}
                </button>
              )}
            </div>

            {activeTab === 'simulation' && (
              <div className="p-6 sm:p-8 font-mono text-xs sm:text-[13px] leading-relaxed min-h-[310px] space-y-2.5 overflow-x-auto">
                {activeLogs.slice(0, visibleLines).map((line, i) => (
                  <div key={i} className={line.color}>
                    {line.text}
                  </div>
                ))}
                {simRunning && <span className="inline-block w-2 h-4 bg-[#2456d6] animate-pulse" />}
              </div>
            )}

            {activeTab === 'yaml' && (
              <pre className="p-6 sm:p-8 font-mono text-xs sm:text-[13px] leading-relaxed text-[#dfdedb] overflow-x-auto m-0">
                <code>{WORKFLOW_YAML}</code>
              </pre>
            )}

            {activeTab === 'comment' && (
              <div className="p-6 sm:p-8">
                <div className="rounded-xl bg-[#1e1d18] border border-[#dfdedb]/12 p-5 sm:p-6 max-w-2xl">
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#dfdedb]/10">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#2456d6] flex items-center justify-center font-mono font-bold text-white text-xs">
                        DG
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#dfdedb] flex items-center gap-2">
                          deployguard-bot
                          <span className="text-[11px] font-mono bg-[#282721] text-[#9e9d99] px-2 py-0.5 rounded">
                            bot
                          </span>
                        </div>
                        <div className="text-xs text-[#9e9d99]">Check Run for commit 9da54b0</div>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#0fa86e]/15 text-[#34d399] text-xs font-mono font-semibold border border-[#0fa86e]/30">
                      PASSED
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-mono text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#dfdedb]/10 text-[#9e9d99]">
                          <th className="py-2 pr-4">Metric</th>
                          <th className="py-2 pr-4">Baseline</th>
                          <th className="py-2 pr-4">PR #142</th>
                          <th className="py-2">Delta</th>
                        </tr>
                      </thead>
                      <tbody className="text-[#dfdedb]">
                        <tr className="border-b border-[#dfdedb]/5">
                          <td className="py-2.5 pr-4">Bundle Size</td>
                          <td className="py-2.5 pr-4 text-[#9e9d99]">326.2 KB</td>
                          <td className="py-2.5 pr-4">312.4 KB</td>
                          <td className="py-2.5 text-[#34d399] font-semibold">-4.2%</td>
                        </tr>
                        <tr className="border-b border-[#dfdedb]/5">
                          <td className="py-2.5 pr-4">SQL Queries</td>
                          <td className="py-2.5 pr-4 text-[#9e9d99]">18</td>
                          <td className="py-2.5 pr-4">14</td>
                          <td className="py-2.5 text-[#34d399] font-semibold">-4 queries</td>
                        </tr>
                        <tr>
                          <td className="py-2.5 pr-4">API p95 Latency</td>
                          <td className="py-2.5 pr-4 text-[#9e9d99]">50 ms</td>
                          <td className="py-2.5 pr-4">42 ms</td>
                          <td className="py-2.5 text-[#34d399] font-semibold">-16%</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 p-3.5 rounded-lg bg-[#282721] border border-[#2456d6]/40 text-xs text-[#dfdedb] leading-relaxed">
                    <span className="font-semibold text-[#60a5fa] block mb-1">
                      Groq LLaMA 3.1-8b Diagnostics
                    </span>
                    Dead code elimination removed unused locale bundles; dynamic route split reduced critical path payload.
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'cli' && (
              <div className="p-6 sm:p-8 font-mono text-xs sm:text-[13px] space-y-5 overflow-x-auto">
                <div>
                  <span className="text-[#9e9d99] font-sans text-xs block mb-2">Run check locally via npx:</span>
                  <div className="p-4 rounded-xl bg-[#1e1d18] border border-[#dfdedb]/12 text-[#38bdf8] flex items-center justify-between gap-4">
                    <code>npx @deployguard/cli check --fail-on-bloat --strict</code>
                    <button
                      type="button"
                      onClick={() => handleCopy('npx @deployguard/cli check --fail-on-bloat --strict')}
                      className="text-xs text-[#dfdedb] hover:text-white underline cursor-pointer shrink-0"
                    >
                      Copy
                    </button>
                  </div>
                </div>
                <div>
                  <span className="text-[#9e9d99] font-sans text-xs block mb-2">Send telemetry from custom CI runner:</span>
                  <div className="p-4 rounded-xl bg-[#1e1d18] border border-[#dfdedb]/12 text-[#dfdedb] flex items-center justify-between gap-4">
                    <code>curl -X POST https://api.deployguard.dev/v1/telemetry -H "Authorization: Bearer $DG_TOKEN" -d @stats.json</code>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>
  );
}
