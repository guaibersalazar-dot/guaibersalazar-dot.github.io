import { useState } from 'react';

interface DecisionCommandSectionProps {
  onDecisionAction: (code: string) => void;
}

type TimelineTab = 'Q3_LOG' | 'Q4_PROJ';

interface QueueItem {
  id: string;
  title: string;
  meta: string;
  actionLabel: 'Execute' | 'Review';
  doneLabel: string;
  status: 'pending' | 'completed';
}

const INITIAL_QUEUE: QueueItem[] = [
  {
    id: 'okrs',
    title: 'Q4_STRATEGIC_OKRS',
    meta: 'Priority: High // 02_SIGS',
    actionLabel: 'Execute',
    doneLabel: 'Executed',
    status: 'pending',
  },
  {
    id: 'hiring',
    title: 'HIRING_V4_SCALE',
    meta: 'Priority: Med // 05_SIGS',
    actionLabel: 'Review',
    doneLabel: 'Approved',
    status: 'pending',
  },
  {
    id: 'infra',
    title: 'INFRA_AUDIT_Q3',
    meta: 'Priority: Low // 01_SIGS',
    actionLabel: 'Review',
    doneLabel: 'Cleared',
    status: 'pending',
  },
];

export function DecisionCommandSection({ onDecisionAction }: DecisionCommandSectionProps) {
  const [timelineTab, setTimelineTab] = useState<TimelineTab>('Q3_LOG');
  const [queue, setQueue] = useState<QueueItem[]>(INITIAL_QUEUE);

  const pendingCount = queue.filter((q) => q.status === 'pending').length;

  const handleQueueToggle = (itemId: string) => {
    setQueue((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const nextStatus = item.status === 'pending' ? 'completed' : 'pending';
        if (nextStatus === 'completed') {
          onDecisionAction(`${item.doneLabel.toUpperCase()} // ${item.title}`);
        }
        return { ...item, status: nextStatus };
      })
    );
  };

  return (
    <section className="px-6 md:px-8 border-t border-[#232426] flex items-center relative py-24 lg:py-[160px]">
      <div className="max-w-[1516px] w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-24 items-center">
        <div className="relative lg:h-[600px] w-full order-2 lg:order-1 flex flex-col gap-6">
          {/* Main Dashboard Background */}
          <div className="relative lg:absolute inset-0 bg-[#0a0a0b] border border-white/[0.06] rounded-xl overflow-hidden flex flex-col min-h-[500px] lg:min-h-0">
            {/* Top Timeline Section */}
            <div className="p-6 border-b border-white/[0.04] relative h-[240px] lg:h-[45%] bg-[#080809]">
              <div className="absolute inset-0 dot-pattern opacity-[0.06]" />
              <div className="relative h-full flex flex-col">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-mono text-[#50d8e9]/80 uppercase tracking-[0.2em]">
                      Timeline_Analysis // 0xAF
                    </span>
                    <span className="text-[8px] font-mono text-[#9A9DA3]/50 tabular-nums">
                      PKT_LOSS_0.003% // STABLE
                    </span>
                  </div>
                  <div className="flex gap-4 font-mono text-[9px] uppercase tracking-widest">
                    <button
                      type="button"
                      onClick={() => setTimelineTab('Q3_LOG')}
                      className={`cursor-pointer transition-colors ${
                        timelineTab === 'Q3_LOG'
                          ? 'text-[#50d8e9]'
                          : 'text-[#9A9DA3]/40 hover:text-[#e5e2e3]'
                      }`}
                    >
                      Q3_LOG
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimelineTab('Q4_PROJ')}
                      className={`cursor-pointer transition-colors ${
                        timelineTab === 'Q4_PROJ'
                          ? 'text-[#50d8e9]'
                          : 'text-[#9A9DA3]/40 hover:text-[#e5e2e3]'
                      }`}
                    >
                      Q4_PROJ
                    </button>
                  </div>
                </div>

                <div className="flex-1 relative">
                  <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 600 120">
                    <line stroke="white" strokeDasharray="2 2" strokeOpacity="0.06" strokeWidth="0.5" x1="50" x2="50" y1="0" y2="120" />
                    <line stroke="white" strokeDasharray="2 2" strokeOpacity="0.06" strokeWidth="0.5" x1="200" x2="200" y1="0" y2="120" />
                    <line stroke="white" strokeDasharray="2 2" strokeOpacity="0.06" strokeWidth="0.5" x1="350" x2="350" y1="0" y2="120" />
                    <line stroke="white" strokeDasharray="2 2" strokeOpacity="0.06" strokeWidth="0.5" x1="500" x2="500" y1="0" y2="120" />

                    <path
                      d={
                        timelineTab === 'Q3_LOG'
                          ? 'M0,60 L50,60 L70,40 L180,40 L200,80 L350,80 L380,20 L500,20 L520,60 L600,60'
                          : 'M0,80 L50,80 L80,50 L210,50 L235,28 L380,28 L410,16 L540,16 L560,35 L600,35'
                      }
                      fill="none"
                      stroke="#5E6BFF"
                      strokeOpacity="0.75"
                      strokeWidth="1.25"
                    />
                    <circle cx={timelineTab === 'Q3_LOG' ? 70 : 80} cy={timelineTab === 'Q3_LOG' ? 40 : 50} fill="#5E6BFF" r="2" />
                    <circle cx={timelineTab === 'Q3_LOG' ? 380 : 410} cy={timelineTab === 'Q3_LOG' ? 20 : 16} fill="#5E6BFF" r="2" />

                    <path
                      d={
                        timelineTab === 'Q3_LOG'
                          ? 'M0,90 L120,90 L150,110 L300,110 L330,70 L480,70 L510,95 L600,95'
                          : 'M0,98 L140,98 L175,84 L320,84 L360,55 L500,55 L535,68 L600,68'
                      }
                      fill="none"
                      stroke="#50d8e9"
                      strokeDasharray="4 2"
                      strokeOpacity="0.4"
                      strokeWidth="1"
                    />

                    <text fill="#7a85ff" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="500" x="78" y="34">
                      {timelineTab === 'Q3_LOG' ? 'SIGNAL_ALPHA // DISCOVERY' : 'CAPACITY_SYNC // STAGE_1'}
                    </text>
                    <text fill="#7a85ff" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="500" x="386" y="14">
                      {timelineTab === 'Q3_LOG' ? 'CORE_DEPLOY // STAGE_3' : 'Q4_EXECUTION // TARGET'}
                    </text>
                    <text fill="#50d8e9" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="500" opacity="0.6" x="155" y="104">
                      BACKLOG_INIT
                    </text>
                  </svg>

                  <div className="absolute bottom-0 left-0 w-full flex justify-between px-2 font-mono text-[7px] text-[#9A9DA3]/35 uppercase tracking-[0.3em]">
                    <span>{timelineTab === 'Q3_LOG' ? 'AUG_24' : 'NOV_24'}</span>
                    <span>{timelineTab === 'Q3_LOG' ? 'SEP_24' : 'DEC_24'}</span>
                    <span>{timelineTab === 'Q3_LOG' ? 'OCT_24' : 'JAN_25'}</span>
                    <span>{timelineTab === 'Q3_LOG' ? 'NOV_24' : 'FEB_25'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Technical Hub */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-px bg-white/[0.04]">
              {/* Metrics Hub */}
              <div className="bg-[#0a0a0b] p-6 flex flex-col gap-5">
                <div className="flex justify-between items-center">
                  <div className="font-mono text-[9px] text-[#9A9DA3]/70 uppercase font-bold tracking-[0.2em]">
                    Operational telemetry
                  </div>
                  <div className="text-[8px] font-mono text-[#50d8e9]/50">REFRESH: 200MS</div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-mono text-[#9A9DA3]/50 uppercase">Velocity</span>
                    <span className="text-sm font-mono text-[#e5e2e3] tabular-nums">
                      {(14.28 + (3 - pendingCount) * 0.42).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-mono text-[#9A9DA3]/50 uppercase">Latency</span>
                    <span className="text-sm font-mono text-[#50d8e9] tabular-nums">4.2ms</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-mono text-[#9A9DA3]/50 uppercase">Queue</span>
                    <span className="text-sm font-mono text-[#e5e2e3] tabular-nums">
                      {String(6 + pendingCount).padStart(2, '0')}
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-h-[70px] border border-white/[0.04] rounded bg-[#080809] relative overflow-hidden">
                  <div
                    className="absolute inset-0 opacity-10"
                    style={{
                      backgroundImage:
                        'linear-gradient(#454655 0.5px, transparent 0.5px), linear-gradient(to right, #454655 0.5px, transparent 0.5px)',
                      backgroundSize: '20px 20px',
                    }}
                  />
                  <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 40">
                    <path
                      d="M0,35 L10,32 L20,36 L30,28 L40,30 L50,15 L60,25 L70,22 L80,30 L90,20 L100,25"
                      fill="none"
                      opacity="0.7"
                      stroke="#50d8e9"
                      strokeWidth="0.75"
                    />
                  </svg>
                  <div className="absolute bottom-1 right-2 text-[7px] font-mono text-[#9A9DA3]/40">
                    BIT_STREAM_72.04
                  </div>
                </div>
              </div>

              {/* Decision Schematic */}
              <div className="bg-[#0a0a0b] p-6 flex flex-col">
                <div className="font-mono text-[9px] text-[#9A9DA3]/70 uppercase font-bold tracking-[0.2em] mb-4">
                  Decision Logic schematic
                </div>
                <div className="flex-1 flex items-center justify-center relative min-h-[120px]">
                  <svg className="w-full h-full" viewBox="0 0 200 120">
                    <circle cx="100" cy="60" fill="#5E6BFF" r="2.5" />
                    <circle cx="100" cy="60" fill="none" r="9" stroke="#5E6BFF" strokeWidth="0.4" />
                    <path d="M100,60 L60,40" opacity="0.3" stroke="white" strokeWidth="0.5" />
                    <path d="M100,60 L140,40" opacity="0.3" stroke="white" strokeWidth="0.5" />
                    <path d="M100,60 L100,100" opacity="0.3" stroke="white" strokeDasharray="2 1" strokeWidth="0.5" />
                    <rect fill="none" height="10" opacity="0.4" stroke="white" strokeWidth="0.5" width="10" x="55" y="35" />
                    <rect fill="none" height="10" opacity="0.4" stroke="white" strokeWidth="0.5" width="10" x="135" y="35" />
                    <circle cx="100" cy="100" fill={pendingCount === 0 ? '#50d8e9' : '#ffb689'} opacity="0.75" r="2" />
                    <text fill="#9A9DA3" fontFamily="JetBrains Mono, monospace" fontSize="4.5" opacity="0.7" x="50" y="30">
                      INPUT_A
                    </text>
                    <text fill="#9A9DA3" fontFamily="JetBrains Mono, monospace" fontSize="4.5" opacity="0.7" x="130" y="30">
                      INPUT_B
                    </text>
                    <text
                      fill={pendingCount === 0 ? '#50d8e9' : '#ffb689'}
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="4.5"
                      opacity="0.9"
                      x="106"
                      y="102"
                    >
                      {pendingCount === 0 ? 'ALL_RESOLVED' : 'PENDING_STATE'}
                    </text>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Foreground Card: Clinical & Precise */}
          <div className="relative lg:absolute lg:-right-8 xl:-right-16 lg:bottom-[10%] w-full lg:w-[340px] bg-[#0d0e0f]/95 backdrop-blur-xl border border-white/[0.09] rounded p-6 shadow-[0_30px_60px_-12px_rgba(0,0,0,0.65)] z-20">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-[#50d8e9] rounded-full" />
                <span className="text-[10px] font-mono font-bold text-[#e5e2e3] tracking-[0.2em] uppercase">
                  Control Queue
                </span>
              </div>
              <span className="text-[8px] font-mono text-[#9A9DA3]/50 uppercase">ID: 0x294_Q</span>
            </div>

            <div className="space-y-4">
              {queue.map((item) => {
                const completed = item.status === 'completed';
                return (
                  <div key={item.id} className="flex justify-between items-center gap-3 group">
                    <div className="space-y-0.5 min-w-0">
                      <div
                        className={`text-[11px] font-mono truncate transition-colors ${
                          completed
                            ? 'text-[#50d8e9]/80 line-through'
                            : 'text-[#e5e2e3]/85 group-hover:text-[#e5e2e3]'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="text-[8px] font-mono text-[#9A9DA3]/50 uppercase tracking-tighter">
                        {item.meta}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQueueToggle(item.id)}
                      className={`px-3 py-1 border text-[9px] font-mono uppercase tracking-widest transition-all shrink-0 cursor-pointer rounded-sm ${
                        completed
                          ? 'border-[#50d8e9]/40 text-[#50d8e9] bg-[#50d8e9]/10'
                          : item.actionLabel === 'Execute'
                            ? 'border-[#bec2ff]/40 text-[#bec2ff] hover:bg-[#bec2ff]/10'
                            : 'border-white/15 text-[#e5e2e3]/60 hover:border-white/30 hover:text-[#e5e2e3]'
                      }`}
                    >
                      {completed ? item.doneLabel : item.actionLabel}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <h2 className="font-display text-[36px] sm:text-[42px] lg:text-[48px] leading-[1.1] tracking-[-0.05em] font-medium text-[#e5e2e3] mb-6 text-balance">
            Guide every decision forward
          </h2>
          <p className="text-[18px] sm:text-[20px] text-[#9A9DA3] leading-relaxed max-w-xl">
            Map strategic decisions against operational timelines. Keep execution unblocked with clear ownership and context.
          </p>
        </div>
      </div>
    </section>
  );
}
