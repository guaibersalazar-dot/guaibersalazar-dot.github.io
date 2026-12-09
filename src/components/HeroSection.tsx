import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { DecisionLogEntry, ModalMode } from '../types';

interface HeroSectionProps {
  onOpenModal: (mode: ModalMode) => void;
  decisionLog: DecisionLogEntry[];
}

type QuarterKey = 'Q3' | 'Q2' | 'Q1';
type StreamKey = 'node_density' | 'primary_flux' | 'core_latency';

interface QuarterDataset {
  label: string;
  freq: string;
  primaryPath: string;
  areaPath: string;
  secondaryPath: string;
  points: {
    cx: number;
    cy: number;
    label: string;
    value: string;
    color: string;
    textX: number;
    textY: number;
  }[];
  metrics: {
    nodeDensity: string;
    primaryFlux: string;
    coreLatency: string;
  };
}

const QUARTER_DATA: Record<QuarterKey, QuarterDataset> = {
  Q3: {
    label: 'OSCILLATION.DELTA // Q3',
    freq: 'FREQ: 144Hz',
    primaryPath:
      'M0,250 C150,250 250,150 400,150 C550,150 650,300 800,300 C950,300 1000,200 1000,200',
    areaPath:
      'M0,250 C150,250 250,150 400,150 C550,150 650,300 800,300 C950,300 1000,200 1000,200 L1000,400 L0,400 Z',
    secondaryPath: 'M0,200 L100,180 L250,220 L400,140 L550,260 L700,100 L850,240 L1000,160',
    points: [
      { cx: 400, cy: 150, label: 'P_OPTIMAL_SYNC', value: '+0.64 delta', color: '#50d8e9', textX: 415, textY: 140 },
      { cx: 800, cy: 300, label: 'Δ_MARGINAL_VAR', value: '-0.28 delta', color: '#50d8e9', textX: 815, textY: 290 },
      { cx: 700, cy: 100, label: 'ANOMALY_01', value: '0.88 peak', color: '#5E6BFF', textX: 710, textY: 95 },
    ],
    metrics: { nodeDensity: '4,291', primaryFlux: '0.84', coreLatency: '1.24' },
  },
  Q2: {
    label: 'OSCILLATION.DELTA // Q2',
    freq: 'FREQ: 120Hz',
    primaryPath:
      'M0,280 C140,240 240,190 380,175 C520,160 640,235 790,220 C910,208 970,150 1000,145',
    areaPath:
      'M0,280 C140,240 240,190 380,175 C520,160 640,235 790,220 C910,208 970,150 1000,145 L1000,400 L0,400 Z',
    secondaryPath: 'M0,230 L120,210 L260,185 L400,205 L560,150 L720,190 L860,145 L1000,130',
    points: [
      { cx: 380, cy: 175, label: 'P_OPTIMAL_SYNC', value: '+0.52 delta', color: '#50d8e9', textX: 395, textY: 165 },
      { cx: 790, cy: 220, label: 'Δ_MARGINAL_VAR', value: '-0.09 delta', color: '#50d8e9', textX: 805, textY: 210 },
      { cx: 560, cy: 150, label: 'ANOMALY_01', value: '0.71 peak', color: '#5E6BFF', textX: 572, textY: 145 },
    ],
    metrics: { nodeDensity: '3,940', primaryFlux: '0.79', coreLatency: '1.38' },
  },
  Q1: {
    label: 'OSCILLATION.DELTA // Q1',
    freq: 'FREQ: 96Hz',
    primaryPath:
      'M0,220 C160,210 260,260 410,240 C560,220 670,140 810,165 C920,185 980,220 1000,215',
    areaPath:
      'M0,220 C160,210 260,260 410,240 C560,220 670,140 810,165 C920,185 980,220 1000,215 L1000,400 L0,400 Z',
    secondaryPath: 'M0,260 L110,240 L250,265 L410,210 L570,175 L710,195 L850,155 L1000,180',
    points: [
      { cx: 410, cy: 240, label: 'P_OPTIMAL_SYNC', value: '+0.31 delta', color: '#50d8e9', textX: 425, textY: 230 },
      { cx: 810, cy: 165, label: 'Δ_MARGINAL_VAR', value: '+0.48 delta', color: '#50d8e9', textX: 822, textY: 155 },
      { cx: 570, cy: 175, label: 'ANOMALY_01', value: '0.62 peak', color: '#5E6BFF', textX: 582, textY: 170 },
    ],
    metrics: { nodeDensity: '3,418', primaryFlux: '0.67', coreLatency: '1.52' },
  },
};

