import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

export default function MetricChart({ checks, metric = 'bundle_kb', label = 'Bundle Size', threshold, baselineValue }) {
  const data = [...checks]
    .reverse()
    .map((c) => ({
      name: `#${c.pr_number}`,
      value: c.results?.[metric]?.after ?? null,
      passed: c.status === 'pass',
    }))
    .filter((d) => d.value !== null);

  if (data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-[#5a5850] text-sm font-mono">
        No checks yet — open a PR to record your first baseline
      </div>
    );
  }

  const lastCheck = data[data.length - 1];
  const isPass = lastCheck?.passed;
  const strokeColor = isPass ? '#0fa86e' : '#d92d20';
  const gradientId = isPass ? 'dg-gradient-pass' : 'dg-gradient-fail';

  const CustomTooltip = ({ active, payload, label: l }) => {
    if (!active || !payload?.length) return null;
    const item = payload[0];
    return (
      <div className="bg-[#26251e] text-[#dfdedb] rounded-xl px-3.5 py-2.5 text-xs shadow-lg font-mono">
        <div className="text-[#9e9d99] text-[10px] mb-1 uppercase">Pull Request {l}</div>
        <div className="flex items-center gap-2">
          <span>{label}:</span>
          <span className="font-bold text-sm" style={{ color: strokeColor }}>
            {item.value} KB
          </span>
        </div>
      </div>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={230}>
      <AreaChart data={data} margin={{ top: 12, right: 12, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="dg-gradient-pass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0fa86e" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#0fa86e" stopOpacity={0.0} />
          </linearGradient>
          <linearGradient id="dg-gradient-fail" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d92d20" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#d92d20" stopOpacity={0.0} />
          </linearGradient>
        </defs>

        <XAxis
          dataKey="name"
          tick={{ fill: '#5a5850', fontSize: 11, fontFamily: 'JetBrains Mono' }}
          axisLine={{ stroke: 'rgba(38,37,30,0.15)' }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#5a5850', fontSize: 11, fontFamily: 'JetBrains Mono' }}
          axisLine={{ stroke: 'rgba(38,37,30,0.15)' }}
          tickLine={false}
          domain={['auto', 'auto']}
        />
        <Tooltip content={<CustomTooltip />} />

        {baselineValue !== undefined && baselineValue !== null && (
          <ReferenceLine
            y={baselineValue}
            stroke="rgba(38,37,30,0.35)"
            strokeDasharray="4 4"
            label={{ value: 'Baseline', fill: '#5a5850', fontSize: 10, position: 'insideTopLeft', fontFamily: 'JetBrains Mono' }}
          />
        )}

        {threshold && (
          <ReferenceLine
            y={threshold}
            stroke="rgba(217, 45, 32, 0.7)"
            strokeDasharray="3 3"
            label={{ value: 'Budget Limit', fill: '#d92d20', fontSize: 10, position: 'insideTopRight', fontFamily: 'JetBrains Mono' }}
          />
        )}

        <Area
          type="monotone"
          dataKey="value"
          stroke={strokeColor}
          strokeWidth={2.5}
          fill={`url(#${gradientId})`}
          dot={{ r: 3.5, fill: strokeColor, strokeWidth: 2, stroke: '#f5f4f1' }}
          activeDot={{ r: 5, strokeWidth: 0, fill: strokeColor }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
