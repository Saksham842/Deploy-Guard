import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const WORKFLOWS = {
  vite: `name: DeployGuard Bundle Stats

on:
  pull_request:
    branches: ['**']
  push:
    branches: [main, master]

jobs:
  bundle-stats:
    runs-on: ubuntu-latest
    name: Upload bundle stats for DeployGuard
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci || npm install
      - run: npm run build
      - name: Extract Vite Bundle Stats
        run: |
          node -e "
            const fs = require('fs');
            const path = require('path');
            const distDir = 'dist/assets';
            const files = fs.existsSync(distDir) ? fs.readdirSync(distDir) : [];
            const assets = files.map(f => ({
              name: f,
              size: fs.statSync(path.join(distDir, f)).size
            }));
            fs.mkdirSync('dist', { recursive: true });
            fs.writeFileSync('dist/stats.json', JSON.stringify({ format: 'vite', assets }));
          "
      - uses: actions/upload-artifact@v4
        with:
          name: bundle-stats
          path: dist/stats.json
          retention-days: 7`,

  next: `name: DeployGuard Next.js Stats

on:
  pull_request:
    branches: ['**']
  push:
    branches: [main, master]

jobs:
  bundle-stats:
    runs-on: ubuntu-latest
    name: Upload Next.js stats for DeployGuard
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: |
          npm ci || npm install
          npm run build
      - name: Extract Next.js Client Chunks
        run: |
          node -e "
            const fs = require('fs');
            const path = require('path');
            function walk(dir) {
              if (!fs.existsSync(dir)) return [];
              return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
                const p = path.join(dir, d.name);
                return d.isDirectory() ? walk(p) : [{ name: p, size: fs.statSync(p).size }];
              });
            }
            const assets = walk('.next/static');
            fs.mkdirSync('dist', { recursive: true });
            fs.writeFileSync('dist/stats.json', JSON.stringify({ format: 'next', assets }));
          "
      - uses: actions/upload-artifact@v4
        with:
          name: bundle-stats
          path: dist/stats.json
          retention-days: 7`,

  db: `steps:
  - name: Run Integration Tests with Query Telemetry
    env:
      DEPLOYGUARD_TRACE_SQL: 'true'
    run: npm test -- --reporter=json --outputFile=test-results.json

  - name: Upload Query & Latency Telemetry
    uses: actions/upload-artifact@v4
    with:
      name: query-telemetry
      path: test-results.json`,
};

const SECTIONS = [
  { id: 'setup', label: 'Quick Setup' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'nlp', label: 'AI Causation' },
  { id: 'thresholds', label: 'Thresholds' },
  { id: 'faq', label: 'FAQ' },
];

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'GitHub Webhook',
    desc: 'Receives pull_request events (opened, synchronize) and validates HMAC-SHA256 signatures before queuing.',
    code: 'pull_request.synchronize',
  },
  {
    step: '02',
    title: 'Runner Build & Artifact',
    desc: 'Your GitHub Actions runner builds the app and uploads only stats.json metadata—never your source code.',
    code: 'dist/stats.json',
  },
  {
    step: '03',
    title: 'Baseline Delta Engine',
    desc: 'Compares PR chunk sizes, SQL query counts, and p95 latency against the latest passing main branch baseline.',
    code: 'delta = (head - base) / base',
  },
  {
    step: '04',
    title: 'Groq LLaMA 3.1 Causation',
    desc: 'Classifies regressions (new_dependency, n_plus_one_query, unindexed_scan) and posts an actionable PR comment.',
    code: 'llama-3.1-8b-instant',
  },
];

