import { ArrowDownRight, Motorbike } from 'lucide-react';
import { formatSigned } from '../data/kpisData';

interface CommandHeroProps {
  bd1Summary: {
    avgVarSeg: number;
    avgVarPct: number;
    count: number;
    overCount: number;
    saveCount: number;
  };
  ecnSummary: {
    exitoPct: number;
    exitoCount: number;
    totalCount: number;
    avgLeadTime: number;
    goalPct: number;
  };
  torqueSummary: {
    pointName: string;
    mean: number;
    nominal: number;
    oosPct: number;
    count: number;
  };
  produccionSummary: {
    total: number;
    lotes: number;
  };
  onJump: (sectionId: string) => void;
}

export function CommandHero({
  bd1Summary,
  ecnSummary,
  torqueSummary,
  produccionSummary,
  onJump,
}: CommandHeroProps) {
  const scrollTo = (id: string) => {
    onJump(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const hasTorqueNominal = torqueSummary.count > 0 && torqueSummary.nominal !== 0;
  const torqueVariationPct = hasTorqueNominal
    ? Math.abs((torqueSummary.mean - torqueSummary.nominal) / torqueSummary.nominal) * 100
    : 0;
  const isTorqueWithin4Pct = torqueVariationPct <= 4;

  return (
    <section id="resumen" className="px-6 md:px-8 relative pt-16 md:pt-24 pb-16">
      <div className="max-w-[1516px] mx-auto">
        <div className="flex flex-col lg:flex-row justify-between lg:items-center mb-12 gap-8">
          <div className="flex-1">
            <h1 className="font-display text-[38px] sm:text-[52px] lg:text-[68px] leading-[1.08] tracking-[-0.055em] font-medium text-[#e5e2e3] mb-4 max-w-[1000px] mx-auto text-center text-balance">
              Indicadores de Ingeniería
            </h1>
            <p className="text-[17px] sm:text-[19px] text-[#9A9DA3] leading-relaxed max-w-3xl mx-auto text-justify">
              Monitoreo centralizado de indicadores clave para el ensamblaje de motocicletas: varianza de tiempo estándar (STV), ejecución oportuna y limpia de ensamblaje (ECN), y la capacidad del proceso de torques.
            </p>
          </div>

          <div className="bg-[#0a0a0b] border border-[#232426] hover:border-[#50d8e9]/50 rounded-xl p-6 transition-colors flex flex-col justify-between min-h-[176px] w-full lg:w-[360px] xl:w-[390px] shrink-0">
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#9A9DA3]">
                PRODUCCIÓN TOTAL
              </span>
              <Motorbike className="w-5 h-5 text-[#9A9DA3] shrink-0" />
            </div>
            <div>
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-3xl font-bold tabular-nums text-[#50d8e9]">
                  {produccionSummary.total.toLocaleString('es-MX')}
                </span>
                <span className="font-mono text-sm text-[#9A9DA3] tabular-nums">
                  unidades
                </span>
              </div>
              <div className="mt-3 pt-3 border-t border-white/[0.05] flex items-center justify-between text-xs text-[#9A9DA3] font-mono tabular-nums">
                <span>Lotes Ensamblados : {produccionSummary.lotes.toLocaleString('es-MX')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Unified 3-Pillar Command Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pillar 1: Varianza (BD1) */}
          <button
            type="button"
            onClick={() => scrollTo('varianza')}
            className="text-left bg-[#0a0a0b] border border-[#232426] hover:border-[#50d8e9]/50 rounded-xl p-6 transition-colors cursor-pointer group flex flex-col justify-between min-h-[196px]"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#9A9DA3]">
                VARIANZA TIEMPO STANDAR (STV)
              </span>
              <ArrowDownRight className="w-4 h-4 text-[#9A9DA3] group-hover:text-[#50d8e9] transition-colors shrink-0" />
            </div>
            <div>
              <div className="flex items-baseline gap-3">
                <span
                  className={`font-mono text-3xl font-bold tabular-nums ${
                    bd1Summary.avgVarSeg > 0.05
                      ? 'text-[#fb7185]'
                      : bd1Summary.avgVarSeg < -0.05
                        ? 'text-[#50d8e9]'
                        : 'text-[#e5e2e3]'
                  }`}
                >
                  {formatSigned(bd1Summary.avgVarSeg, 1, ' s')}
                </span>
                <span className="font-mono text-sm text-[#9A9DA3] tabular-nums">
                  ({formatSigned(bd1Summary.avgVarPct, 1, '%')})
                </span>
              </div>
              <div className="mt-3 pt-3 border-t border-white/[0.05] flex items-center justify-between text-xs text-[#9A9DA3] font-mono tabular-nums">
                <span>{bd1Summary.count} registros filtrados</span>
                <span>
                  {bd1Summary.overCount} extra · {bd1Summary.saveCount} ahorro
                </span>
              </div>
            </div>
          </button>

          {/* Pillar 2: ECN Ensamblaje */}
          <button
            type="button"
            onClick={() => scrollTo('ecn')}
            className="text-left bg-[#0a0a0b] border border-[#232426] hover:border-[#bec2ff]/50 rounded-xl p-6 transition-colors cursor-pointer group flex flex-col justify-between min-h-[196px]"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#9A9DA3]">
                EJECUCION DE ENSAMBLAJE (ECN)
              </span>
              <ArrowDownRight className="w-4 h-4 text-[#9A9DA3] group-hover:text-[#bec2ff] transition-colors shrink-0" />
            </div>
            <div>
              <div className="flex items-baseline gap-3">
                <span
                  className={`font-mono text-3xl font-bold tabular-nums ${
                    ecnSummary.exitoPct >= ecnSummary.goalPct
                      ? 'text-[#50d8e9]'
                      : 'text-[#ffb689]'
                  }`}
                >
                  {ecnSummary.exitoPct.toFixed(1)}%
                </span>
                <span className="font-mono text-sm text-[#9A9DA3] tabular-nums">
                  ({ecnSummary.exitoCount}/{ecnSummary.totalCount} A tiempo)
                </span>
              </div>
              <div className="mt-3 pt-3 border-t border-white/[0.05] flex items-center justify-between text-xs text-[#9A9DA3] font-mono tabular-nums">
                <span>Meta: {ecnSummary.goalPct}%</span>
                <span>Lead Time prom: {ecnSummary.avgLeadTime.toFixed(1)} d</span>
              </div>
            </div>
          </button>

          {/* Pillar 3: Capacidad Torque (SPC) */}
          <button
            type="button"
            onClick={() => scrollTo('torque')}
            className="text-left bg-[#0a0a0b] border border-[#232426] hover:border-[#5E6BFF]/60 rounded-xl p-6 transition-colors cursor-pointer group flex flex-col justify-between min-h-[196px]"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#9A9DA3]">
                Capacidad Torque ({torqueSummary.pointName})
              </span>
              <ArrowDownRight className="w-4 h-4 text-[#9A9DA3] group-hover:text-[#bec2ff] transition-colors shrink-0" />
            </div>
            <div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-mono text-[#9A9DA3]">Media (X̄)</span>
                  <span
                    className={`font-mono text-3xl font-bold tabular-nums ${
                      torqueSummary.count === 0
                        ? 'text-[#e5e2e3]'
                        : isTorqueWithin4Pct
                          ? 'text-[#22c55e]'
                          : 'text-[#ef4444]'
                    }`}
                  >
                    {torqueSummary.count > 0 ? torqueSummary.mean.toFixed(2) : '0.00'}
                  </span>
                  <span className="font-mono text-sm text-[#9A9DA3]">Nm</span>
                </div>
                <span className="font-mono text-sm text-[#9A9DA3] tabular-nums">
                  Nominal: {torqueSummary.count > 0 ? torqueSummary.nominal.toFixed(2) : '0.00'} Nm
                </span>
              </div>
              <div className="mt-3 pt-3 border-t border-white/[0.05] flex items-center justify-between text-xs text-[#9A9DA3] font-mono tabular-nums">
                <span>{torqueSummary.count} mediciones</span>
                <span>Fuera Spec: {torqueSummary.oosPct.toFixed(2)}%</span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
