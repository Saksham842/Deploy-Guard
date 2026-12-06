export default function Badge({ status }) {
  const config = {
    pass: {
      label: 'PASS',
      dotClass: 'bg-[#0fa86e]',
      containerClass: 'bg-[#0fa86e]/12 text-[#0b7a50] border-[#0fa86e]/30',
    },
    fail: {
      label: 'FAIL',
      dotClass: 'bg-[#d92d20]',
      containerClass: 'bg-[#d92d20]/12 text-[#b42318] border-[#d92d20]/30',
    },
    pending: {
      label: 'RUNNING',
      dotClass: 'bg-[#d97706]',
      containerClass: 'bg-[#d97706]/12 text-[#b45309] border-[#d97706]/30',
    },
    error: {
      label: 'ERROR',
      dotClass: 'bg-[#5a5850]',
      containerClass: 'bg-[#d3d2ce] text-[#26251e] border-[#26251e]/20',
    },
  };

  const { label, dotClass, containerClass } = config[status] || config.error;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-semibold tracking-wide uppercase select-none ${containerClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  );
}
