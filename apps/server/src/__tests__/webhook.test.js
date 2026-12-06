const { buildComment, buildSummary } = require('../comment');

describe('Comment builder', () => {
  const METRICS_PASS = [
    { key: 'bundle_kb', label: 'Bundle Size', before: 400, after: 405, delta: 1.25, unit: 'KB', threshold: 10, passed: true },
  ];
  const METRICS_FAIL = [
    { key: 'bundle_kb', label: 'Bundle Size', before: 400, after: 480, delta: 20.0, unit: 'KB', threshold: 10, passed: false },
  ];
  const CAUSES = [
    { cause_type: 'new_dependency', detail: 'Added packages: lodash', confidence: 0.95 },
  ];
  const PKG_DIFF = { added: ['lodash'], removed: [], upgraded: [] };

  test('buildComment contains metric table', () => {
    const comment = buildComment(METRICS_PASS, [], {});
    expect(comment).toContain('| Metric |');
    expect(comment).toContain('Bundle Size');
  });

  test('buildComment includes cause block when causes present', () => {
    const comment = buildComment(METRICS_FAIL, CAUSES, PKG_DIFF);
    expect(comment).toContain('new dependency');
    expect(comment).toContain('95% confidence');
    expect(comment).toContain('lodash');
  });

  test('buildSummary returns green message when all pass', () => {
    const summary = buildSummary(METRICS_PASS, []);
    expect(summary).toContain('✅');
  });

  test('buildSummary includes failing metric names', () => {
    const summary = buildSummary(METRICS_FAIL, CAUSES);
    expect(summary).toContain('Bundle Size');
    expect(summary).toContain('+20.0%');
  });
});