export function HeroSection({ onOpenModal, decisionLog }: HeroSectionProps) {
  const [quarter, setQuarter] = useState<QuarterKey>('Q3');
  const [activeStream, setActiveStream] = useState<StreamKey>('node_density');
  const [selectedSignal, setSelectedSignal] = useState<string>('VECTOR_SYNC');
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);

  const current = QUARTER_DATA[quarter];

  return (
    <section id="platform" className="px-6 md:px-8 relative pt-20 md:pt-32 pb-20">
      <div className="max-w-[1516px] mx-auto">
        <div className="flex flex-col lg:flex-row justify-between lg:items-end mb-10 gap-6">
          <div>
            <h1 className="font-display text-[42px] sm:text-[56px] lg:text-[76px] leading-[1.08] tracking-[-0.055em] font-medium text-[#e5e2e3] mb-4 max-w-[1000px] text-balance">
              The command dashboard
              <br />
              for focused teams
            </h1>
            <p className="text-[17px] sm:text-[19px] text-[#9A9DA3] leading-relaxed mb-6 max-w-2xl">
              Romer turns scattered signals, approvals, and operating data into one calm dashboard for leadership teams.
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onOpenModal('start-free')}
                className="bg-white text-black px-6 py-4 rounded text-[16px] font-bold hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff]"
              >
                Get started
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('demo')}
                className="bg-[#1a1b1d] border border-[#232426] text-[#e5e2e3] px-6 py-4 rounded text-[16px] hover:bg-[#101112] hover:border-[#454655] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff]"
              >
                Book a demo
              </button>
            </div>
          </div>

          <div className="lg:text-right pb-2">
            <button
              type="button"
              onClick={() => onOpenModal('overview')}
              className="text-[#9A9DA3] font-mono text-[13px] tracking-[-0.01em] hover:text-[#bec2ff] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff] rounded"
            >
              Live operating layer romer.app/overview
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hero Dashboard Mockup */}
        <div
          id="dashboards"
          className="w-full bg-[#050505] rounded-xl border border-white/[0.06] overflow-hidden flex flex-col lg:flex-row lg:h-[620px] shadow-2xl relative"
        >
          {/* Left Panel: Navigation & Telemetry Streams */}
          <div className="w-full lg:w-[280px] border-b lg:border-b-0 lg:border-r border-white/[0.04] flex flex-col bg-[#070708] shrink-0">
            <div className="p-6 border-b border-white/[0.04]">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-2 h-2 rounded-full bg-[#50d8e9] shadow-[0_0_8px_rgba(80,216,233,0.5)]" />
                <span className="text-[10px] font-mono text-[#e5e2e3] font-bold tracking-widest uppercase">
                  SYSTEM_HASH
                </span>
              </div>
              <div className="text-[10px] font-mono text-[#9A9DA3]/60 tracking-[0.2em] ml-5">
                0xAF92_ALPHA
              </div>
            </div>

            <div className="flex-1 p-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-6 lg:gap-8">
              {/* Telemetry Block 1 */}
              <button
                type="button"
                onClick={() => setActiveStream('node_density')}
                className={`text-left transition-colors rounded p-2 -m-2 cursor-pointer ${
                  activeStream === 'node_density' ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
                }`}
              >
                <span className="text-[9px] font-mono text-[#9A9DA3]/50 uppercase tracking-[0.2em] block mb-3 border-b border-white/[0.04] pb-2">
                  NODE_DENSITY
                </span>
                <div className="flex justify-between items-end mb-1">
                  <span className="text-[20px] font-mono text-[#e5e2e3]/90 leading-none tabular-nums">
                    {current.metrics.nodeDensity}
                  </span>
                  <span className="text-[9px] font-mono text-[#50d8e9]/70">ACTV</span>
                </div>
                <svg className="w-full h-8 mt-2" preserveAspectRatio="none" viewBox="0 0 100 20">
                  <path
                    d="M0,15 L10,12 L20,18 L30,5 L40,10 L50,8 L60,14 L70,2 L80,12 L90,8 L100,10"
                    fill="none"
                    opacity={activeStream === 'node_density' ? 0.95 : 0.6}
                    stroke={activeStream === 'node_density' ? '#50d8e9' : '#454655'}
                    strokeWidth="0.75"
                  />
                </svg>
              </button>

              {/* Telemetry Block 2 */}
              <button
                type="button"
                onClick={() => setActiveStream('primary_flux')}
                className={`text-left transition-colors rounded p-2 -m-2 cursor-pointer ${
                  activeStream === 'primary_flux' ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
                }`}
              >
                <span className="text-[9px] font-mono text-[#9A9DA3]/50 uppercase tracking-[0.2em] block mb-3 border-b border-white/[0.04] pb-2">
                  PRIMARY.FLUX
                </span>
                <div className="flex justify-between items-end mb-1">
                  <span className="text-[20px] font-mono text-[#e5e2e3]/90 leading-none tabular-nums">
                    {current.metrics.primaryFlux}
                  </span>
                  <span className="text-[9px] font-mono text-[#bec2ff]/70">MB/s</span>
                </div>
                <svg className="w-full h-8 mt-2" preserveAspectRatio="none" viewBox="0 0 100 20">
                  <path
                    d="M0,10 L10,8 L20,12 L30,4 L40,15 L50,5 L60,10 L70,8 L80,12 L90,6 L100,8"
                    fill="none"
                    opacity={activeStream === 'primary_flux' ? 0.95 : 0.6}
                    stroke="#5E6BFF"
                    strokeWidth="0.75"
                  />
                </svg>
              </button>

              {/* Telemetry Block 3 */}
              <button
                type="button"
                onClick={() => setActiveStream('core_latency')}
                className={`text-left transition-colors rounded p-2 -m-2 cursor-pointer ${
                  activeStream === 'core_latency' ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
                }`}
              >
                <span className="text-[9px] font-mono text-[#9A9DA3]/50 uppercase tracking-[0.2em] block mb-3 border-b border-white/[0.04] pb-2">
                  CORE.LATENCY
                </span>
                <div className="flex justify-between items-end mb-1">
                  <span className="text-[20px] font-mono text-[#e5e2e3]/90 leading-none tabular-nums">
                    {current.metrics.coreLatency}
                  </span>
                  <span className="text-[9px] font-mono text-[#9A9DA3]/60">ms</span>
                </div>
                <div className="w-full h-1 bg-white/[0.04] mt-4 rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-[#50d8e9]/70 transition-all duration-200"
                    style={{ width: quarter === 'Q3' ? '34%' : quarter === 'Q2' ? '44%' : '56%' }}
                  />
                </div>
              </button>
            </div>
          </div>

          {/* Center Panel: Primary Analytical View */}
          <div className="flex-1 flex flex-col relative bg-[#050505] min-h-[380px]">
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.015) 1px, transparent 1px)',
                backgroundSize: '80px 80px',
              }}
            />

            <div className="flex flex-wrap justify-between items-center gap-4 px-6 sm:px-10 py-5 border-b border-white/[0.04] z-10 bg-[#050505]/80 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-mono text-[#e5e2e3] uppercase tracking-[0.1em]">
                  {current.label}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 bg-[#0a0a0b] border border-white/[0.06] rounded p-0.5">
                  {(['Q1', 'Q2', 'Q3'] as QuarterKey[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuarter(q)}
                      className={`px-2 py-0.5 text-[10px] font-mono rounded-sm transition-colors cursor-pointer ${
                        quarter === q
                          ? 'bg-[#1a1b1d] text-[#50d8e9]'
                          : 'text-[#9A9DA3]/60 hover:text-[#e5e2e3]'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <span className="text-[9px] font-mono text-[#9A9DA3]/50 uppercase tracking-[0.2em]">
                  {current.freq}
                </span>
              </div>
            </div>

            <div className="flex-1 relative p-6 sm:p-10 z-10 flex flex-col justify-end pb-16">
              {/* Chart Reference Lines */}
              <div className="absolute inset-0 px-8 sm:px-10 py-16 flex flex-col justify-between pointer-events-none">
                {['1.0', '0.5', '0.0', '-0.5'].map((tick) => (
                  <div key={tick} className="border-t border-white/[0.03] w-full relative">
                    <span className="absolute -top-2.5 -left-6 text-[8px] font-mono text-[#9A9DA3]/40 tabular-nums">
                      {tick}
                    </span>
                  </div>
                ))}
              </div>

              {/* Complex SVG Chart */}
              <div className="absolute inset-0 px-8 sm:px-10 py-16">
                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 1000 400">
                  <defs>
                    <linearGradient id="primary-fade" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#50d8e9" stopOpacity="1" />
                      <stop offset="100%" stopColor="#50d8e9" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  <path
                    d={current.primaryPath}
                    fill="none"
                    stroke="#50d8e9"
                    strokeWidth={selectedSignal === 'VECTOR_SYNC' ? '2' : '1.4'}
                    className="transition-all duration-200"
                  />
                  <path d={current.areaPath} fill="url(#primary-fade)" opacity="0.1" />
                  <path
                    d={current.secondaryPath}
                    fill="none"
                    opacity={selectedSignal === 'DATA_STREAM_B' ? '0.95' : '0.6'}
                    stroke="#5E6BFF"
                    strokeDasharray="2 4"
                    strokeWidth={selectedSignal === 'DATA_STREAM_B' ? '1.6' : '1'}
                    className="transition-all duration-200"
                  />

                  {current.points.map((pt) => {
                    const isHovered = hoveredPoint === pt.label;
                    return (
                      <g
                        key={pt.label}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPoint(pt.label)}
                        onMouseLeave={() => setHoveredPoint(null)}
                        onClick={() =>
                          setHoveredPoint((prev) => (prev === pt.label ? null : pt.label))
                        }
                      >
                        <circle
                          cx={pt.cx}
                          cy={pt.cy}
                          r={isHovered ? 6 : 3.5}
                          fill="#050505"
                          stroke={pt.color}
                          strokeWidth="1.5"
                        />
                        <text
                          x={pt.textX}
                          y={pt.textY}
                          fill={pt.color}
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="9"
                          fontWeight="500"
                          opacity={isHovered ? 1 : 0.85}
                        >
                          {pt.label}
                          {isHovered ? ` (${pt.value})` : ''}
                        </text>
                        <line
                          opacity="0.5"
                          stroke={pt.color}
                          strokeWidth="0.5"
                          x1={pt.cx + 3}
                          x2={pt.cx + 9}
                          y1={pt.cy - 3}
                          y2={pt.cy - 9}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* X-Axis Labels */}
              <div className="absolute bottom-6 left-8 sm:left-10 right-8 sm:right-10 flex justify-between text-[8px] font-mono text-[#9A9DA3]/40 uppercase tracking-[0.2em] z-20">
                <span>T_MINUS_60</span>
                <span>T_MINUS_45</span>
                <span>T_MINUS_30</span>
                <span>T_MINUS_15</span>
                <span>T_ZERO</span>
              </div>
            </div>
          </div>

          {/* Right Panel: Signal Summary & Decision Log */}
          <div className="w-full lg:w-[320px] border-t lg:border-t-0 lg:border-l border-white/[0.04] flex flex-col bg-[#070708] z-20 shadow-[-20px_0_40px_rgba(0,0,0,0.5)] shrink-0">
            {/* Signal Summary */}
            <div className="lg:h-1/2 border-b border-white/[0.04] p-6 flex flex-col">
              <span className="text-[9px] font-mono text-[#9A9DA3]/50 uppercase tracking-[0.2em] mb-5">
                SIGNAL_SUMMARY
              </span>
              <div className="flex-1 flex flex-col gap-3">
                {[
                  {
                    id: 'VECTOR_SYNC',
                    status: 'OK // 100%',
                    dot: 'bg-[#50d8e9]',
                    text: 'text-[#50d8e9]',
                    muted: false,
                  },
                  {
                    id: 'DATA_STREAM_B',
                    status: 'WARN // 94%',
                    dot: 'bg-[#bec2ff]',
                    text: 'text-[#bec2ff]',
                    muted: false,
                  },
                  {
                    id: 'PHASE_ALPH_COORD',
                    status: 'STABLE',
                    dot: 'bg-white/20',
                    text: 'text-[#9A9DA3]',
                    muted: true,
                  },
                ].map((sig) => {
                  const isActive = selectedSignal === sig.id;
                  return (
                    <button
                      key={sig.id}
                      type="button"
                      onClick={() => setSelectedSignal(sig.id)}
                      className={`flex justify-between items-center p-3 border rounded transition-colors cursor-pointer text-left ${
                        isActive
                          ? 'border-[#50d8e9]/40 bg-[#0d0f12]'
                          : 'border-white/[0.04] bg-[#0a0a0b] hover:border-white/[0.12]'
                      } ${sig.muted && !isActive ? 'opacity-60' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-1.5 h-1.5 rounded-full ${sig.dot}`} />
                        <span className="text-[10px] font-mono text-[#e5e2e3] uppercase">
                          {sig.id}
                        </span>
                      </div>
                      <span className={`text-[10px] font-mono tabular-nums ${sig.text}`}>
                        {sig.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Decision Log */}
            <div className="lg:h-1/2 p-6 flex flex-col bg-[#050505]">
              <div className="flex justify-between items-center mb-5">
                <span className="text-[9px] font-mono text-[#9A9DA3]/50 uppercase tracking-[0.2em]">
                  DECISION_LOG
                </span>
                <span className="text-[8px] font-mono text-[#50d8e9]/70 border border-[#50d8e9]/25 px-1.5 py-0.5 rounded">
                  LIVE
                </span>
              </div>
              <div className="flex-1 overflow-y-auto relative pr-1">
                <div className="absolute top-2 bottom-2 left-[5px] w-px bg-white/[0.06]" />
                <div className="space-y-4">
                  {decisionLog.slice(0, 4).map((entry) => (
                    <div key={entry.id} className="relative pl-6">
                      <div
                        className={`absolute left-[3.5px] top-1.5 w-[4px] h-[4px] rounded-full ${
                          entry.accent === 'secondary'
                            ? 'bg-[#50d8e9]'
                            : entry.accent === 'neutral'
                              ? 'bg-white/40'
                              : 'bg-white/20'
                        }`}
                      />
                      <div
                        className={`text-[9px] font-mono uppercase mb-0.5 tabular-nums ${
                          entry.accent === 'secondary'
                            ? 'text-[#50d8e9]/70'
                            : 'text-[#9A9DA3]/50'
                        }`}
                      >
                        {entry.timestamp}
                      </div>
                      <div
                        className={`text-[10px] font-mono ${
                          entry.accent === 'muted' ? 'text-[#e5e2e3]/50' : 'text-[#e5e2e3]/85'
                        }`}
                      >
                        {entry.code}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
