import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import Chart from 'chart.js/auto';
import { Clock, Filter, Search, Upload } from 'lucide-react';
import {
  formatSigned,
  normalizeBd1Rows,
  parseDelimitedText,
  type Bd1Record,
} from '../data/kpisData';

interface VarianceSectionProps {
  records: Bd1Record[];
  sourceLabel: string;
  onUpdateRecords: (records: Bd1Record[], sourceLabel: string) => void;
  resetVersion: number;
}

type SortMode = 'absDesc' | 'desc' | 'asc';

export function VarianceSection({
  records,
  onUpdateRecords,
  resetVersion,
}: VarianceSectionProps) {
  const [filterLinea, setFilterLinea] = useState('ALL');
  const [filterMes, setFilterMes] = useState('ALL');
  const [filterModelo, setFilterModelo] = useState('ALL');
  const [filterEstado, setFilterEstado] = useState<'ALL' | 'UNFAVORABLE' | 'FAVORABLE'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('absDesc');
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (resetVersion === 0) return;
    setFilterLinea('ALL');
    setFilterMes('ALL');
    setFilterModelo('ALL');
    setFilterEstado('ALL');
    setSearchQuery('');
    setSortMode('absDesc');
    setBanner(null);
  }, [resetVersion]);

  const lineas = useMemo(() => [...new Set(records.map((r) => r.linea))].sort(), [records]);
  const meses = useMemo(() => [...new Set(records.map((r) => r.mes))], [records]);
  const modelos = useMemo(() => [...new Set(records.map((r) => r.modelo))].sort(), [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (filterLinea !== 'ALL' && r.linea !== filterLinea) return false;
      if (filterMes !== 'ALL' && r.mes !== filterMes) return false;
      if (filterModelo !== 'ALL' && r.modelo !== filterModelo) return false;
      if (filterEstado === 'UNFAVORABLE' && !(r.varianzaSeg > 0)) return false;
      if (filterEstado === 'FAVORABLE' && !(r.varianzaSeg < 0)) return false;
      if (q) {
        const hay = `${r.linea} ${r.mes} ${r.fecha} ${r.modelo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, filterLinea, filterMes, filterModelo, filterEstado, searchQuery]);

  const kpis = useMemo(() => {
    const count = filteredRecords.length;
    if (count === 0) {
      return { avgVarSeg: 0, avgVarPct: 0, avgStd: 0, avgReal: 0, unfavCount: 0, favCount: 0, count: 0 };
    }
    const avgVarSeg = filteredRecords.reduce((acc, r) => acc + r.varianzaSeg, 0) / count;
    const avgStd = filteredRecords.reduce((acc, r) => acc + r.tiempoStandard, 0) / count;
    const avgReal = filteredRecords.reduce((acc, r) => acc + r.tiempoReal, 0) / count;
    const avgVarPct =
      avgStd !== 0
        ? (avgVarSeg / avgStd) * 100
        : filteredRecords.reduce((acc, r) => acc + r.varianzaPct, 0) / count;
    const unfavCount = filteredRecords.filter((r) => r.varianzaSeg > 0).length;
    const favCount = filteredRecords.filter((r) => r.varianzaSeg < 0).length;
    return { avgVarSeg, avgVarPct, avgStd, avgReal, unfavCount, favCount, count };
  }, [filteredRecords]);

  const divergentSeries = useMemo(() => {
    const items = filteredRecords.map((r) => ({
      label: `${r.linea} · ${r.modelo}${r.fecha ? ` (${r.fecha})` : ''}`,
      value: r.varianzaSeg,
      varianzaSeg: r.varianzaSeg,
      varianzaPct: r.varianzaPct,
      tiempoStandard: r.tiempoStandard,
      tiempoReal: r.tiempoReal,
    }));

    if (sortMode === 'absDesc') items.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
    else if (sortMode === 'desc') items.sort((a, b) => b.value - a.value);
    else items.sort((a, b) => a.value - b.value);

    return items;
  }, [filteredRecords, sortMode]);

  const bottlenecks = useMemo(
    () => [...filteredRecords].filter((r) => r.varianzaSeg > 0).sort((a, b) => b.varianzaSeg - a.varianzaSeg).slice(0, 4),
    [filteredRecords]
  );

  const savings = useMemo(
    () => [...filteredRecords].filter((r) => r.varianzaSeg < 0).sort((a, b) => a.varianzaSeg - b.varianzaSeg).slice(0, 4),
    [filteredRecords]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const labels = divergentSeries.map((d) => d.label);
    const values = divergentSeries.map((d) => Number(d.value.toFixed(2)));
    const bgColors = values.map((v) => (v >= 0 ? 'rgba(251, 113, 133, 0.85)' : 'rgba(80, 216, 233, 0.85)'));
    const borderColors = values.map((v) => (v >= 0 ? '#fb7185' : '#50d8e9'));

    chartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Varianza (Seg)',
            data: values,
            backgroundColor: bgColors,
            borderColor: borderColors,
            borderWidth: 1,
            borderRadius: 4,
            borderSkipped: false,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 250 },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0d0e0f',
            borderColor: '#232426',
            borderWidth: 1,
            titleColor: '#e5e2e3',
            bodyColor: '#c6c5d8',
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              afterBody: (tooltipItems) => {
                const idx = tooltipItems[0]?.dataIndex ?? 0;
                const item = divergentSeries[idx];
                if (!item) return [];
                const cond =
                  item.varianzaSeg > 0
                    ? 'Sobretiempo (Desfavorable)'
                    : item.varianzaSeg < 0
                      ? 'Ahorro de tiempo (Favorable)'
                      : 'Igual al estándar';
                return [
                  `Estado: ${cond}`,
                  `Tiempo Standard: ${item.tiempoStandard.toFixed(1)} s`,
                  `Tiempo Real Prom.: ${item.tiempoReal.toFixed(1)} s`,
                  `Varianza: ${formatSigned(item.varianzaSeg, 1, ' s')} (${formatSigned(item.varianzaPct, 1, '%')})`,
                ];
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              color: (ctx) => (ctx.tick && ctx.tick.value === 0 ? 'rgba(229, 226, 227, 0.45)' : 'rgba(255, 255, 255, 0.05)'),
              lineWidth: (ctx) => (ctx.tick && ctx.tick.value === 0 ? 1.5 : 1),
            },
            ticks: {
              color: '#9A9DA3',
              font: { family: 'JetBrains Mono, monospace', size: 11 },
              callback: (val) => `${val}s`,
            },
            title: {
              display: true,
              text: 'Desviación en Segundos respecto al Estándar (0 s)',
              color: '#c6c5d8',
              font: { family: 'DM Sans, sans-serif', size: 12, weight: 600 },
            },
          },
          y: {
            grid: { display: false },
            ticks: {
              color: '#e5e2e3',
              font: { family: 'JetBrains Mono, monospace', size: 11 },
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [divergentSeries]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const matrix = parseDelimitedText(String(ev.target?.result || ''));
      const parsed = normalizeBd1Rows(matrix);
      if (parsed.length === 0) {
        setBanner({ type: 'error', message: 'El archivo CSV no contiene registros válidos a partir de la Fila 1.' });
        return;
      }
      onUpdateRecords(parsed, `${file.name} (BD1)`);
      setBanner({ type: 'success', message: `Archivo "${file.name}" cargado: ${parsed.length} registros procesados.` });
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const resetFilters = () => {
    setFilterLinea('ALL');
    setFilterMes('ALL');
    setFilterModelo('ALL');
    setFilterEstado('ALL');
    setSearchQuery('');
  };

  const cycleSort = () => {
    setSortMode((prev) => (prev === 'absDesc' ? 'desc' : prev === 'desc' ? 'asc' : 'absDesc'));
  };

  return (
    <section id="varianza" className="px-6 md:px-8 border-t border-[#232426] py-20 lg:py-24">
      <div className="max-w-[1516px] mx-auto space-y-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-[#0d0e0f] border border-[#232426] text-[#ffb689] shrink-0 mt-0.5">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-[28px] sm:text-[36px] leading-[1.15] tracking-[-0.04em] font-medium text-[#e5e2e3]">
                Varianza De Tiempo Estándar Vs Actual (STV)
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
              Cargar CSV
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

        {/* Filters */}
        <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.15em] text-[#c6c5d8]">
              <Filter className="w-3.5 h-3.5 text-[#50d8e9]" />
              Filtros de Análisis Operativo
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-mono text-[#bec2ff] hover:text-white underline self-start sm:self-auto cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="bd1FilterLinea" className="block text-[11px] font-mono text-[#9A9DA3] uppercase mb-1.5">
                Línea
              </label>
              <select
                id="bd1FilterLinea"
                value={filterLinea}
                onChange={(e) => setFilterLinea(e.target.value)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-sm text-[#e5e2e3] focus:border-[#50d8e9] outline-none"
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
              <label htmlFor="bd1FilterMes" className="block text-[11px] font-mono text-[#9A9DA3] uppercase mb-1.5">
                Mes
              </label>
              <select
                id="bd1FilterMes"
                value={filterMes}
                onChange={(e) => setFilterMes(e.target.value)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-sm text-[#e5e2e3] focus:border-[#50d8e9] outline-none"
              >
                <option value="ALL">Todos los Meses</option>
                {meses.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="bd1FilterModelo" className="block text-[11px] font-mono text-[#9A9DA3] uppercase mb-1.5">
                Modelo
              </label>
              <select
                id="bd1FilterModelo"
                value={filterModelo}
                onChange={(e) => setFilterModelo(e.target.value)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-sm text-[#e5e2e3] focus:border-[#50d8e9] outline-none"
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
              <label htmlFor="bd1FilterEstado" className="block text-[11px] font-mono text-[#9A9DA3] uppercase mb-1.5">
                Condición de Varianza
              </label>
              <select
                id="bd1FilterEstado"
                value={filterEstado}
                onChange={(e) => setFilterEstado(e.target.value as typeof filterEstado)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-sm text-[#e5e2e3] focus:border-[#50d8e9] outline-none"
              >
                <option value="ALL">Todos (Sobretiempo y Ahorro)</option>
                <option value="UNFAVORABLE">Desfavorable / Sobretiempo (&gt; 0)</option>
                <option value="FAVORABLE">Favorable / Ahorro (&lt; 0)</option>
              </select>
            </div>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#9A9DA3]">Varianza Promedio</span>
              <span
                className={
                  kpis.avgVarSeg > 0.05
                    ? 'text-[#fb7185]'
                    : kpis.avgVarSeg < -0.05
                      ? 'text-[#50d8e9]'
                      : 'text-[#c6c5d8]'
                }
              >
                {kpis.count === 0
                  ? 'Sin datos'
                  : kpis.avgVarSeg > 0.05
                    ? 'Desfavorable'
                    : kpis.avgVarSeg < -0.05
                      ? 'Favorable'
                      : 'En Estándar'}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span
                className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums ${
                  kpis.avgVarSeg > 0.05
                    ? 'text-[#fb7185]'
                    : kpis.avgVarSeg < -0.05
                      ? 'text-[#50d8e9]'
                      : 'text-[#e5e2e3]'
                }`}
              >
                {formatSigned(kpis.avgVarSeg, 1, ' s')}
              </span>
              <span className="font-mono text-sm text-[#9A9DA3] tabular-nums">
                ({formatSigned(kpis.avgVarPct, 1, '%')})
              </span>
            </div>
            <p className="text-xs text-[#9A9DA3] mt-1.5">Real Promedio − Tiempo Standard (Seg)</p>
          </div>

          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#9A9DA3]">Tiempo Standard Prom.</span>
              <span className="text-[#50d8e9]">Meta</span>
            </div>
            <div className="mt-2.5 font-mono text-2xl sm:text-3xl font-bold text-[#e5e2e3] tabular-nums">
              {kpis.avgStd.toFixed(1)} s
            </div>
            <p className="text-xs text-[#9A9DA3] mt-1.5">Referencia base de ciclo por registro</p>
          </div>

          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#9A9DA3]">Tiempo Real Prom.</span>
              <span className="text-[#bec2ff]">Actual</span>
            </div>
            <div className="mt-2.5 font-mono text-2xl sm:text-3xl font-bold text-[#e5e2e3] tabular-nums">
              {kpis.avgReal.toFixed(1)} s
            </div>
            <p className="text-xs text-[#9A9DA3] mt-1.5">Promedio de ejecución observado en planta</p>
          </div>

          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#9A9DA3]">Sobretiempo vs. Ahorro</span>
              <span className="text-[#c6c5d8] tabular-nums">{kpis.count} reg.</span>
            </div>
            <div className="mt-2.5 flex items-center gap-3 font-mono tabular-nums">
              <div>
                <span className="text-2xl font-bold text-[#fb7185]">{kpis.unfavCount}</span>
                <span className="text-xs text-[#fb7185] ml-1">Extra</span>
              </div>
              <span className="text-[#454655]">/</span>
              <div>
                <span className="text-2xl font-bold text-[#50d8e9]">{kpis.favCount}</span>
                <span className="text-xs text-[#50d8e9] ml-1">Ahorro</span>
              </div>
            </div>
            <p className="text-xs text-[#9A9DA3] mt-1.5">Registros por encima (+) o por debajo (−) de 0</p>
          </div>
        </div>

        {/* Divergent Chart + Side Top Lists */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8 bg-[#050505] rounded-xl border border-[#232426] p-5 sm:p-6 flex flex-col">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pb-4 border-b border-white/[0.05]">
              <div>
                <h3 className="font-display text-base sm:text-lg font-medium text-[#e5e2e3]">
                  Gráfico de Varianza Divergente
                </h3>
              </div>

              <span className="text-xs font-mono text-[#50d8e9]">Varianza (Seg)</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-[#fb7185]">
                  <span className="w-2.5 h-2.5 bg-[#fb7185] inline-block" />
                  Positivo (+): Más tiempo que el estándar (Cuello de botella / Desfavorable)
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#50d8e9]">
                  <span className="w-2.5 h-2.5 bg-[#50d8e9] inline-block" />
                  Negativo (−): Menos tiempo que el estándar (Ahorro / Favorable)
                </span>
              </div>
              <button
                type="button"
                onClick={cycleSort}
                className="text-xs font-mono text-[#c6c5d8] hover:text-white bg-[#0d0e0f] border border-[#232426] px-2.5 py-1 rounded cursor-pointer"
              >
                {sortMode === 'absDesc'
                  ? 'Ordenar: Mayor a menor desvío'
                  : sortMode === 'desc'
                    ? 'Ordenar: Mayor sobretiempo a ahorro'
                    : 'Ordenar: Mayor ahorro a sobretiempo'}
              </button>
            </div>

            <div className="relative flex-1 min-h-[380px] sm:min-h-[430px] w-full mt-1">
              <canvas ref={canvasRef} />
            </div>
          </div>

          <div className="xl:col-span-4 space-y-6">
            <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
              <h3 className="text-xs font-mono uppercase tracking-[0.15em] text-[#e5e2e3]">
                Mayores Sobretiempos (Cuellos de Botella)
              </h3>
              <p className="text-xs text-[#9A9DA3] mt-1">Mayor desviación positiva respecto al tiempo estándar</p>
              <ul className="mt-4 space-y-2.5">
                {bottlenecks.length === 0 ? (
                  <li className="text-xs text-[#9A9DA3]/60 py-2">Sin registros con sobretiempo en el filtro actual.</li>
                ) : (
                  bottlenecks.map((r, i) => (
                    <li
                      key={`${r.linea}-${r.fecha}-${i}`}
                      className="flex items-center justify-between p-3 rounded border border-[#fb7185]/25 bg-[#070708]"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-semibold text-[#e5e2e3] truncate">
                          {r.linea} · {r.modelo}
                        </p>
                        <p className="text-[11px] font-mono text-[#9A9DA3] tabular-nums">
                          {r.mes}
                          {r.fecha ? ` · ${r.fecha}` : ''} (Std {r.tiempoStandard}s → Real {r.tiempoReal}s)
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold text-[#fb7185] shrink-0 tabular-nums">
                        {formatSigned(r.varianzaSeg, 1, 's')}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
              <h3 className="text-xs font-mono uppercase tracking-[0.15em] text-[#e5e2e3]">
                Mejores Eficiencias (Ahorro de Tiempo)
              </h3>
              <p className="text-xs text-[#9A9DA3] mt-1">Mayor reducción de tiempo por debajo del estándar</p>
              <ul className="mt-4 space-y-2.5">
                {savings.length === 0 ? (
                  <li className="text-xs text-[#9A9DA3]/60 py-2">Sin registros con ahorro de tiempo en el filtro actual.</li>
                ) : (
                  savings.map((r, i) => (
                    <li
                      key={`${r.linea}-${r.fecha}-${i}`}
                      className="flex items-center justify-between p-3 rounded border border-[#50d8e9]/25 bg-[#070708]"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-semibold text-[#e5e2e3] truncate">
                          {r.linea} · {r.modelo}
                        </p>
                        <p className="text-[11px] font-mono text-[#9A9DA3] tabular-nums">
                          {r.mes}
                          {r.fecha ? ` · ${r.fecha}` : ''} (Std {r.tiempoStandard}s → Real {r.tiempoReal}s)
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold text-[#50d8e9] shrink-0 tabular-nums">
                        {formatSigned(r.varianzaSeg, 1, 's')}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Table BD1 */}
        <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#232426] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h3 className="font-display text-base font-medium text-[#e5e2e3]">
              Detalle de Registros
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#9A9DA3] absolute left-3 top-2.5" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar línea, modelo o fecha..."
                className="w-full rounded border border-[#232426] bg-[#070708] pl-9 pr-3 py-2 text-xs text-[#e5e2e3] placeholder:text-[#9A9DA3]/50 focus:border-[#50d8e9] outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/[0.06] text-left text-xs sm:text-sm">
              <thead className="bg-[#070708] text-[#9A9DA3] font-mono uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">Linea</th>
                  <th className="px-4 py-3 whitespace-nowrap">Mes</th>
                  <th className="px-4 py-3 whitespace-nowrap">Fecha</th>
                  <th className="px-4 py-3 whitespace-nowrap">Modelo</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">Tiempo Standard (Seg)</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">Tiempo Real Promedio (Seg)</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">Varianza (Seg)</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">Varianza %</th>
                  <th className="px-4 py-3 whitespace-nowrap text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-sm text-[#9A9DA3]">
                      No hay registros que coincidan con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((r, idx) => {
                    const isOver = r.varianzaSeg > 0;
                    const isUnder = r.varianzaSeg < 0;
                    const varClass = isOver
                      ? 'text-[#fb7185] font-bold'
                      : isUnder
                        ? 'text-[#50d8e9] font-bold'
                        : 'text-[#c6c5d8]';
                    return (
                      <tr key={`${r.linea}-${r.fecha}-${idx}`} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3 font-medium text-[#e5e2e3] whitespace-nowrap">{r.linea}</td>
                        <td className="px-4 py-3 text-[#c6c5d8] whitespace-nowrap">{r.mes}</td>
                        <td className="px-4 py-3 font-mono text-xs text-[#9A9DA3] whitespace-nowrap tabular-nums">
                          {r.fecha || '-'}
                        </td>
                        <td className="px-4 py-3 text-[#e5e2e3] whitespace-nowrap">{r.modelo}</td>
                        <td className="px-4 py-3 text-right font-mono text-[#c6c5d8] whitespace-nowrap tabular-nums">
                          {r.tiempoStandard.toFixed(1)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-[#e5e2e3] font-semibold whitespace-nowrap tabular-nums">
                          {r.tiempoReal.toFixed(1)}
                        </td>
                        <td className={`px-4 py-3 text-right font-mono whitespace-nowrap tabular-nums ${varClass}`}>
                          {formatSigned(r.varianzaSeg, 1)}
                        </td>
                        <td className={`px-4 py-3 text-right font-mono whitespace-nowrap tabular-nums ${varClass}`}>
                          {formatSigned(r.varianzaPct, 1, '%')}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap font-mono text-[11px]">
                          {isOver ? (
                            <span className="text-[#fb7185]">+ Sobretiempo</span>
                          ) : isUnder ? (
                            <span className="text-[#50d8e9]">− Ahorro</span>
                          ) : (
                            <span className="text-[#9A9DA3]">= Estándar</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
