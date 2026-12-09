import { useState } from 'react';

interface TimelineNode {
  id: string;
  tag: string;
  title: string;
  description: string;
  metric: string;
}

const TIMELINE_NODES: TimelineNode[] = [
  {
    id: 'approvals',
    tag: 'Status: ACTIVE',
    title: 'Approval cycles',
    description: 'Reduce bottlenecks in critical sign-offs.',
    metric: 'SYNC_RATE: 0.992',
  },
  {
    id: 'capacity',
    tag: 'Ref: 0x21_B',
    title: 'Capacity forecast',
    description: 'Predict resource allocation needs ahead of time.',
    metric: 'PROJ_VAL: 14.8k',
  },
  {
    id: 'risk',
    tag: 'Delta: VAR_S',
    title: 'Risk movement',
    description: 'Track shifting risk profiles continuously.',
    metric: 'RISK_INDEX: LOW',
  },
  {
    id: 'rhythm',
    tag: 'Loop: STABLE',
    title: 'Operating rhythm',
    description: 'Establish a steady heartbeat for execution.',
    metric: 'FREQ_MOD: 0.11Hz',
  },
];

export function InsightsTimelineSection() {
  const [activeId, setActiveId] = useState<string>('approvals');

  return (
    <section
      id="insights"
      className="px-6 md:px-8 border-t border-[#232426] flex flex-col justify-center relative overflow-hidden pb-24 lg:pb-[160px] pt-16 lg:pt-20"
    >
      <div className="max-w-[1516px] w-full mx-auto relative pt-12 lg:pt-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {TIMELINE_NODES.map((node, index) => {
            const isActive = activeId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setActiveId(node.id)}
                className="relative flex flex-col items-start text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bec2ff] rounded p-2 -m-2"
              >
                <div className="mb-6 relative h-12 w-full flex items-center">
                  {isActive ? (
                    <div className="absolute left-1/2 -translate-x-1/2 w-3 h-3 border border-[#bec2ff] bg-[#bec2ff]/20 rotate-45 z-10 shadow-[0_0_15px_rgba(190,194,255,0.45)] transition-transform duration-200" />
                  ) : (
                    <div className="absolute left-1/2 -translate-x-1/2 w-2 h-2 border border-white/25 bg-[#131314] group-hover:border-[#bec2ff]/60 z-10 transition-colors" />
                  )}
                  <div
                    className={`w-full h-px transition-colors ${
                      isActive ? 'bg-[#bec2ff]/30' : 'bg-white/[0.06]'
                    }`}
                  />
                </div>

                <div className="px-2 w-full">
                  <div
                    className={`font-mono text-[10px] mb-1 uppercase tracking-widest transition-colors ${
                      isActive ? 'text-[#bec2ff]' : 'text-[#9A9DA3]/50 group-hover:text-[#9A9DA3]'
                    }`}
                  >
                    {node.tag}
                  </div>
                  <h3 className="font-display text-[18px] leading-[1.4] tracking-[-0.02em] font-medium text-[#e5e2e3] mb-1">
                    {node.title}
                  </h3>
                  <p className="text-[#9A9DA3] text-[14px] leading-relaxed mb-4 max-w-[240px]">
                    {node.description}
                  </p>

                  <div className="pt-4 border-t border-white/[0.06]">
                    {index === 0 && (
                      <svg className="w-24 h-4 opacity-70" viewBox="0 0 100 20">
                        <path
                          d="M0,10 L10,8 L20,15 L30,5 L40,12 L50,10 L60,18 L70,2 L80,12 L90,8 L100,10"
                          fill="none"
                          stroke="#bec2ff"
                          strokeWidth="0.75"
                        />
                      </svg>
                    )}
                    {index === 1 && (
                      <div className="flex gap-1 h-4 items-end">
                        <div className="w-1 h-3 bg-white/15" />
                        <div className="w-1 h-3 bg-white/15" />
                        <div className="w-1 h-3.5 bg-[#bec2ff]/50" />
                        <div className="w-1 h-3 bg-white/15" />
                      </div>
                    )}
                    {index === 2 && (
                      <div className="flex items-center gap-2 h-4">
                        <div className="w-12 h-1 bg-white/[0.06] overflow-hidden">
                          <div className="h-full bg-[#50d8e9]/50 w-2/3" />
                        </div>
                      </div>
                    )}
                    {index === 3 && (
                      <div className="flex gap-0.5 h-4 items-center">
                        <div className="w-px h-3 bg-white/20" />
                        <div className="w-px h-3 bg-white/20" />
                        <div className="w-px h-3 bg-white/20" />
                        <div className="w-px h-4 bg-white/55" />
                        <div className="w-px h-3 bg-white/20" />
                      </div>
                    )}
                    <div className="mt-2 font-mono text-[9px] text-[#9A9DA3]/50 uppercase tracking-tighter tabular-nums">
                      {node.metric}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
