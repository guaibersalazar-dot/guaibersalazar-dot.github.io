import { useState } from 'react';

type FeedMode = 'live' | 'historical';

export function SignalIntelligenceSection() {
  const [feedMode, setFeedMode] = useState<FeedMode>('live');

  const isLive = feedMode === 'live';

  return (
    <section className="px-6 md:px-8 border-t border-[#232426] flex items-center relative py-20">
      <div className="max-w-[1516px] w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
        <div>
          <h2 className="font-display text-[36px] sm:text-[42px] lg:text-[48px] leading-[1.1] tracking-[-0.05em] font-medium text-[#e5e2e3] mb-6 text-balance">
            Turn signals into focus
          </h2>
          <p className="text-[18px] sm:text-[20px] text-[#9A9DA3] leading-relaxed max-w-xl">
            Aggregate noise from across your tools into a single, structured signal stream. Romer identifies anomalies and surfaces what matters.
          </p>
        </div>

        <div className="relative h-[460px] sm:h-[560px] lg:h-[600px] w-full flex items-center justify-center">
          <div className="w-full h-full border border-[#454655]/40 relative overflow-hidden bg-[#070708]">
            {/* Ultra-fine Grid */}
            <div className="absolute inset-0 dot-pattern opacity-20" />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #454655 0.5px, transparent 0.5px), linear-gradient(to bottom, #454655 0.5px, transparent 0.5px)',
                backgroundSize: '60px 60px',
                opacity: 0.12,
              }}
            />

            {/* Corner Markers */}
            <div className="absolute top-4 left-4 w-2 h-2 border-t border-l border-[#8f8fa1]" />
            <div className="absolute top-4 right-4 w-2 h-2 border-t border-r border-[#8f8fa1]" />
            <div className="absolute bottom-4 left-4 w-2 h-2 border-b border-l border-[#8f8fa1]" />
            <div className="absolute bottom-4 right-4 w-2 h-2 border-b border-r border-[#8f8fa1]" />

            {/* Header Telemetry */}
            <div className="absolute top-6 left-6 sm:left-8 flex gap-8 z-10">
              <div className="flex flex-col">
                <span className="font-mono text-[9px] text-[#9A9DA3] uppercase tracking-[0.2em]">
                  System Hash
                </span>
                <span className="font-mono text-[11px] text-[#e5e2e3]">
                  {isLive ? '0x8F22A_BETA' : '0x4D10C_ARCH'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-[9px] text-[#9A9DA3] uppercase tracking-[0.2em]">
                  Signal Density
                </span>
                <span className="font-mono text-[11px] text-[#50d8e9] tabular-nums">
                  {isLive ? '0.842 RMS' : '0.615 RMS'}
                </span>
              </div>
            </div>

            {/* Analytical Visualization (SVG) */}
            <div className="absolute inset-0 flex items-center justify-center p-6 sm:p-10">
              <svg className="w-full h-[60%] overflow-visible" preserveAspectRatio="none" viewBox="0 0 1000 400">
                <defs>
                  <linearGradient id="line-grad" x1="0%" x2="100%" y1="0%" y2="0%">
                    <stop offset="0%" stopColor="#50d8e9" stopOpacity="0" />
                    <stop offset="50%" stopColor="#50d8e9" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#50d8e9" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Reference Lines */}
                <line opacity="0.25" stroke="#454655" strokeDasharray="4 4" strokeWidth="0.75" x1="0" x2="1000" y1="100" y2="100" />
                <line opacity="0.15" stroke="#454655" strokeWidth="0.75" x1="0" x2="1000" y1="200" y2="200" />
                <line opacity="0.25" stroke="#454655" strokeDasharray="4 4" strokeWidth="0.75" x1="0" x2="1000" y1="300" y2="300" />

                {/* Primary Data Thread */}
                <path
                  d={
                    isLive
                      ? 'M0,200 L100,195 L200,210 L300,180 L400,220 L500,150 L600,230 L700,200 L800,210 L900,190 L1000,200'
                      : 'M0,210 L100,205 L200,190 L300,198 L400,170 L500,185 L600,175 L700,205 L800,192 L900,196 L1000,202'
                  }
                  fill="none"
                  stroke="url(#line-grad)"
                  strokeWidth="1.5"
                  className="transition-all duration-200"
                />

                {/* Data Points */}
                <circle cx="300" cy={isLive ? 180 : 198} fill="#50d8e9" r="3" />
                <circle cx="500" cy={isLive ? 150 : 185} fill="#50d8e9" r="3" />
                <circle cx="600" cy={isLive ? 230 : 175} fill="#ffb689" r="3" />

                {/* Callouts */}
                <text
                  fill="#50d8e9"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                  fontWeight="500"
                  x="512"
                  y={isLive ? 140 : 175}
                >
                  {isLive ? 'P_SYNC_OK' : 'HIST_BASELINE'}
                </text>
                <text
                  fill="#ffb689"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                  fontWeight="500"
                  x="612"
                  y={isLive ? 245 : 165}
                >
                  {isLive ? 'Δ_LATENCY_WARN' : 'ARCH_VARIANCE_02'}
                </text>
              </svg>
            </div>

            {/* Bottom Metadata & Interactive Mode Switcher */}
            <div className="absolute bottom-6 left-6 sm:left-8 right-6 sm:right-8 flex flex-wrap justify-between items-end gap-4 font-mono z-10">
              <div className="text-[9px] text-[#9A9DA3]/60 leading-relaxed tabular-nums">
                SCAN_READY // ISO_27001_COMPLIANT
                <br />
                {isLive
                  ? 'LATENCY: 14ms // PACKET_LOSS: 0.0001%'
                  : 'WINDOW: 30D_ROLLING // ARCHIVE_VERIFIED'}
              </div>
              <div className="flex gap-4 text-[10px] uppercase tracking-widest">
                <button
                  type="button"
                  onClick={() => setFeedMode('live')}
                  className={`cursor-pointer transition-colors ${
                    isLive ? 'text-[#bec2ff]' : 'text-[#e5e2e3]/40 hover:text-[#e5e2e3]/80'
                  }`}
                >
                  Live Feed
                </button>
                <button
                  type="button"
                  onClick={() => setFeedMode('historical')}
                  className={`cursor-pointer transition-colors ${
                    !isLive ? 'text-[#bec2ff]' : 'text-[#e5e2e3]/40 hover:text-[#e5e2e3]/80'
                  }`}
                >
                  Historical
                </button>
              </div>
            </div>

            {/* Small Floating Technical Status */}
            <div className="hidden sm:flex absolute top-1/2 right-8 lg:right-12 -translate-y-1/2 border border-[#454655]/40 bg-[#1c1b1d]/50 backdrop-blur-md p-4 flex-col gap-3">
              <div className="flex flex-col">
                <span className="text-[8px] font-mono text-[#9A9DA3] uppercase tracking-tighter">
                  Core Load
                </span>
                <div className="w-24 h-0.5 bg-[#454655] mt-1.5 relative">
                  <div
                    className="absolute inset-y-0 left-0 bg-[#bec2ff] transition-all duration-200"
                    style={{ width: isLive ? '62%' : '41%' }}
                  />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] font-mono text-[#9A9DA3] uppercase tracking-tighter">
                  Uptime
                </span>
                <span className="text-xs text-[#e5e2e3] font-medium font-mono tabular-nums">
                  {isLive ? '99.999%' : '99.994%'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