const FAQS = [
  {
    q: 'Does DeployGuard ever read or store our source code?',
    a: 'No. Your GitHub Actions runner executes the build inside your own runner container. Only the generated stats.json metadata (asset names and byte sizes) is uploaded as an artifact.',
  },
  {
    q: 'Which frontend bundlers are supported out of the box?',
    a: 'Vite, Next.js (App and Pages routers), Webpack 5, and Create React App. Any build tool that emits static assets can output a { format: "custom", assets: [...] } JSON file.',
  },
  {
    q: 'How are main branch baselines updated?',
    a: 'Baselines are promoted only when a pull request merges into main/master and passes all configured performance thresholds. Regressed branches never pollute your baseline.',
  },
  {
    q: 'Can I customize thresholds per repository?',
    a: 'Yes. Open any repository in the Dashboard and click Thresholds to set custom limits for bundle growth (%), max SQL queries, and API p95 latency (ms).',
  },
];

export default function Docs() {
  const [activeSection, setActiveSection] = useState('setup');
  const [setupMode, setSetupMode] = useState('auto');
  const [bundlerTab, setBundlerTab] = useState('vite');
  const [copiedKey, setCopiedKey] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="pb-6 border-b border-[#26251e]/12"
      >
        <div className="text-xs font-mono font-semibold uppercase tracking-wider text-[#2456d6] mb-2">
          Documentation
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#26251e] mb-2">
          DeployGuard Reference
        </h1>
        <p className="text-base text-[#5a5850] max-w-2xl">
          Setup guides, GitHub Actions workflow templates, baseline delta math, and Groq AI causation rules.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Documentation sections"
      >
        {SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveSection(sec.id)}
              className={`px-4 min-h-[44px] rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#2456d6] text-white'
                  : 'bg-[#f5f4f1] text-[#5a5850] border border-[#26251e]/12 hover:text-[#26251e]'
              }`}
            >
              {sec.label}
            </button>
          );
        })}
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {activeSection === 'setup' && (
            <div className="space-y-6">
              <div className="dg-card p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#26251e]">Installation mode</h2>
                    <p className="text-sm text-[#5a5850]">
                      Choose automatic GitHub App PR setup or add the workflow YAML manually.
                    </p>
                  </div>
                  <div className="flex gap-2 p-1 rounded-full bg-[#dfdedb] border border-[#26251e]/10 self-start">
                    <button
                      type="button"
                      onClick={() => setSetupMode('auto')}
                      className={`px-4 min-h-[38px] rounded-full text-xs font-semibold cursor-pointer ${
                        setupMode === 'auto' ? 'bg-[#26251e] text-[#dfdedb]' : 'text-[#5a5850]'
                      }`}
                    >
                      Automatic PR
                    </button>
                    <button
                      type="button"
                      onClick={() => setSetupMode('manual')}
                      className={`px-4 min-h-[38px] rounded-full text-xs font-semibold cursor-pointer ${
                        setupMode === 'manual' ? 'bg-[#26251e] text-[#dfdedb]' : 'text-[#5a5850]'
                      }`}
                    >
                      Manual YAML
                    </button>
                  </div>
                </div>

                {setupMode === 'auto' ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { n: '1', title: 'Install GitHub App', body: 'Authorize DeployGuard on the repositories you want to gate. Takes under 60 seconds.' },
                      { n: '2', title: 'Merge Setup PR', body: 'DeployGuard automatically opens a PR adding .github/workflows/deployguard.yml for your bundler.' },
                      { n: '3', title: 'Open any Pull Request', body: 'Every new PR runs against your main baseline and posts bundle, SQL, and p95 diagnostics.' },
                    ].map((s) => (
                      <div key={s.n} className="p-5 rounded-xl bg-[#dfdedb]/70 border border-[#26251e]/10">
                        <span className="inline-flex w-7 h-7 rounded-full bg-[#2456d6] text-white font-mono text-xs font-bold items-center justify-center mb-3">
                          {s.n}
                        </span>
                        <h3 className="text-base font-bold text-[#26251e] mb-1.5">{s.title}</h3>
                        <p className="text-sm text-[#5a5850] leading-relaxed">{s.body}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex gap-2">
                        {[
                          { id: 'vite', label: 'Vite' },
                          { id: 'next', label: 'Next.js' },
                          { id: 'db', label: 'SQL & Latency' },
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setBundlerTab(tab.id)}
                            className={`px-3.5 min-h-[38px] rounded-full text-xs font-mono font-semibold cursor-pointer ${
                              bundlerTab === tab.id ? 'bg-[#2456d6] text-white' : 'bg-[#dfdedb] text-[#26251e]'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(WORKFLOWS[bundlerTab], bundlerTab)}
                        className="dg-btn dg-btn-secondary text-xs min-h-[38px]"
                      >
                        {copiedKey === bundlerTab ? 'Copied YAML' : 'Copy YAML'}
                      </button>
                    </div>

                    <pre className="p-5 rounded-xl bg-[#1e1d18] text-[#dfdedb] font-mono text-xs leading-relaxed overflow-x-auto border border-[#26251e]/20">
                      <code>{WORKFLOWS[bundlerTab]}</code>
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'architecture' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PIPELINE_STEPS.map((item) => (
                <div key={item.step} className="dg-card p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#26251e] text-[#dfdedb]">
                      Step {item.step}
                    </span>
                    <code className="text-xs font-mono text-[#2456d6]">{item.code}</code>
                  </div>
                  <h3 className="text-lg font-bold text-[#26251e]">{item.title}</h3>
                  <p className="text-sm text-[#5a5850] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          )}

          {activeSection === 'nlp' && (
            <div className="dg-card p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#26251e] mb-1">Root-cause causation engine</h2>
                <p className="text-sm text-[#5a5850]">
                  When a PR exceeds your performance budget, DeployGuard combines diff telemetry with Groq LLaMA 3.1-8b to classify the cause and suggest a fix.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { type: 'new_dependency', desc: 'Flags heavy third-party packages added to package.json that inflate client chunks.' },
                  { type: 'n_plus_one_query', desc: 'Detects loop-induced SQL query spikes against your integration test baseline.' },
                  { type: 'dead_code_elimination', desc: 'Confirms bundle reductions when tree-shaking or route-splitting succeeds.' },
                ].map((c) => (
                  <div key={c.type} className="p-4 rounded-xl bg-[#dfdedb]/70 border border-[#26251e]/10 space-y-2">
                    <code className="text-xs font-mono font-semibold text-[#2456d6] block">{c.type}</code>
                    <p className="text-sm text-[#5a5850] leading-relaxed">{c.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'thresholds' && (
            <div className="dg-card p-6 sm:p-8 space-y-5">
              <h2 className="text-xl font-bold text-[#26251e]">Default threshold gates</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-[#26251e]/15 text-xs font-mono uppercase text-[#5a5850]">
                      <th className="py-3 pr-4">Metric</th>
                      <th className="py-3 pr-4">Default Limit</th>
                      <th className="py-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#26251e]/10 text-[#26251e]">
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold">Bundle Size Growth</td>
                      <td className="py-3.5 pr-4 font-mono text-[#2456d6]">+10%</td>
                      <td className="py-3.5 text-[#5a5850]">Maximum allowed JS/CSS bundle increase relative to main.</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold">Max SQL Queries</td>
                      <td className="py-3.5 pr-4 font-mono text-[#2456d6]">20 queries</td>
                      <td className="py-3.5 text-[#5a5850]">Ceiling for SQL executions per test suite run.</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold">API p95 Latency</td>
                      <td className="py-3.5 pr-4 font-mono text-[#2456d6]">200 ms</td>
                      <td className="py-3.5 text-[#5a5850]">95th-percentile endpoint response ceiling.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === 'faq' && (
            <div className="space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="dg-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 font-semibold text-[#26251e] cursor-pointer min-h-[52px]"
                    >
                      <span>{item.q}</span>
                      <span className="font-mono text-lg text-[#2456d6] shrink-0">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-[#5a5850] leading-relaxed border-t border-[#26251e]/10 pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
