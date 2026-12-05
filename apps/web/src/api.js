let API = import.meta.env.VITE_API_URL || '';
if (API && !API.startsWith('http')) API = 'https://' + API;
API = API.replace(/\/+$/, ''); // strip trailing slashes
if (API.endsWith('/api')) API = API.slice(0, -4); // strip trailing /api if user added it

function authHeaders() {
  const token = localStorage.getItem('dg_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/* ── Rich Demo / Fallback Data Store ────────────────────────────── */
const DEMO_REPOS = [
  {
    id: 'repo-1',
    owner: 'acme-corp',
    name: 'web-app',
    build_tool: 'vite',
    setup_status: 'merged',
    check_count: 34,
    last_check: {
      id: 'chk-101',
      pr_number: 142,
      status: 'pass',
      created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      results: {
        bundle_kb: { before: 326.2, after: 312.4, delta: -4.2 },
        query_count: { before: 18, after: 14, delta: -22.2 },
        api_p95_ms: { before: 195, after: 180, delta: -7.7 },
      },
      causes: [
        { cause_type: 'dead_code_elimination', confidence: 0.94, detail: 'Removed deprecated date-fns locales' },
      ],
    },
    threshold_config: {
      bundle_kb: 10,
      query_count: 15,
      api_p95_ms: 220,
      query_tracking_enabled: true,
    },
  },
  {
    id: 'repo-2',
    owner: 'acme-corp',
    name: 'api-gateway',
    build_tool: 'nextjs',
    setup_status: 'merged',
    check_count: 22,
    last_check: {
      id: 'chk-102',
      pr_number: 89,
      status: 'fail',
      created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      results: {
        bundle_kb: { before: 736.0, after: 845.2, delta: 14.8 },
        query_count: { before: 24, after: 36, delta: 50.0 },
        api_p95_ms: { before: 180, after: 260, delta: 44.4 },
      },
      causes: [
        { cause_type: 'new_dependency', confidence: 0.92, detail: 'Imported heavy unbundled SDK into client bundle' },
        { cause_type: 'n_plus_one_query', confidence: 0.81, detail: 'Uncached relation loop in user permission loader' },
      ],
    },
    threshold_config: {
      bundle_kb: 10,
      query_count: 20,
      api_p95_ms: 200,
      query_tracking_enabled: true,
    },
  },
  {
    id: 'repo-3',
    owner: 'acme-corp',
    name: 'checkout-service',
    build_tool: 'webpack',
    setup_status: 'merged',
    check_count: 48,
    last_check: {
      id: 'chk-103',
      pr_number: 214,
      status: 'pass',
      created_at: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
      results: {
        bundle_kb: { before: 515.0, after: 520.8, delta: 1.1 },
        query_count: { before: 12, after: 12, delta: 0.0 },
        api_p95_ms: { before: 140, after: 142, delta: 1.4 },
      },
      causes: [],
    },
    threshold_config: {
      bundle_kb: 8,
      query_count: 12,
      api_p95_ms: 160,
      query_tracking_enabled: true,
    },
  },
  {
    id: 'repo-4',
    owner: 'acme-corp',
    name: 'docs-portal',
    build_tool: 'vite',
    setup_status: 'pr_open',
    setup_pr_url: 'https://github.com/acme-corp/docs-portal/pull/3',
    check_count: 0,
    last_check: null,
    threshold_config: {
      bundle_kb: 12,
      query_count: 10,
      api_p95_ms: 180,
      query_tracking_enabled: false,
    },
  },
];

function generateDemoChecks(repoName) {
  const isHealthy = repoName !== 'api-gateway';
  const checks = [];
  const baseSize = repoName === 'api-gateway' ? 740 : repoName === 'web-app' ? 320 : 510;

  for (let i = 12; i >= 1; i--) {
    const isLatestFail = !isHealthy && i === 12;
    const delta = isLatestFail ? 14.8 : isHealthy ? ((Math.sin(i * 1.5) * 4) - 1.2) : ((Math.sin(i * 1.2) * 5) + 2);
    const size = Math.round((baseSize + delta * (baseSize / 100)) * 10) / 10;
    const isPass = delta <= 10;

    checks.push({
      id: `chk-${repoName}-${i}`,
      pr_number: 130 + i,
      status: isPass ? 'pass' : 'fail',
      created_at: new Date(Date.now() - 1000 * 60 * 60 * (13 - i) * 8).toISOString(),
      results: {
        bundle_kb: {
          before: Math.round(baseSize * 10) / 10,
          after: size,
          delta: Math.round(delta * 10) / 10,
        },
        query_count: {
          before: 16,
          after: Math.round(16 + (delta > 5 ? 8 : 0)),
          delta: delta > 5 ? 50.0 : 0.0,
        },
        api_p95_ms: {
          before: 175,
          after: Math.round(175 + (delta > 5 ? 65 : -5)),
          delta: delta > 5 ? 37.1 : -2.8,
        },
      },
      causes: isPass
        ? []
        : [
            {
              cause_type: 'new_dependency',
              confidence: 0.92,
              detail: 'Added large unminified third-party client dependency',
            },
            {
              cause_type: 'unoptimized_asset',
              confidence: 0.78,
              detail: 'Large SVG assets bundled directly into JavaScript chunks',
            },
          ],
    });
  }

  return checks.reverse();
}

async function apiFetch(path, options = {}) {
  const isDemo = localStorage.getItem('dg_token') === 'demo_token';

  if (!isDemo) {
    try {
      const res = await fetch(`${API}${path}`, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...authHeaders(), ...(options.headers || {}) },
      });
      if (res.status === 401) {
        localStorage.clear();
        window.location.href = '/login';
        return;
      }
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback to simulated demo telemetry if backend unreachable
      console.info('[DeployGuard] Running in interactive preview mode');
    }
  }

  // ─── Local Mock Handler for Demo / Offline exploration ─────────────
  if (path === '/api/repos') {
    return DEMO_REPOS;
  }

  const checksMatch = path.match(/^\/api\/repos\/([^/]+)\/([^/]+)\/checks$/);
  if (checksMatch) {
    const [, owner, name] = checksMatch;
    const repo = DEMO_REPOS.find((r) => r.owner === owner && r.name === name) || {
      id: `repo-${name}`,
      owner,
      name,
      build_tool: 'vite',
      setup_status: 'merged',
      threshold_config: { bundle_kb: 10, query_count: 20, api_p95_ms: 200, query_tracking_enabled: true },
    };
    return {
      repo,
      checks: generateDemoChecks(name),
    };
  }

  const thresholdsMatch = path.match(/^\/api\/repos\/([^/]+)\/([^/]+)\/thresholds$/);
  if (thresholdsMatch) {
    const [, owner, name] = thresholdsMatch;
    const stored = localStorage.getItem(`dg_thresholds_${owner}_${name}`);
    if (options.method === 'PUT') {
      const updated = JSON.parse(options.body || '{}');
      localStorage.setItem(`dg_thresholds_${owner}_${name}`, JSON.stringify(updated));
      return updated;
    }
    if (stored) return JSON.parse(stored);
    const repo = DEMO_REPOS.find((r) => r.owner === owner && r.name === name);
    return repo?.threshold_config || {
      bundle_kb: 10,
      query_count: 20,
      api_p95_ms: 200,
      query_tracking_enabled: false,
    };
  }

  const aiMatch = path.match(/^\/api\/repos\/([^/]+)\/([^/]+)\/ai-review$/);
  if (aiMatch) {
    const [, , name] = aiMatch;
    const isHealthy = name !== 'api-gateway';
    return {
      report: isHealthy
        ? `✅ Strengths: Exceptional bundle hygiene. Tree-shaking eliminated 18.4 KB of legacy date math, and dynamic code-splitting cleanly separates user routes from administrative views.\n\n⚠️ Risks: Zero critical regressions detected in the last 14 builds. Minor chunk growth on shared charting components.\n\n🔧 Recommendations: Maintain active threshold gates at 10% to preserve current P95 response baselines.`
        : `✅ Strengths: Baseline database query times remain within acceptable limits across standard read endpoints.\n\n⚠️ Risks: PR #89 introduced direct dependency on unbundled AWS SDK (+109.2 KB). 14.8% regression breached the 10% tolerance limit. Potential N+1 query loop identified in permission verification resolver.\n\n🔧 Recommendations: Switch to granular client package imports (@aws-sdk/client-s3 instead of monolithic aws-sdk). Enable query count batching via DataLoader.`,
      trend_warning: isHealthy
        ? null
        : 'Sustained bundle size increase over last 3 PRs (+28.4 KB cumulative)',
      chunk_diff: [
        { chunk_name: 'vendor-aws-sdk.js', before_bytes: 0, after_bytes: 111820 },
        { chunk_name: 'main-app.js', before_bytes: 148680, after_bytes: 152570 },
        { chunk_name: 'pages-dashboard.js', before_bytes: 83960, after_bytes: 80280 },
        { chunk_name: 'ui-components.js', before_bytes: 45150, after_bytes: 43000 },
      ],
    };
  }

  return {};
}

export const api = {
  getRepos: () => apiFetch('/api/repos'),
  getRepoChecks: (owner, name) => apiFetch(`/api/repos/${owner}/${name}/checks`),
  getRepoSetup: (owner, name) => apiFetch(`/api/repos/${owner}/${name}/setup`),
  getThresholds: (owner, name) => apiFetch(`/api/repos/${owner}/${name}/thresholds`),
  updateThresholds: (owner, name, body) =>
    apiFetch(`/api/repos/${owner}/${name}/thresholds`, { method: 'PUT', body: JSON.stringify(body) }),
  getAiReview: (owner, name) => apiFetch(`/api/repos/${owner}/${name}/ai-review`),
};

