import { useState } from 'react';

interface ArchitectureCard {
  id: string;
  label: string;
  title: string;
  description: string;
}

const ARCHITECTURE_CARDS: ArchitectureCard[] = [
  {
    id: 'unified',
    label: 'FIG 0.1 / UNIFIED VIEW',
    title: 'Unified Operating Plane',
    description: 'Consolidates engineering velocity, capital allocation, and executive approvals into a single topology.',
  },
  {
    id: 'graph',
    label: 'FIG 0.2 / DECISION GRAPH',
    title: 'Dependency-Aware Graph',
    description: 'Links upstream delivery signals directly to downstream leadership checkpoints with clear ownership.',
  },
  {
    id: 'rhythm',
    label: 'FIG 0.3 / AUTOMATED RHYTHM',
    title: 'Calibrated Execution Cadence',
    description: 'Detects variance early and synchronizes weekly operating reviews without manual status chasing.',
  },
];

export function ProductPrincipleSection() {
  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  return (
    <section className="px-6 md:px-8 border-t border-[#232426] flex flex-col justify-center items-center relative overflow-hidden pt-24 lg:pt-[120px] pb-20">
      <div className="max-w-[1516px] w-full mx-auto">
        <h2 className="font-display text-[32px] sm:text-[42px] lg:text-[48px] leading-[1.1] tracking-[-0.05em] font-medium text-center text-[#e5e2e3] mb-14 lg:mb-24 max-w-4xl mx-auto text-balance">
          Operating rhythm, simplified. The architecture of a focused team.
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10">
          {/* Card 1 */}
          <button
            type="button"
            onClick={() => setSelectedCard((prev) => (prev === 'unified' ? null : 'unified'))}
            className={`text-left border rounded-xl p-6 bg-[#070708] relative h-[400px] flex flex-col transition-colors cursor-pointer ${
              selectedCard === 'unified'
                ? 'border-[#5E6BFF]/60'
                : 'border-[#232426] hover:border-[#454655]'
            }`}
          >
            <div className="font-mono text-[#9A9DA3] mb-4 text-xs flex justify-between items-center">
              <span>FIG 0.1 / UNIFIED VIEW</span>
              {selectedCard === 'unified' && (
                <span className="text-[10px] text-[#bec2ff]">INSPECTING</span>
              )}
            </div>
            <div className="flex-1 border border-[#232426] rounded-lg bg-[#0a0a0b] flex items-center justify-center p-4 overflow-hidden">
              <div className="w-full h-full dot-pattern flex items-center justify-center relative">
                {selectedCard === 'unified' ? (
                  <div className="p-4 text-left max-w-[260px]">
                    <div className="font-mono text-[10px] text-[#5E6BFF] mb-2">LAYER_0 // TOPOLOGY</div>
                    <div className="font-display text-[17px] font-medium text-[#e5e2e3] mb-2">
                      {ARCHITECTURE_CARDS[0].title}
                    </div>
                    <p className="text-[13px] text-[#9A9DA3] leading-relaxed">
                      {ARCHITECTURE_CARDS[0].description}
                    </p>
                  </div>
                ) : (
                  <svg fill="none" height="80%" viewBox="0 0 200 200" width="80%">
                    <rect height="160" rx="2" stroke="#232426" strokeWidth="0.75" width="160" x="20" y="20" />
                    <line stroke="#232426" strokeWidth="0.75" x1="60" x2="60" y1="20" y2="180" />
                    <rect height="40" rx="1" stroke="#5E6BFF" strokeWidth="1" width="100" x="70" y="30" />
                    <rect height="90" rx="1" stroke="#232426" strokeWidth="0.75" width="100" x="70" y="80" />
                    <text fill="#8f8fa1" fontFamily="JetBrains Mono, monospace" fontSize="6" x="75" y="45">
                      SEC_ALPHA
                    </text>
                    <text fill="#8f8fa1" fontFamily="JetBrains Mono, monospace" fontSize="6" x="75" y="95">
                      SEC_BETA
                    </text>
                    <text fill="#8f8fa1" fontFamily="JetBrains Mono, monospace" fontSize="5" x="25" y="30">
                      LAYER_0
                    </text>
                  </svg>
                )}
                <div className="absolute bottom-2 right-2 font-mono text-[8px] text-[#9A9DA3] opacity-50 tabular-nums">
                  COORD: 34.22 // 11.08
                </div>
              </div>
            </div>
          </button>

          {/* Card 2 */}
          <button
            type="button"
            onClick={() => setSelectedCard((prev) => (prev === 'graph' ? null : 'graph'))}
            className={`text-left border rounded-xl p-6 bg-[#070708] relative h-[400px] flex flex-col transition-colors cursor-pointer ${
              selectedCard === 'graph'
                ? 'border-[#50d8e9]/60'
                : 'border-[#232426] hover:border-[#454655]'
            }`}
          >
            <div className="font-mono text-[#9A9DA3] mb-4 text-xs flex justify-between items-center">
              <span>FIG 0.2 / DECISION GRAPH</span>
              {selectedCard === 'graph' && (
                <span className="text-[10px] text-[#50d8e9]">INSPECTING</span>
              )}
            </div>
            <div className="flex-1 border border-[#232426] rounded-lg bg-[#0a0a0b] flex items-center justify-center p-4 overflow-hidden">
              <div className="w-full h-full dot-pattern flex items-center justify-center relative">
                {selectedCard === 'graph' ? (
                  <div className="p-4 text-left max-w-[260px]">
                    <div className="font-mono text-[10px] text-[#50d8e9] mb-2">ROOT_V1 // REL_MAP</div>
                    <div className="font-display text-[17px] font-medium text-[#e5e2e3] mb-2">
                      {ARCHITECTURE_CARDS[1].title}
                    </div>
                    <p className="text-[13px] text-[#9A9DA3] leading-relaxed">
                      {ARCHITECTURE_CARDS[1].description}
                    </p>
                  </div>
                ) : (
                  <svg fill="none" height="80%" viewBox="0 0 200 200" width="80%">
                    <circle cx="100" cy="100" r="40" stroke="#50d8e9" strokeWidth="0.75" />
                    <circle cx="40" cy="40" r="8" stroke="#454655" strokeWidth="0.75" />
                    <circle cx="160" cy="40" r="8" stroke="#454655" strokeWidth="0.75" />
                    <circle cx="160" cy="160" r="8" stroke="#454655" strokeWidth="0.75" />
                    <circle cx="40" cy="160" r="8" stroke="#454655" strokeWidth="0.75" />
                    <line stroke="#454655" strokeDasharray="2 2" strokeWidth="0.75" x1="47" x2="71" y1="47" y2="71" />
                    <line stroke="#454655" strokeDasharray="2 2" strokeWidth="0.75" x1="153" x2="129" y1="47" y2="71" />
                    <line stroke="#454655" strokeDasharray="2 2" strokeWidth="0.75" x1="153" x2="129" y1="153" y2="129" />
                    <line stroke="#454655" strokeDasharray="2 2" strokeWidth="0.75" x1="47" x2="71" y1="153" y2="129" />
                    <rect fill="#50d8e9" height="3" width="3" x="69.5" y="69.5" />
                    <rect fill="#50d8e9" height="3" width="3" x="127.5" y="69.5" />
                    <rect fill="#50d8e9" height="3" width="3" x="127.5" y="127.5" />
                    <rect fill="#50d8e9" height="3" width="3" x="69.5" y="127.5" />
                    <text fill="#8f8fa1" fontFamily="JetBrains Mono, monospace" fontSize="6" x="86" y="103">
                      ROOT_V1
                    </text>
                    <text fill="#8f8fa1" fontFamily="JetBrains Mono, monospace" fontSize="5" x="34" y="28">
                      ND_01
                    </text>
                    <text fill="#8f8fa1" fontFamily="JetBrains Mono, monospace" fontSize="5" x="152" y="28">
                      ND_02
                    </text>
                  </svg>
                )}
                <div className="absolute top-2 left-2 font-mono text-[8px] text-[#9A9DA3] opacity-50">
                  REL_MAP: SYNC
                </div>
              </div>
            </div>
          </button>

          {/* Card 3 */}
          <button
            type="button"
            onClick={() => setSelectedCard((prev) => (prev === 'rhythm' ? null : 'rhythm'))}
            className={`text-left border rounded-xl p-6 bg-[#070708] relative h-[400px] flex flex-col transition-colors cursor-pointer ${
              selectedCard === 'rhythm'
                ? 'border-[#E5FD17]/50'
                : 'border-[#232426] hover:border-[#454655]'
            }`}
          >
            <div className="font-mono text-[#9A9DA3] mb-4 text-xs flex justify-between items-center">
              <span>FIG 0.3 / AUTOMATED RHYTHM</span>
              {selectedCard === 'rhythm' && (
                <span className="text-[10px] text-[#E5FD17]">INSPECTING</span>
              )}
            </div>
            <div className="flex-1 border border-[#232426] rounded-lg bg-[#0a0a0b] flex items-center justify-center p-4 overflow-hidden">
              <div className="w-full h-full dot-pattern flex items-center justify-center relative">
                {selectedCard === 'rhythm' ? (
                  <div className="p-4 text-left max-w-[260px]">
                    <div className="font-mono text-[10px] text-[#E5FD17] mb-2">SYNC_EVENT // 440HZ</div>
                    <div className="font-display text-[17px] font-medium text-[#e5e2e3] mb-2">
                      {ARCHITECTURE_CARDS[2].title}
                    </div>
                    <p className="text-[13px] text-[#9A9DA3] leading-relaxed">
                      {ARCHITECTURE_CARDS[2].description}
                    </p>
                  </div>
                ) : (
                  <svg fill="none" height="80%" viewBox="0 0 200 200" width="80%">
                    <path d="M20,100 Q60,20 100,100 T180,100" fill="none" stroke="#E5FD17" strokeWidth="1" />
                    <line stroke="#454655" strokeDasharray="2 2" strokeWidth="0.75" x1="100" x2="100" y1="20" y2="180" />
                    <circle cx="100" cy="100" fill="#E5FD17" r="3" />
                    <text fill="#8f8fa1" fontFamily="JetBrains Mono, monospace" fontSize="8" x="185" y="105">
                      t
                    </text>
                    <text fill="#8f8fa1" fontFamily="JetBrains Mono, monospace" fontSize="8" x="105" y="25">
                      v
                    </text>
                    <text fill="#E5FD17" fontFamily="JetBrains Mono, monospace" fontSize="6" x="108" y="96">
                      [100, 100]
                    </text>
                    <text fill="#8f8fa1" fontFamily="JetBrains Mono, monospace" fontSize="5" x="108" y="106">
                      SYNC_EVENT
                    </text>
                  </svg>
                )}
                <div className="absolute bottom-2 right-2 font-mono text-[8px] text-[#9A9DA3] opacity-50 tabular-nums">
                  FREQ: 440HZ // AMPL: 1.0
                </div>
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
