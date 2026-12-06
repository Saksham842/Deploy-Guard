import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Badge from '../ui/Badge';

export default function CheckRow({ check, owner, name }) {
  const [expanded, setExpanded] = useState(false);
  const delta = check.results?.bundle_kb?.delta;
  const isPass = check.status === 'pass';
  const isFail = check.status === 'fail';

  const stripeColor = isPass ? '#0fa86e' : isFail ? '#d92d20' : '#d97706';

  const deltaStr = delta != null ? `${delta > 0 ? '+' : ''}${delta.toFixed(1)}%` : '—';
  const deltaClass =
    delta != null
      ? delta > 0
        ? 'bg-[#d92d20]/10 text-[#b42318]'
        : 'bg-[#0fa86e]/10 text-[#0b7a50]'
      : 'text-[#5a5850]';

  const date = new Date(check.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const causes = check.causes || [];
  const topCause = causes[0];

  return (
    <>
      <tr
        onClick={() => setExpanded(!expanded)}
        className="cursor-pointer transition-colors hover:bg-[#dfdedb]/50 border-b border-[#26251e]/10"
        style={{ borderLeft: `3px solid ${stripeColor}` }}
      >
        <td className="py-3.5 px-4 font-mono text-xs">
          <a
            href={`https://github.com/${owner}/${name}/pull/${check.pr_number}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-[#2456d6] hover:underline font-semibold"
          >
            #{check.pr_number}
          </a>
        </td>
        <td className="py-3.5 px-4">
          <Badge status={check.status} />
        </td>
        <td className="py-3.5 px-4">
          <span className={`font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full inline-block ${deltaClass}`}>
            {deltaStr}
          </span>
        </td>
        <td className="py-3.5 px-4 text-xs">
          {topCause ? (
            <span className="font-mono text-[#26251e] bg-[#dfdedb] px-2.5 py-0.5 rounded border border-[#26251e]/12">
              {topCause.cause_type} ({Math.round(topCause.confidence * 100)}%)
            </span>
          ) : (
            <span className="text-[#5a5850] font-mono">—</span>
          )}
        </td>
        <td className="py-3.5 px-4 text-right font-mono text-xs text-[#5a5850]">
          <span className="mr-2">{date}</span>
          <span className="inline-block font-bold text-[#2456d6]">{expanded ? '▾' : '›'}</span>
        </td>
      </tr>

      <AnimatePresence>
        {expanded && (
          <tr>
            <td colSpan={5} className="p-0 border-b border-[#26251e]/10">
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="bg-[#dfdedb]/60 border-l-[3px] border-l-[#2456d6] px-6 py-4 text-xs space-y-2.5">
                  <div className="flex flex-wrap items-center gap-4 text-[#5a5850] font-mono">
                    {check.results?.bundle_kb && (
                      <span>
                        Bundle: {check.results.bundle_kb.before} KB → {check.results.bundle_kb.after} KB
                      </span>
                    )}
                    {check.results?.query_count && (
                      <span>
                        Queries: {check.results.query_count.before} → {check.results.query_count.after}
                      </span>
                    )}
                    {check.results?.api_p95_ms && (
                      <span>
                        API p95: {check.results.api_p95_ms.before}ms → {check.results.api_p95_ms.after}ms
                      </span>
                    )}
                  </div>

                  {causes.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {causes.map((cause, idx) => (
                        <div key={idx} className="text-[#26251e]">
                          <span className="font-mono font-semibold text-[#2456d6]">{cause.cause_type}:</span>{' '}
                          <span>{cause.detail}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </>
  );
}
