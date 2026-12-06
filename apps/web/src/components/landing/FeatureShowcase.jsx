import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const USP_CARDS = [
  {
    title: 'Catch bundle bloat',
    desc: 'Compare every PR chunk against your main branch baseline in real time. Block unminified SDKs, duplicate polyfills, and accidental tree-shaking regressions before they ever ship to users.',
    anim: 'circles',
    preview: { label: 'Bundle delta', value: '-13.8 KB (-4.2%)', status: 'PASSED' },
  },
  {
    title: 'Eliminate N+1 queries',
    desc: 'Instrument your integration test suite to count every SQL execution per request. Flag unindexed scans, loop-induced relation queries, and ORM regressions automatically on every commit.',
    anim: 'stack',
    preview: { label: 'SQL queries', value: '14 / 18 baseline', status: 'PASSED' },
  },
  {
    title: 'Guard p95 latency',
    desc: 'Track 95th-percentile endpoint response times across your critical API routes. Enforce strict latency ceilings per repository so slow database or serialization code never reaches production.',
    anim: 'pulse',
    preview: { label: 'API p95', value: '42 ms (-16%)', status: 'PASSED' },
  },
  {
    title: 'AI root-cause engine',
    desc: 'When a threshold trips, Groq LLaMA 3.1 correlates package.json diffs with chunk deltas and query traces to pinpoint the exact cause and post a ready-to-apply fix directly on your PR.',
    anim: 'orbit',
    preview: { label: 'Groq LLaMA 3.1', value: '0.94 confidence', status: 'VERIFIED' },
  },
];

