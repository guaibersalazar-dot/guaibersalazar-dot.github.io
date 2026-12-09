import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import Chart, { type Plugin } from 'chart.js/auto';
import { Search, ShieldCheck, Upload } from 'lucide-react';
import {
  COMPLETION_INSTRUMENTS,
  evaluateEcn,
  parseCsvToEcns,
  type EcnRawRecord,
} from '../data/kpisData';

interface EcnSectionProps {
  rawEcns: EcnRawRecord[];
  sourceLabel: string;
  goalPct: number;
  leadTimeGoalDays: number;
  onGoalPctChange: (val: number) => void;
  onLeadTimeGoalChange: (val: number) => void;
  onUpdateEcns: (ecns: EcnRawRecord[], sourceLabel: string) => void;
  resetVersion: number;
}

export function EcnSection({
  rawEcns,
  sourceLabel,
  goalPct,
  leadTimeGoalDays,
  onGoalPctChange,
  onLeadTimeGoalChange,
  onUpdateEcns,
  resetVersion,
}: EcnSectionProps) {
  const [filterPeriodo, setFilterPeriodo] = useState('ALL');
  const [filterLinea, setFilterLinea] = useState('ALL');
  const [filterModelo, setFilterModelo] = useState('ALL');
  const [filterCumplimiento, setFilterCumplimiento] = useState<
    'ALL' | 'A tiempo' | 'Parcial' | 'Retraso'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stackedCanvasRef = useRef<HTMLCanvasElement>(null);
  const instrumentCanvasRef = useRef<HTMLCanvasElement>(null);
  const leadTimeCanvasRef = useRef<HTMLCanvasElement>(null);

  const stackedChartRef = useRef<Chart | null>(null);
  const instrumentChartRef = useRef<Chart | null>(null);
  const leadTimeChartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (resetVersion === 0) return;
    setFilterPeriodo('ALL');
    setFilterLinea('ALL');
    setFilterModelo('ALL');
    setFilterCumplimiento('ALL');
    setSearchQuery('');
    setBanner(null);
  }, [resetVersion]);

  const periodos = useMemo(() => [...new Set(rawEcns.map((e) => e.periodo))], [rawEcns]);
  const lineas = useMemo(() => [...new Set(rawEcns.map((e) => e.linea))].sort(), [rawEcns]);
  const modelos = useMemo(() => [...new Set(rawEcns.map((e) => e.modelo))].sort(), [rawEcns]);

  const filteredEcns = useMemo(() => {
    const evaluated = rawEcns.map(evaluateEcn);
    const q = searchQuery.trim().toLowerCase();
    return evaluated.filter((item) => {
      if (filterPeriodo !== 'ALL' && item.periodo !== filterPeriodo) return false;
      if (filterLinea !== 'ALL' && item.linea !== filterLinea) return false;
      if (filterModelo !== 'ALL' && item.modelo !== filterModelo) return false;
      if (filterCumplimiento !== 'ALL' && item.resultado !== filterCumplimiento) return false;
      if (q) {
        const tablaResultado =
          item.resultado === 'A tiempo'
            ? 'Éxito Completo'
            : item.resultado === 'Parcial'
              ? 'Éxito Parcial'
              : 'Sin Éxito';
        const hay = `${item.ecn} ${item.periodo} ${item.linea} ${item.modelo} ${item.resultado} ${tablaResultado}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rawEcns, filterPeriodo, filterLinea, filterModelo, filterCumplimiento, searchQuery]);

  const kpis = useMemo(() => {
    const total = filteredEcns.length;
    if (total === 0) {
      return {
        exitoPct: 0,
        exitoCount: 0,
        total: 0,
        oportunaPct: 0,
        instrumentosPct: 0,
        instrumentosCount: 0,
        avgLead: 0,
        totalRetraso: 0,
      };
    }
    const exitoCount = filteredEcns.filter((r) => r.exitoTotal).length;
    const oportunaCount = filteredEcns.filter((r) => r.oportuna).length;
    const instrumentosCount = filteredEcns.filter((r) =>
      COMPLETION_INSTRUMENTS.every((inst) => Boolean(r.instrumentos[inst.key]))
    ).length;
    const avgLead = filteredEcns.reduce((a, b) => a + b.leadTimeDias, 0) / total;
    const totalRetraso = filteredEcns.reduce((a, b) => a + b.diasRetraso, 0);
    return {
      exitoPct: (exitoCount / total) * 100,
      exitoCount,
      total,
      oportunaPct: (oportunaCount / total) * 100,
      instrumentosPct: (instrumentosCount / total) * 100,
      instrumentosCount,
      avgLead,
      totalRetraso,
    };
  }, [filteredEcns]);

  // Chart 1: Stacked Period Compliance vs Goal Line
  useEffect(() => {
    const canvas = stackedCanvasRef.current;
    if (!canvas) return;
    stackedChartRef.current?.destroy();

    const map = new Map<string, { total: number; aTiempo: number; parcial: number; retraso: number }>();
    for (const r of filteredEcns) {
      if (!map.has(r.periodo)) map.set(r.periodo, { total: 0, aTiempo: 0, parcial: 0, retraso: 0 });
      const b = map.get(r.periodo)!;
      b.total += 1;
      if (r.resultado === 'A tiempo') b.aTiempo += 1;
      else if (r.resultado === 'Parcial') b.parcial += 1;
      else b.retraso += 1;
    }

    const labels = Array.from(map.keys());
    const aTiempoPct = labels.map((k) => {
      const b = map.get(k)!;
      return b.total > 0 ? Number(((b.aTiempo / b.total) * 100).toFixed(1)) : 0;
    });
    const parcialPct = labels.map((k) => {
      const b = map.get(k)!;
      return b.total > 0 ? Number(((b.parcial / b.total) * 100).toFixed(1)) : 0;
    });
    const retrasoPct = labels.map((k) => {
      const b = map.get(k)!;
      return b.total > 0 ? Number(((b.retraso / b.total) * 100).toFixed(1)) : 0;
    });

    const goalLinePlugin: Plugin = {
      id: 'goalLinePlugin',
      afterDatasetsDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        if (!chartArea || !scales.y) return;
        const yPos = scales.y.getPixelForValue(goalPct);
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#e5e2e3';
        ctx.moveTo(chartArea.left, yPos);
        ctx.lineTo(chartArea.right, yPos);
        ctx.stroke();

        ctx.fillStyle = '#e5e2e3';
        ctx.font = '600 11px JetBrains Mono, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`Meta: ${goalPct}%`, chartArea.right - 6, yPos - 6);
        ctx.restore();
      },
    };

    stackedChartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Éxito Completo (%)',
            data: aTiempoPct,
            backgroundColor: 'rgba(80, 216, 233, 0.85)',
            borderColor: '#50d8e9',
            borderWidth: 1,
            stack: 'periodoStack',
          },
          {
            label: 'Éxito Parcial (%)',
            data: parcialPct,
            backgroundColor: 'rgba(251, 191, 36, 0.85)',
            borderColor: '#fbbf24',
            borderWidth: 1,
            stack: 'periodoStack',
          },
          {
            label: 'Sin Éxito (%)',
            data: retrasoPct,
            backgroundColor: 'rgba(251, 113, 133, 0.8)',
            borderColor: '#fb7185',
            borderWidth: 1,
            stack: 'periodoStack',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: '#c6c5d8', font: { family: 'DM Sans, sans-serif', size: 12 } },
          },
          tooltip: {
            backgroundColor: '#0d0e0f',
            borderColor: '#232426',
            borderWidth: 1,
            callbacks: {
              afterBody: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const b = map.get(labels[idx]);
                return b
                  ? [`Éxito Completo: ${b.aTiempo} · Éxito Parcial: ${b.parcial} · Sin Éxito: ${b.retraso} (de ${b.total})`]
                  : [];
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: { color: '#9A9DA3', font: { family: 'JetBrains Mono, monospace', size: 11 } },
          },
          y: {
            stacked: true,
            min: 0,
            max: 100,
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: {
              color: '#9A9DA3',
              font: { family: 'JetBrains Mono, monospace', size: 11 },
              callback: (v) => `${v}%`,
            },
            title: {
              display: true,
              text: 'Porcentaje de ECNs (%)',
              color: '#c6c5d8',
              font: { family: 'DM Sans, sans-serif', size: 12, weight: 600 },
            },
          },
        },
      },
      plugins: [goalLinePlugin],
    });

    return () => {
      stackedChartRef.current?.destroy();
      stackedChartRef.current = null;
    };
  }, [filteredEcns, goalPct]);

  // Chart 2: Engineering Instruments Completion (%)
  useEffect(() => {
    const canvas = instrumentCanvasRef.current;
    if (!canvas) return;
    instrumentChartRef.current?.destroy();

    const total = filteredEcns.length;
    const stats = COMPLETION_INSTRUMENTS.map((inst) => {
      const count = filteredEcns.filter((r) => Boolean(r.instrumentos[inst.key])).length;
      const pct = total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0;
      return { label: inst.label, pct, count, total };
    }).sort((a, b) => a.pct - b.pct);

    instrumentChartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: stats.map((s) => s.label),
        datasets: [
          {
            label: '% de completitud',
            data: stats.map((s) => s.pct),
            backgroundColor: stats.map((s) =>
              s.pct >= 90
                ? 'rgba(80, 216, 233, 0.85)'
                : s.pct >= 75
                  ? 'rgba(255, 182, 137, 0.85)'
                  : 'rgba(251, 113, 133, 0.85)'
            ),
            borderRadius: 4,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0d0e0f',
            borderColor: '#232426',
            borderWidth: 1,
            callbacks: {
              label: (context) => {
                const item = stats[context.dataIndex];
                return `${item.pct.toFixed(1)}% (${item.count} de ${item.total} ECNs)`;
              },
            },
          },
        },
        scales: {
          x: {
            min: 0,
            max: 100,
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: {
              color: '#9A9DA3',
              font: { family: 'JetBrains Mono, monospace', size: 11 },
              callback: (v) => `${v}%`,
            },
            title: {
              display: true,
              text: '% de Completitud por Instrumento',
              color: '#c6c5d8',
              font: { family: 'DM Sans, sans-serif', size: 12, weight: 600 },
            },
          },
          y: {
            grid: { display: false },
            ticks: { color: '#e5e2e3', font: { family: 'DM Sans, sans-serif', size: 12 } },
          },
        },
      },
    });

    return () => {
      instrumentChartRef.current?.destroy();
      instrumentChartRef.current = null;
    };
  }, [filteredEcns]);

  // Chart 3: Lead Time vs Delay Days Scatter
  useEffect(() => {
    const canvas = leadTimeCanvasRef.current;
    if (!canvas) return;
    leadTimeChartRef.current?.destroy();

    const successPoints = filteredEcns
      .filter((r) => r.exitoTotal)
      .map((r) => ({ x: r.leadTimeDias, y: r.diasRetraso, ecn: r.ecn, linea: r.linea, modelo: r.modelo }));

    const nonSuccessPoints = filteredEcns
      .filter((r) => !r.exitoTotal)
      .map((r) => ({ x: r.leadTimeDias, y: r.diasRetraso, ecn: r.ecn, linea: r.linea, modelo: r.modelo }));

    const maxX = Math.max(leadTimeGoalDays + 2, ...filteredEcns.map((r) => r.leadTimeDias + 1), 10);

    const leadTimeVerticalPlugin: Plugin = {
      id: 'leadTimeVerticalLinePlugin',
      afterDatasetsDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        if (!chartArea || !scales.x) return;
        const xPos = scales.x.getPixelForValue(leadTimeGoalDays);
        if (xPos < chartArea.left || xPos > chartArea.right) return;
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffb689';
        ctx.moveTo(xPos, chartArea.top);
        ctx.lineTo(xPos, chartArea.bottom);
        ctx.stroke();

        ctx.fillStyle = '#ffb689';
        ctx.font = '600 11px JetBrains Mono, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          `Lead Time Meta: ${leadTimeGoalDays} d`,
          Math.min(xPos + 6, chartArea.right - 135),
          chartArea.top + 14
        );
        ctx.restore();
      },
    };

    leadTimeChartRef.current = new Chart(canvas, {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: 'Éxito Total',
            data: successPoints,
            backgroundColor: 'rgba(80, 216, 233, 0.85)',
            borderColor: '#50d8e9',
            pointRadius: 7,
            pointHoverRadius: 9,
          },
          {
            label: 'No Cumple / Retraso',
            data: nonSuccessPoints,
            backgroundColor: 'rgba(251, 113, 133, 0.85)',
            borderColor: '#fb7185',
            pointRadius: 7,
            pointHoverRadius: 9,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: '#c6c5d8', font: { family: 'DM Sans, sans-serif', size: 12 } },
          },
          tooltip: {
            backgroundColor: '#0d0e0f',
            borderColor: '#232426',
            borderWidth: 1,
            callbacks: {
              label: (context) => {
                const d = context.raw as { ecn: string; linea: string; modelo: string; x: number; y: number };
                return `${d.ecn} (${d.linea} · ${d.modelo}): Lead Time ${d.x} d · Días de retraso ${d.y} d`;
              },
            },
          },
        },
        scales: {
          x: {
            type: 'linear',
            min: 0,
            suggestedMax: maxX,
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#9A9DA3', font: { family: 'JetBrains Mono, monospace', size: 11 } },
            title: {
              display: true,
              text: 'Lead Time de Implementación (Días)',
              color: '#c6c5d8',
              font: { family: 'DM Sans, sans-serif', size: 12, weight: 600 },
            },
          },
          y: {
            min: 0,
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: {
              stepSize: 1,
              color: '#9A9DA3',
              font: { family: 'JetBrains Mono, monospace', size: 11 },
            },
            title: {
              display: true,
              text: 'Días de Retraso',
              color: '#c6c5d8',
              font: { family: 'DM Sans, sans-serif', size: 12, weight: 600 },
            },
          },
        },
      },
      plugins: [leadTimeVerticalPlugin],
    });

    return () => {
      leadTimeChartRef.current?.destroy();
      leadTimeChartRef.current = null;
    };
  }, [filteredEcns, leadTimeGoalDays]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const parsed = parseCsvToEcns(String(ev.target?.result || ''));
      if (parsed.length === 0) {
        setBanner({ type: 'error', message: 'El CSV no contiene filas válidas de ECN.' });
        return;
      }
      onUpdateEcns(parsed, file.name);
      setBanner({ type: 'success', message: `Cargados ${parsed.length} registros ECN desde "${file.name}".` });
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const resetFilters = () => {
    setFilterPeriodo('ALL');
    setFilterLinea('ALL');
    setFilterModelo('ALL');
    setFilterCumplimiento('ALL');
    setSearchQuery('');
  };

  const renderBadge = (ok: boolean) =>
    ok ? (
      <span className="font-mono text-[11px] font-bold text-[#50d8e9]">OK</span>
    ) : (
      <span className="font-mono text-[11px] font-bold text-[#fb7185]">Pend.</span>
    );

  return (
    <section id="ecn" className="px-6 md:px-8 border-t border-[#232426] py-20 lg:py-24 bg-[#050505]">
      <div className="max-w-[1516px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-[#0d0e0f] border border-[#232426] text-[#50d8e9] shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-[28px] sm:text-[36px] leading-[1.15] tracking-[-0.04em] font-medium text-[#e5e2e3]">
                Ejecución Oportuna De Ensamblaje (ECN)
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input ref={fileInputRef} type="file" accept=".csv,.tsv,.txt" onChange={handleFileChange} className="hidden" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 rounded text-xs sm:text-sm font-medium bg-[#1a1b1d] hover:bg-[#232426] text-[#e5e2e3] border border-[#232426] transition inline-flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#50d8e9]" />
              Cargar CSV ECN
            </button>
          </div>
        </div>

        {banner && (
          <div
            role="alert"
            className={`rounded-xl px-4 py-3 border text-xs sm:text-sm flex items-center justify-between gap-3 ${
              banner.type === 'success'
                ? 'bg-[#50d8e9]/10 border-[#50d8e9]/30 text-[#50d8e9]'
                : banner.type === 'error'
                  ? 'bg-[#fb7185]/10 border-[#fb7185]/30 text-[#ffb4ab]'
                  : 'bg-[#bec2ff]/10 border-[#bec2ff]/30 text-[#bec2ff]'
            }`}
          >
            <span>{banner.message}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-xs font-mono uppercase opacity-80 hover:opacity-100 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Control de Metas y Filtros */}
        <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-[#e5e2e3]">
                Control de Metas y Filtros de Datos ECN
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-[#070708] border border-[#232426] rounded px-3 py-1.5">
                <label htmlFor="ecnGoalPct" className="text-xs font-mono text-[#c6c5d8] whitespace-nowrap">
                  Meta Éxito (%):
                </label>
                <input
                  id="ecnGoalPct"
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={goalPct}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onGoalPctChange(Number.isFinite(val) && val > 0 ? Math.min(100, val) : 95);
                  }}
                  className="w-16 rounded border border-[#232426] bg-[#101112] px-2 py-1 text-xs font-mono font-bold text-[#e5e2e3] text-right outline-none focus:border-[#50d8e9]"
                />
              </div>

              <div className="flex items-center gap-2 bg-[#070708] border border-[#232426] rounded px-3 py-1.5">
                <label htmlFor="ecnLeadGoal" className="text-xs font-mono text-[#c6c5d8] whitespace-nowrap">
                  Lead Time Meta (Días):
                </label>
                <input
                  id="ecnLeadGoal"
                  type="number"
                  min={0}
                  max={120}
                  step={0.5}
                  value={leadTimeGoalDays}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onLeadTimeGoalChange(Number.isFinite(val) && val >= 0 ? val : 5);
                  }}
                  className="w-16 rounded border border-[#232426] bg-[#101112] px-2 py-1 text-xs font-mono font-bold text-[#e5e2e3] text-right outline-none focus:border-[#ffb689]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-4 border-t border-white/[0.05]">
            <div>
              <label htmlFor="ecnFilterPeriodo" className="block text-[11px] font-mono text-[#9A9DA3] uppercase mb-1">
                Período
              </label>
              <select
                id="ecnFilterPeriodo"
                value={filterPeriodo}
                onChange={(e) => setFilterPeriodo(e.target.value)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-xs text-[#e5e2e3] outline-none focus:border-[#50d8e9]"
              >
                <option value="ALL">Todos los Períodos</option>
                {periodos.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ecnFilterLinea" className="block text-[11px] font-mono text-[#9A9DA3] uppercase mb-1">
                Línea de Ensamblaje
              </label>
              <select
                id="ecnFilterLinea"
                value={filterLinea}
                onChange={(e) => setFilterLinea(e.target.value)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-xs text-[#e5e2e3] outline-none focus:border-[#50d8e9]"
              >
                <option value="ALL">Todas las Líneas</option>
                {lineas.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ecnFilterModelo" className="block text-[11px] font-mono text-[#9A9DA3] uppercase mb-1">
                Modelo
              </label>
              <select
                id="ecnFilterModelo"
                value={filterModelo}
                onChange={(e) => setFilterModelo(e.target.value)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-xs text-[#e5e2e3] outline-none focus:border-[#50d8e9]"
              >
                <option value="ALL">Todos los Modelos</option>
                {modelos.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ecnFilterCond" className="block text-[11px] font-mono text-[#9A9DA3] uppercase mb-1">
                Condición ECN
              </label>
              <select
                id="ecnFilterCond"
                value={filterCumplimiento}
                onChange={(e) => setFilterCumplimiento(e.target.value as typeof filterCumplimiento)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-xs text-[#e5e2e3] outline-none focus:border-[#50d8e9]"
              >
                <option value="ALL">Todos los ECNs</option>
                <option value="A tiempo">A tiempo</option>
                <option value="Parcial">Parcial</option>
                <option value="Retraso">Retraso</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={resetFilters}
                className="w-full px-3 py-2 rounded text-xs font-mono bg-[#101112] hover:bg-[#1a1b1d] text-[#bec2ff] border border-[#232426] transition cursor-pointer"
              >
                Limpiar Filtros
              </button>
            </div>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#9A9DA3]">ÉXITO COMPLETO</span>
              <span className={kpis.exitoPct >= goalPct ? 'text-[#50d8e9]' : 'text-[#fb7185]'}>
                {kpis.total === 0 ? 'Sin datos' : kpis.exitoPct >= goalPct ? 'Sobre Meta' : 'Bajo Meta'}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-3xl font-bold text-[#e5e2e3]">{kpis.exitoPct.toFixed(1)}%</span>
              <span className="text-xs text-[#9A9DA3]">
                ({kpis.exitoCount}/{kpis.total})
              </span>
            </div>
            <p className="text-xs text-[#9A9DA3] mt-1.5">Ejecución oportuna y 100% de los instrumentales</p>
          </div>

          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#9A9DA3]">Ejecución Oportuna</span>
              <span className="text-[#50d8e9]">A Tiempo</span>
            </div>
            <div className="mt-2.5 font-mono text-3xl font-bold text-[#e5e2e3] tabular-nums">
              {kpis.oportunaPct.toFixed(1)}%
            </div>
            <p className="text-xs text-[#9A9DA3] mt-1.5">Implementado antes o en fecha efectiva</p>
          </div>

          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#9A9DA3]">Instrumentos</span>
              <span className="text-[#bec2ff]">7/7 Completos</span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-3xl font-bold text-[#e5e2e3]">{kpis.instrumentosPct.toFixed(1)}%</span>
              <span className="text-xs text-[#9A9DA3]">
                ({kpis.instrumentosCount}/{kpis.total})
              </span>
            </div>
            <p className="text-xs text-[#9A9DA3] mt-1.5">Todos los instrumentos del modelo validados</p>
          </div>

          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#9A9DA3]">Lead Time / Días Retraso</span>
              <span className="text-[#fb7185] tabular-nums">
                {Number(kpis.totalRetraso.toFixed(1))} d retraso
              </span>
            </div>
            <div className="mt-2.5 font-mono text-3xl font-bold text-[#e5e2e3] tabular-nums">
              {kpis.avgLead.toFixed(1)} d
            </div>
            <p className="text-xs text-[#9A9DA3] mt-1.5">Promedio de culminación de las actividades</p>
          </div>
        </div>

        {/* Gráfica 1 */}
        <div className="bg-[#070708] rounded-xl border border-[#232426] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-white/[0.05]">
            <div>
              <h3 className="font-display text-base sm:text-lg font-medium text-[#e5e2e3]">
                Cumplimiento De Éxito Por Periodo
              </h3>
              <p className="text-xs text-[#9A9DA3] mt-0.5">
                Distribución de ECNs por período: Éxito Completo, Éxito Parcial y Sin Éxito.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 text-[#50d8e9]">
                <span className="w-2.5 h-2.5 bg-[#50d8e9] inline-block" />
                Éxito Completo (%)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#fbbf24]">
                <span className="w-2.5 h-2.5 bg-[#fbbf24] inline-block" />
                Éxito Parcial (%)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#fb7185]">
                <span className="w-2.5 h-2.5 bg-[#fb7185] inline-block" />
                Sin Éxito (%)
              </span>
            </div>
          </div>
          <div className="relative h-[340px] sm:h-[380px] w-full mt-4">
            <canvas ref={stackedCanvasRef} />
          </div>
        </div>

        {/* Gráfica 2 & Gráfica 3 side by side on XL or stacked cleanly */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-[#070708] rounded-xl border border-[#232426] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-white/[0.05]">
              <div>
                <h3 className="font-display text-base sm:text-lg font-medium text-[#e5e2e3]">
                  Diagnóstico por Instrumento de Ingeniería
                </h3>
                <p className="text-xs text-[#9A9DA3] mt-0.5">
                  % de completitud individual de cada instrumento.
                </p>
              </div>
              <span className="text-xs font-mono text-[#c6c5d8]">% de Completitud</span>
            </div>
            <div className="relative h-[360px] w-full mt-4">
              <canvas ref={instrumentCanvasRef} />
            </div>
          </div>

          <div className="bg-[#070708] rounded-xl border border-[#232426] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-white/[0.05]">
              <div>
                <h3 className="font-display text-base sm:text-lg font-medium text-[#e5e2e3]">
                  Lead Time (Días) vs. Días de Retraso
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
                <span className="text-[#50d8e9]">● Éxito Total</span>
                <span className="text-[#fb7185]">● Retraso</span>
                <span className="text-[#ffb689]">--- Meta</span>
              </div>
            </div>
            <div className="relative h-[360px] w-full mt-4">
              <canvas ref={leadTimeCanvasRef} />
            </div>
          </div>
        </div>

        {/* Matriz de Validación Individual de Instrumentos por ECN */}
        <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#232426] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h3 className="font-display text-base font-medium text-[#e5e2e3]">
              Validación Individual de Instrumentos por ECN
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#9A9DA3] absolute left-3 top-2.5" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar ECN, línea o modelo..."
                className="w-full rounded border border-[#232426] bg-[#070708] pl-9 pr-3 py-2 text-xs text-[#e5e2e3] placeholder:text-[#9A9DA3]/50 focus:border-[#50d8e9] outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/[0.06] text-left text-xs">
              <thead className="bg-[#070708] text-[#9A9DA3] font-mono uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-3 py-3 whitespace-nowrap">ECN</th>
                  <th className="px-3 py-3 whitespace-nowrap">Período</th>
                  <th className="px-3 py-3 whitespace-nowrap">Línea</th>
                  <th className="px-3 py-3 whitespace-nowrap">Modelo</th>
                  <th className="px-3 py-3 whitespace-nowrap text-center">Oportuna</th>
                  <th className="px-3 py-3 whitespace-nowrap text-right">Lead Time</th>
                  <th className="px-2.5 py-3 text-center">Catálogo Embalaje</th>
                  <th className="px-2.5 py-3 text-center">HIP Pre-ensamble</th>
                  <th className="px-2.5 py-3 text-center">HIP Ensamble</th>
                  <th className="px-2.5 py-3 text-center">SOS Pre-ensamble</th>
                  <th className="px-2.5 py-3 text-center">SOS Ensamble</th>
                  <th className="px-2.5 py-3 text-center">Check List Tornillería</th>
                  <th className="px-2.5 py-3 text-center">Tabla de Torque</th>
                  <th className="px-2.5 py-3 whitespace-nowrap text-right">Días de Retraso</th>
                  <th className="px-3 py-3 whitespace-nowrap text-center">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredEcns.length === 0 ? (
                  <tr>
                    <td colSpan={15} className="px-4 py-8 text-center text-sm text-[#9A9DA3]">
                      No hay registros ECN que coincidan con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  filteredEcns.map((r) => (
                    <tr key={r.ecn} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-3 py-2.5 font-mono font-bold text-[#e5e2e3] whitespace-nowrap">{r.ecn}</td>
                      <td className="px-3 py-2.5 text-[#c6c5d8] whitespace-nowrap">{r.periodo}</td>
                      <td className="px-3 py-2.5 text-[#c6c5d8] whitespace-nowrap">{r.linea}</td>
                      <td className="px-3 py-2.5 text-[#e5e2e3] whitespace-nowrap">{r.modelo}</td>
                      <td className="px-3 py-2.5 text-center whitespace-nowrap">{renderBadge(r.oportuna)}</td>
                      <td className="px-3 py-2.5 text-right font-mono font-semibold text-[#e5e2e3] whitespace-nowrap tabular-nums">
                        {r.leadTimeDias} d
                      </td>
                      <td className="px-2.5 py-2.5 text-center">{renderBadge(r.instrumentos.catalogo_embalaje)}</td>
                      <td className="px-2.5 py-2.5 text-center">{renderBadge(r.instrumentos.hip_pre_ensamble)}</td>
                      <td className="px-2.5 py-2.5 text-center">{renderBadge(r.instrumentos.hip_ensamble)}</td>
                      <td className="px-2.5 py-2.5 text-center">{renderBadge(r.instrumentos.sos_pre_ensamble)}</td>
                      <td className="px-2.5 py-2.5 text-center">{renderBadge(r.instrumentos.sos_ensamble)}</td>
                      <td className="px-2.5 py-2.5 text-center">{renderBadge(r.instrumentos.checklist_tornilleria)}</td>
                      <td className="px-2.5 py-2.5 text-center">{renderBadge(r.instrumentos.tabla_torque)}</td>
                      <td
                        className={`px-2.5 py-2.5 text-right font-mono font-semibold whitespace-nowrap tabular-nums ${
                          r.diasRetraso > 0 ? 'text-[#fb7185]' : 'text-[#9A9DA3]'
                        }`}
                      >
                        {r.diasRetraso} d
                      </td>
                      <td className="px-3 py-2.5 text-center whitespace-nowrap font-mono text-[11px]">
                        {r.resultado === 'A tiempo' ? (
                          <span className="text-[#50d8e9] font-bold">Éxito Completo</span>
                        ) : r.resultado === 'Parcial' ? (
                          <span className="text-[#fbbf24] font-bold">Éxito Parcial</span>
                        ) : (
                          <span className="text-[#fb7185] font-bold">Sin Éxito</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
