import { useState } from 'react';
import { api } from '../api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function parseSections(reportText) {
  if (!reportText || typeof reportText !== 'string') return null;

  const strengthsMatch = reportText.match(/✅\s*Strengths:?([\s\S]*?)(?=⚠️\s*Risks|🔧\s*Recommendations|$)/i);
  const risksMatch = reportText.match(/⚠️\s*Risks:?([\s\S]*?)(?=🔧\s*Recommendations|$)/i);
  const recsMatch = reportText.match(/🔧\s*Recommendations:?([\s\S]*?)$/i);

  if (strengthsMatch || risksMatch || recsMatch) {
    return {
      strengths: strengthsMatch ? strengthsMatch[1].trim() : '',
      risks: risksMatch ? risksMatch[1].trim() : '',
      recommendations: recsMatch ? recsMatch[1].trim() : '',
    };
  }
  return null;
}

export default function AIReviewCard({ repoId }) {
  const [report, setReport] = useState(null);
  const [trendWarning, setTrendWarning] = useState(null);
  const [chunkDiff, setChunkDiff] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await api.getAiReview(repoId.owner, repoId.name);
      setReport(data.report);
      setTrendWarning(data.trend_warning ?? null);
      setChunkDiff(data.chunk_diff ?? []);
    } catch {
      setReport('AI review temporarily unavailable.');
      setTrendWarning(null);
      setChunkDiff([]);
    } finally {
      setLoading(false);
    }
  };

  const sections = parseSections(report);

  const chartData = chunkDiff.map((c) => {
    const deltaKb = Math.round(((c.after_bytes - c.before_bytes) / 1024) * 10) / 10;
    return {
      name: c.chunk_name.length > 22 ? `…${c.chunk_name.slice(-20)}` : c.chunk_name,
      fullName: c.chunk_name,
      deltaKb,
      beforeKb: Math.round(c.before_bytes / 1024),
      afterKb: Math.round(c.after_bytes / 1024),
    };
  });

  return (
    <div className="dg-card p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#2456d6]" />

      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-lg font-bold text-[#26251e]">
              AI Health &amp; Regression Diagnostics
            </h2>
            <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#2456d6]/10 text-[#2456d6]">
              Groq LLaMA 3.1
            </span>
          </div>
          <p className="text-sm text-[#5a5850] mt-0.5">
            Automated intelligence across commit patterns, bundle chunk shifts, and recurrence trends.
          </p>
        </div>

        {report && !loading && (
          <button type="button" onClick={handleGenerate} className="dg-btn dg-btn-secondary text-xs min-h-[38px]">
            Re-run audit
          </button>
        )}
      </div>

      {!report && !loading && (
        <div className="text-center py-10 border border-dashed border-[#26251e]/20 rounded-xl bg-[#dfdedb]/40">
          <p className="text-sm text-[#5a5850] mb-4 max-w-md mx-auto">
            Run an on-demand audit to evaluate performance health, identify root causes, and detect recurring regression patterns.
          </p>
          <button type="button" onClick={handleGenerate} className="dg-btn dg-btn-primary text-xs">
            Run AI Health Audit
          </button>
        </div>
      )}

      {loading && (
        <div className="py-10 text-center space-y-3">
          <div className="w-6 h-6 border-2 border-[#2456d6] border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="text-xs font-mono text-[#5a5850]">
            Analyzing check history with Groq LLaMA 3.1...
          </div>
        </div>
      )}

      {report && !loading && (
        <div className="space-y-5">
          {trendWarning && (
            <div className="p-4 rounded-xl bg-[#d97706]/10 border border-[#d97706]/30 text-sm text-[#92400e]">
              <strong className="font-mono text-xs uppercase block mb-1">Trend Warning</strong>
              {trendWarning}
            </div>
          )}

          {sections ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sections.strengths && (
                <div className="p-4 rounded-xl bg-[#0fa86e]/10 border border-[#0fa86e]/25">
                  <div className="text-xs font-mono font-bold uppercase text-[#0b7a50] mb-2">Strengths</div>
                  <div className="text-sm text-[#26251e] whitespace-pre-line leading-relaxed">{sections.strengths}</div>
                </div>
              )}
              {sections.risks && (
                <div className="p-4 rounded-xl bg-[#d92d20]/10 border border-[#d92d20]/25">
                  <div className="text-xs font-mono font-bold uppercase text-[#b42318] mb-2">Risks</div>
                  <div className="text-sm text-[#26251e] whitespace-pre-line leading-relaxed">{sections.risks}</div>
                </div>
              )}
              {sections.recommendations && (
                <div className="p-4 rounded-xl bg-[#2456d6]/10 border border-[#2456d6]/25">
                  <div className="text-xs font-mono font-bold uppercase text-[#2456d6] mb-2">Recommendations</div>
                  <div className="text-sm text-[#26251e] whitespace-pre-line leading-relaxed">{sections.recommendations}</div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#dfdedb]/60 border border-[#26251e]/12 text-sm text-[#26251e] whitespace-pre-line leading-relaxed">
              {report}
            </div>
          )}

          {chartData.length > 0 && (
            <div className="pt-4 border-t border-[#26251e]/10">
              <h3 className="text-xs font-mono font-semibold uppercase text-[#5a5850] mb-3">
                Chunk Delta Breakdown (KB)
              </h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: '#5a5850', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                  <YAxis tick={{ fill: '#5a5850', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#26251e',
                      border: 'none',
                      borderRadius: '10px',
                      color: '#dfdedb',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono',
                    }}
                  />
                  <Bar dataKey="deltaKb" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.deltaKb > 0 ? '#d92d20' : '#0fa86e'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