function CardGraphic({ type }) {
  if (type === 'circles') {
    return (
      <div className="flex items-center mb-4 h-9" aria-hidden="true">
        <motion.span
          animate={{ x: [0, 6, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-8 h-8 rounded-full bg-[#1b222a]"
        />
        <motion.span
          animate={{ x: [-10, -4, -10] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-8 h-8 rounded-full bg-[#1b222a]/45"
        />
        <span className="w-8 h-8 rounded-full bg-[#1b222a]/20 -ml-4" />
      </div>
    );
  }
  if (type === 'stack') {
    return (
      <div className="flex items-end gap-1.5 mb-4 h-9" aria-hidden="true">
        <motion.span
          animate={{ height: ['16px', '30px', '16px'] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="w-2.5 rounded-sm bg-[#1b222a]"
        />
        <motion.span
          animate={{ height: ['30px', '18px', '30px'] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="w-2.5 rounded-sm bg-[#1b222a]/60"
        />
        <motion.span
          animate={{ height: ['20px', '34px', '20px'] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
          className="w-2.5 rounded-sm bg-[#1b222a]/35"
        />
      </div>
    );
  }
  if (type === 'pulse') {
    return (
      <div className="relative flex items-center mb-4 h-9 w-9" aria-hidden="true">
        <motion.span
          animate={{ scale: [1, 1.45, 1], opacity: [0.45, 0.1, 0.45] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-full bg-[#1b222a]"
        />
        <span className="relative w-5 h-5 mx-auto rounded-full bg-[#1b222a]" />
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 mb-4 h-9" aria-hidden="true">
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        className="w-7 h-7 rounded-lg border-2 border-[#1b222a] flex items-center justify-center"
      >
        <span className="w-2 h-2 rounded-full bg-[#1b222a]" />
      </motion.span>
      <span className="w-5 h-1.5 rounded-full bg-[#1b222a]/35" />
    </div>
  );
}

export default function ContiantSections() {
  const [activeIndex, setActiveIndex] = useState(0);
  const pinContainerRef = useRef(null);
  const cardTrackRef = useRef(null);
  const uspUnderlineRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      if (uspUnderlineRef.current) {
        const paths = uspUnderlineRef.current.querySelectorAll('path');
        paths.forEach((p) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        gsap.to(paths, {
          strokeDashoffset: 0,
          duration: 0.75,
          stagger: 0.14,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: pinContainerRef.current,
            start: 'top 75%',
            once: true,
          },
        });
      }

      if (pinContainerRef.current && cardTrackRef.current) {
        const totalSteps = USP_CARDS.length - 1;
        ScrollTrigger.create({
          trigger: pinContainerRef.current,
          start: 'top 72px',
          end: `+=${totalSteps * 380}`,
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(
              USP_CARDS.length - 1,
              Math.round(self.progress * totalSteps)
            );
            setActiveIndex(idx);
          },
        });
      }
    });

    return () => mm.revert();
  }, []);

  const activeCard = USP_CARDS[activeIndex];
  const displayCards = [
    { ...USP_CARDS[USP_CARDS.length - 1], realIndex: USP_CARDS.length - 1, isClone: true },
    ...USP_CARDS.map((c, idx) => ({ ...c, realIndex: idx, isClone: false })),
    { ...USP_CARDS[0], realIndex: 0, isClone: true },
  ];

  return (
    <section id="features" className="bg-[#fafbfc] py-10 lg:py-14">
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12">
        <motion.div
          ref={pinContainerRef}
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[28px] sm:rounded-[36px] bg-[#1b222a] text-[#f5f4f1] px-6 sm:px-12 lg:px-16 py-8 sm:py-10 lg:py-12 overflow-hidden lg:h-[660px] flex items-center"
        >
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Circular-Peek Centered-Focus Card Stack */}
            <div className="lg:col-span-6 relative lg:h-[540px] lg:overflow-hidden">
              <div
                ref={cardTrackRef}
                className="space-y-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform:
                    typeof window !== 'undefined' && window.innerWidth >= 1024
                      ? `translateY(calc(150px - ${(activeIndex + 1) * 235}px))`
                      : 'none',
                }}
              >
                {displayCards.map((card, i) => {
                  const isFocused = !card.isClone && card.realIndex === activeIndex;
                  return (
                    <div
                      key={`${card.title}-${i}`}
                      onClick={() => setActiveIndex(card.realIndex)}
                      className={`rounded-[22px] bg-[#c9e4e1] text-[#1b222a] p-6 sm:p-7 cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left ${
                        card.isClone ? 'hidden lg:block' : ''
                      } ${
                        isFocused
                          ? 'scale-100 opacity-100 shadow-2xl'
                          : 'lg:scale-[0.86] lg:opacity-45'
                      }`}
                    >
                      <CardGraphic type={card.anim} />
                      <h3 className="text-xl sm:text-2xl font-medium tracking-tight leading-[1.15] mb-1.5 text-[#1b222a]">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[#1b222a]/80 leading-[1.5]">
                        {card.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Centered & Evenly Distributed Headline + Live Focus Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 lg:-mt-4 flex flex-col justify-center space-y-6"
            >
              <div className="space-y-4">
                <div className="text-xs font-mono text-[#60a5fa] tracking-wider uppercase">
                  0{activeIndex + 1} / 0{USP_CARDS.length} · {activeCard.title}
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-normal leading-[1.1] tracking-[-0.035em] text-white">
                  Tired of shipping{' '}
                  <span className="relative inline-block font-medium">
                    slow PRs?
                    <svg
                      ref={uspUnderlineRef}
                      className="absolute -bottom-2.5 left-0 w-full h-[14px] overflow-visible pointer-events-none"
                      viewBox="0 0 240 14"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path d="M 2 7 C 70 2, 160 1, 238 6" stroke="#2456d6" strokeWidth="3.2" strokeLinecap="round" />
                      <path d="M 18 12 C 85 8, 170 7, 224 11" stroke="#2456d6" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
                    </svg>
                  </span>
                </h2>

                <p className="text-base sm:text-lg text-[#9e9d99] leading-[1.6] max-w-md">
                  Join engineering teams gating every pull request. Catch bundle bloat, N+1 queries, and latency spikes in seconds before merge.
                </p>
              </div>

              {/* Synced Live Focus Card */}
              <div className="rounded-2xl bg-[#242c35] border border-white/10 p-6 max-w-md shadow-2xl space-y-4 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#9e9d99]">PR #142 · main baseline</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#0fa86e]/20 text-[#34d399]">
                    {activeCard.preview.status}
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-sm text-[#dfdedb]">{activeCard.preview.label}</span>
                  <span className="text-base font-mono font-bold text-[#34d399]">
                    {activeCard.preview.value}
                  </span>
                </div>
                <div className="flex gap-1.5 pt-1">
                  {USP_CARDS.map((c, i) => (
                    <button
                      key={c.title}
                      type="button"
                      onClick={() => setActiveIndex(i)}
                      aria-label={`Focus ${c.title}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        i === activeIndex ? 'w-8 bg-[#2456d6]' : 'w-3 bg-white/20 hover:bg-white/40'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>

          </div>
        </motion.div>
      </div>
    </section>
  );
}
