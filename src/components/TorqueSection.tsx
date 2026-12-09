import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Upload, Wrench } from 'lucide-react';
import {
  computeProcessStats,
  normalPdf,
  parseTorqueCsv,
  type TorqueRow,
} from '../data/kpisData';

interface TorqueSectionProps {
  rows: TorqueRow[];
  sourceLabel: string;
  selectedPoint: string;
  onSelectPoint: (point: string) => void;
  onUpdateRows: (rows: TorqueRow[], sourceLabel: string) => void;
  resetVersion: number;
}

interface BarGeometry {
  x: number;
  y: number;
  w: number;
  h: number;
  bin: { x0: number; x1: number; count: number; values: number[] };
}

export function TorqueSection({
  rows,
  sourceLabel,
  selectedPoint,
  onSelectPoint,
  onUpdateRows,
  resetVersion,
}: TorqueSectionProps) {
  const [filterModelo, setFilterModelo] = useState('ALL');
  const [filterMes, setFilterMes] = useState('ALL');
  const [filterLinea, setFilterLinea] = useState('ALL');
  const [binsMode, setBinsMode] = useState('12');
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [tooltip, setTooltip] = useState<{
    left: number;
    top: number;
    x0: number;
    x1: number;
    count: number;
    pct: string;
    measures: number[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (resetVersion === 0) return;
    setFilterModelo('ALL');
    setFilterMes('ALL');
    setFilterLinea('ALL');
    setBinsMode('12');
    setBanner(null);
  }, [resetVersion]);
  const geometryRef = useRef<{
    bars: BarGeometry[];
    total: number;
  } | null>(null);

  const points = useMemo(() => [...new Set(rows.map((r) => r.punto))], [rows]);

  const pointRows = useMemo(
    () => rows.filter((r) => !selectedPoint || r.punto === selectedPoint),
    [rows, selectedPoint]
  );

  const modelos = useMemo(
    () => [...new Set(pointRows.map((r) => r.modelo).filter((v) => v && v.trim() !== ''))],
    [pointRows]
  );
  const meses = useMemo(
    () => [...new Set(pointRows.map((r) => r.mes).filter((v) => v && v.trim() !== ''))],
    [pointRows]
  );
  const lineas = useMemo(
    () => [...new Set(pointRows.map((r) => r.linea).filter((v) => v && v.trim() !== ''))],
    [pointRows]
  );

  const filteredRows = useMemo(
    () =>
      pointRows.filter((r) => {
        if (filterModelo !== 'ALL' && r.modelo !== filterModelo) return false;
        if (filterMes !== 'ALL' && r.mes !== filterMes) return false;
        if (filterLinea !== 'ALL' && r.linea !== filterLinea) return false;
        return true;
      }),
    [pointRows, filterModelo, filterMes, filterLinea]
  );

  const spec = useMemo(() => {
    const source = filteredRows.length > 0 ? filteredRows : pointRows;
    const ref = source.find((r) => r.lsl !== null && r.usl !== null);
    if (ref && ref.lsl !== null && ref.usl !== null) {
      const nom = ref.nominal !== null ? ref.nominal : (ref.lsl + ref.usl) / 2;
      return { lsl: ref.lsl, nominal: nom, usl: ref.usl };
    }
    const vals = source.map((r) => r.real);
    if (vals.length > 0) {
      const minV = Math.min(...vals);
      const maxV = Math.max(...vals);
      const midV = (minV + maxV) / 2;
      const spanV = Math.max(maxV - minV, 1);
      return {
        lsl: Number((midV - spanV * 0.75).toFixed(2)),
        nominal: Number(midV.toFixed(2)),
        usl: Number((midV + spanV * 0.75).toFixed(2)),
      };
    }
    return { lsl: 0, nominal: 0, usl: 10 };
  }, [filteredRows, pointRows]);

  const metrics = useMemo(() => {
    const stats = computeProcessStats(filteredRows);
    const n = filteredRows.length;
    const { lsl, nominal, usl } = spec;
    const tol = usl - lsl;

    const cp = stats.sigmaWithin > 0 && tol > 0 ? tol / (6 * stats.sigmaWithin) : 0;
    const cpl = stats.sigmaWithin > 0 ? (stats.mean - lsl) / (3 * stats.sigmaWithin) : 0;
    const cpu = stats.sigmaWithin > 0 ? (usl - stats.mean) / (3 * stats.sigmaWithin) : 0;
    const cpk = Math.min(cpl, cpu);

    const pp = stats.sigmaOverall > 0 && tol > 0 ? tol / (6 * stats.sigmaOverall) : 0;
    const ppl = stats.sigmaOverall > 0 ? (stats.mean - lsl) / (3 * stats.sigmaOverall) : 0;
    const ppu = stats.sigmaOverall > 0 ? (usl - stats.mean) / (3 * stats.sigmaOverall) : 0;
    const ppk = Math.min(ppl, ppu);

    const oosCount = filteredRows.filter((i) => i.real < lsl || i.real > usl).length;
    const oosPct = n > 0 ? (oosCount / n) * 100 : 0;
    const ppm = n > 0 ? Math.round((oosCount / n) * 1000000) : 0;

    return { stats, n, cp, cpk, pp, ppk, oosCount, oosPct, ppm };
  }, [filteredRows, spec]);

  const drawHistogram = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(parent.clientWidth, 300);
    const h = Math.max(parent.clientHeight, 360);

    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const pad = { top: 36, right: 24, bottom: 52, left: 54 };
    const plotW = Math.max(w - pad.left - pad.right, 100);
    const plotH = Math.max(h - pad.top - pad.bottom, 100);

    const { stats, n } = metrics;
    const { lsl, nominal, usl } = spec;

    if (n === 0) {
      ctx.fillStyle = '#9A9DA3';
      ctx.font = '500 13px DM Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No hay mediciones para la combinación de filtros seleccionada.', w / 2, h / 2);
      geometryRef.current = null;
      ctx.restore();
      return;
    }

    const values = filteredRows.map((i) => i.real);
    const minX = Math.min(...values, lsl, nominal);
    const maxX = Math.max(...values, usl, nominal);
    const spanX = Math.max(maxX - minX, 0.5);
    const xMin = minX - spanX * 0.08;
    const xMax = maxX + spanX * 0.08;

    let numBins = 8;
    if (binsMode === 'auto') {
      numBins = Math.min(14, Math.max(5, Math.ceil(1 + 3.322 * Math.log10(Math.max(n, 2)))));
    } else {
      numBins = Math.max(4, parseInt(binsMode, 10) || 8);
    }

    const binWidth = (xMax - xMin) / numBins;
    const bins = Array.from({ length: numBins }, (_, idx) => ({
      x0: xMin + idx * binWidth,
      x1: xMin + (idx + 1) * binWidth,
      count: 0,
      values: [] as number[],
    }));

    for (const v of values) {
      let bIdx = Math.floor((v - xMin) / binWidth);
      if (bIdx < 0) bIdx = 0;
      if (bIdx >= numBins) bIdx = numBins - 1;
      bins[bIdx].count += 1;
      bins[bIdx].values.push(v);
    }

    const steps = 180;
    const curveWithin: { x: number; y: number }[] = [];
    const curveOverall: { x: number; y: number }[] = [];
    let maxCurveY = 0;

    for (let s = 0; s <= steps; s++) {
      const x = xMin + (s / steps) * (xMax - xMin);
      const yW = stats.sigmaWithin > 0 ? normalPdf(x, stats.mean, stats.sigmaWithin) * n * binWidth : 0;
      const yO = stats.sigmaOverall > 0 ? normalPdf(x, stats.mean, stats.sigmaOverall) * n * binWidth : 0;
      curveWithin.push({ x, y: yW });
      curveOverall.push({ x, y: yO });
      maxCurveY = Math.max(maxCurveY, yW, yO);
    }

    const maxBarY = Math.max(...bins.map((b) => b.count), 1);
    const yMax = Math.ceil(Math.max(maxBarY, maxCurveY) * 1.18);

    const toPxX = (val: number) => pad.left + ((val - xMin) / (xMax - xMin)) * plotW;
    const toPxY = (freq: number) => pad.top + plotH - (freq / yMax) * plotH;

    // Grid & Y ticks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#9A9DA3';
    ctx.font = '500 11px JetBrains Mono, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const yTicks = 5;
    for (let t = 0; t <= yTicks; t++) {
      const yVal = Math.round((yMax / yTicks) * t);
      const py = toPxY(yVal);
      ctx.beginPath();
      ctx.moveTo(pad.left, py);
      ctx.lineTo(pad.left + plotW, py);
      ctx.stroke();
      ctx.fillText(String(yVal), pad.left - 8, py);
    }

    // Bars
    const bars: BarGeometry[] = bins.map((b) => {
      const bx = toPxX(b.x0) + 1;
      const bw = Math.max(toPxX(b.x1) - toPxX(b.x0) - 2, 2);
      const by = toPxY(b.count);
      const bh = Math.max(pad.top + plotH - by, 0);
      const mid = (b.x0 + b.x1) / 2;
      const outOfSpec = mid < lsl || mid > usl;

      ctx.fillStyle = outOfSpec ? 'rgba(251, 113, 133, 0.28)' : 'rgba(198, 197, 216, 0.16)';
      ctx.strokeStyle = outOfSpec ? 'rgba(251, 113, 133, 0.85)' : 'rgba(198, 197, 216, 0.45)';
      ctx.lineWidth = 1;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);

      return { x: bx, y: by, w: bw, h: bh, bin: b };
    });

    // Short-term solid curve (Cpk)
    if (stats.sigmaWithin > 0) {
      ctx.save();
      ctx.beginPath();
      curveWithin.forEach((p, i) => {
        const px = toPxX(p.x);
        const py = toPxY(p.y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#50d8e9';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.restore();
    }

    // Long-term dotted curve (Ppk)
    if (stats.sigmaOverall > 0) {
      ctx.save();
      ctx.beginPath();
      curveOverall.forEach((p, i) => {
        const px = toPxX(p.x);
        const py = toPxY(p.y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = '#bec2ff';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([3, 4]);
      ctx.stroke();
      ctx.restore();
    }

    const drawSpecMarker = (val: number, label: string, color: string, dash: number[]) => {
      if (!Number.isFinite(val)) return;
      const px = toPxX(val);
      if (px < pad.left - 2 || px > pad.left + plotW + 2) return;

      ctx.save();
      ctx.beginPath();
      ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.moveTo(px, pad.top - 8);
      ctx.lineTo(px, pad.top + plotH);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = color;
      ctx.font = '600 11px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${label} (${val})`, px, pad.top - 10);
      ctx.restore();
    };

    drawSpecMarker(lsl, 'LSL', '#fb7185', [6, 3]);
    drawSpecMarker(nominal, 'Nominal', '#7a85ff', [5, 5]);
    drawSpecMarker(usl, 'USL', '#fb7185', [6, 3]);

    // X-axis
    ctx.strokeStyle = '#454655';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top + plotH);
    ctx.lineTo(pad.left + plotW, pad.top + plotH);
    ctx.stroke();

    ctx.fillStyle = '#9A9DA3';
    ctx.font = '500 11px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const xTicks = 6;
    for (let i = 0; i <= xTicks; i++) {
      const xv = xMin + ((xMax - xMin) / xTicks) * i;
      ctx.fillText(xv.toFixed(2), toPxX(xv), pad.top + plotH + 8);
    }

    ctx.fillStyle = '#c6c5d8';
    ctx.font = '600 11px JetBrains Mono, monospace';
    ctx.fillText('NOMINAL ( REAL ) [Nm]', pad.left + plotW / 2, h - 16);

    ctx.save();
    ctx.translate(15, pad.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.font = '600 11px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Frecuencia', 0, 0);
    ctx.restore();

    geometryRef.current = { bars, total: n };
    ctx.restore();
  }, [filteredRows, metrics, spec, binsMode]);

  useEffect(() => {
    drawHistogram();
    const handleResize = () => drawHistogram();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawHistogram]);

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const geom = geometryRef.current;
    const canvas = canvasRef.current;
    if (!geom || !canvas) {
      setTooltip(null);
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hit = geom.bars.find((b) => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
    if (!hit) {
      setTooltip(null);
      return;
    }
    const pct = geom.total > 0 ? ((hit.bin.count / geom.total) * 100).toFixed(1) : '0.0';
    const measures = [...hit.bin.values].sort((a, b) => a - b);
    setTooltip({
      left: Math.min(mx + 12, rect.width - 220),
      top: Math.max(my - 12, 8),
      x0: hit.bin.x0,
      x1: hit.bin.x1,
      count: hit.bin.count,
      pct,
      measures,
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const parsed = parseTorqueCsv(String(ev.target?.result || ''));
      if (parsed.length === 0) {
        setBanner({
          type: 'error',
          message: 'No se encontraron filas válidas en el CSV. Verifica el orden de columnas y el valor numérico en NOMINAL ( REAL ).',
        });
        return;
      }
      setFilterModelo('ALL');
      setFilterMes('ALL');
      setFilterLinea('ALL');
      onUpdateRows(parsed, `CSV "${file.name}" (${parsed.length} filas)`);
      setBanner({ type: 'success', message: `Archivo "${file.name}" cargado con ${parsed.length} registros.` });
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  // Diagnostics computation
  const bias = metrics.stats.mean - spec.nominal;
  const halfTol = Math.max((spec.usl - spec.lsl) / 2, 0.001);
  const biasRatio = Math.abs(bias) / halfTol;
  const isMiscalibrated = biasRatio > 0.28;

  const driftPct =
    metrics.stats.sigmaWithin > 0
      ? ((metrics.stats.sigmaOverall - metrics.stats.sigmaWithin) / metrics.stats.sigmaWithin) * 100
      : 0;
  const isHighVar = metrics.cpk < 1.0 || metrics.ppk < 1.0 || metrics.oosCount > 0;
  const isModerateVar = !isHighVar && (metrics.cpk < 1.33 || metrics.ppk < 1.33 || driftPct > 20);

  return (
    <section id="torque" className="px-6 md:px-8 border-t border-[#232426] py-20 lg:py-24">
      <div className="max-w-[1516px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-[#0d0e0f] border border-[#232426] text-[#bec2ff] shrink-0 mt-0.5">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-[28px] sm:text-[36px] leading-[1.15] tracking-[-0.04em] font-medium text-[#e5e2e3]">
                Índice De Capacidad De Torque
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
              <Upload className="w-4 h-4 text-[#bec2ff]" />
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
                : 'bg-[#fb7185]/10 border-[#fb7185]/30 text-[#ffb4ab]'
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

        {/* Specification Parameters */}
        <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-white/[0.05]">
            <h3 className="font-display text-base sm:text-lg font-medium text-[#e5e2e3]">
              Parámetros de Especificación
            </h3>
            <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  setFilterModelo('ALL');
                  setFilterMes('ALL');
                  setFilterLinea('ALL');
                }}
                className="text-xs font-mono text-[#bec2ff] hover:text-white underline cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="torquePointSelect" className="block text-[11px] font-mono uppercase text-[#9A9DA3] mb-1.5">
                Punto de Torque
              </label>
              <select
                id="torquePointSelect"
                value={selectedPoint}
                onChange={(e) => {
                  onSelectPoint(e.target.value);
                  setFilterModelo('ALL');
                  setFilterMes('ALL');
                  setFilterLinea('ALL');
                }}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-sm text-[#e5e2e3] outline-none focus:border-[#bec2ff]"
              >
                {points.map((pt) => (
                  <option key={pt} value={pt}>
                    {pt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="torqueFilterModelo" className="block text-[11px] font-mono uppercase text-[#9A9DA3] mb-1.5">
                Modelo
              </label>
              <select
                id="torqueFilterModelo"
                value={filterModelo}
                onChange={(e) => setFilterModelo(e.target.value)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-sm text-[#e5e2e3] outline-none focus:border-[#bec2ff]"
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
              <label htmlFor="torqueFilterMes" className="block text-[11px] font-mono uppercase text-[#9A9DA3] mb-1.5">
                Mes
              </label>
              <select
                id="torqueFilterMes"
                value={filterMes}
                onChange={(e) => setFilterMes(e.target.value)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-sm text-[#e5e2e3] outline-none focus:border-[#bec2ff]"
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
              <label htmlFor="torqueFilterLinea" className="block text-[11px] font-mono uppercase text-[#9A9DA3] mb-1.5">
                Línea
              </label>
              <select
                id="torqueFilterLinea"
                value={filterLinea}
                onChange={(e) => setFilterLinea(e.target.value)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-sm text-[#e5e2e3] outline-none focus:border-[#bec2ff]"
              >
                <option value="ALL">Todas las Líneas</option>
                {lineas.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <span className="text-[11px] font-mono uppercase text-[#9A9DA3]">Media (X̄)</span>
            <div className="mt-2 text-2xl font-bold text-[#e5e2e3] font-mono tabular-nums">
              {metrics.n > 0 ? metrics.stats.mean.toFixed(2) : '0.00'}
            </div>
            <p className="text-[11px] font-mono text-[#9A9DA3] mt-1 tabular-nums">Nom: {spec.nominal.toFixed(2)} Nm</p>
          </div>
          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <span className="text-[11px] font-mono uppercase text-[#50d8e9]">Cpk</span>
            <div className="mt-2 text-2xl font-bold text-[#50d8e9] font-mono tabular-nums">
              {metrics.cpk.toFixed(2)}
            </div>
            <p className="text-[11px] text-[#9A9DA3] mt-1">Corto plazo</p>
          </div>
          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <span className="text-[11px] font-mono uppercase text-[#bec2ff]">Ppk</span>
            <div className="mt-2 text-2xl font-bold text-[#bec2ff] font-mono tabular-nums">
              {metrics.ppk.toFixed(2)}
            </div>
            <p className="text-[11px] text-[#9A9DA3] mt-1">Largo plazo</p>
          </div>
          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <span className="text-[11px] font-mono uppercase text-[#9A9DA3]">% Fuera Spec</span>
            <div
              className={`mt-2 text-2xl font-bold font-mono tabular-nums ${
                metrics.oosCount > 0 ? 'text-[#fb7185]' : 'text-[#50d8e9]'
              }`}
            >
              {metrics.oosPct.toFixed(2)}%
            </div>
            <p className="text-[11px] font-mono text-[#9A9DA3] mt-1 tabular-nums">
              {metrics.oosCount}/{metrics.n} ({metrics.ppm.toLocaleString('es-ES')} PPM)
            </p>
          </div>
        </div>

        {/* Histogram + Diagnostics */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8 bg-[#050505] rounded-xl border border-[#232426] p-5 sm:p-6 flex flex-col relative overflow-hidden">
            {/* Corner brackets */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-white/[0.05]">
              <div>
                <h3 className="font-display text-base sm:text-lg font-medium text-[#e5e2e3]">
                  Histograma de Capacidad — {selectedPoint || 'Sin Punto'}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="torqueBins" className="text-xs font-mono text-[#9A9DA3]">
                  Intervalos:
                </label>
                <select
                  id="torqueBins"
                  value={binsMode}
                  onChange={(e) => setBinsMode(e.target.value)}
                  className="rounded border border-[#232426] bg-[#0a0a0b] px-2.5 py-1.5 text-xs font-mono text-[#e5e2e3] outline-none"
                >
                  <option value="auto">Automático</option>
                  <option value="6">6 barras</option>
                  <option value="8">8 barras</option>
                  <option value="10">10 barras</option>
                  <option value="12">12 barras</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 text-xs font-mono text-[#c6c5d8]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#c6c5d8]/20 border border-[#c6c5d8]/50 inline-block" />
                Frecuencia (Nm)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#fb7185]">
                <span className="w-4 h-0.5 bg-[#fb7185] inline-block" />
                LSL / USL
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#7a85ff]">
                <span className="w-4 border-t-2 border-dashed border-[#7a85ff] inline-block" />
                Nominal
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#50d8e9]">
                <span className="w-4 h-0.5 bg-[#50d8e9] inline-block" />
                Corto plazo / Cpk (Continua)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#bec2ff]">
                <span className="w-4 border-t-2 border-dotted border-[#bec2ff] inline-block" />
                Largo plazo / Ppk (Punteada)
              </span>
            </div>

            <div className="relative flex-1 min-h-[380px] sm:min-h-[430px] w-full">
              <canvas
                ref={canvasRef}
                onMouseMove={handleCanvasMouseMove}
                onMouseLeave={() => setTooltip(null)}
                className="w-full h-full block"
              />
              {tooltip && (
                <div
                  className="pointer-events-none absolute z-20 rounded-lg bg-[#0d0e0f]/95 text-[#e5e2e3] text-xs px-3 py-2.5 shadow-xl border border-[#232426] font-mono max-w-xs"
                  style={{ left: tooltip.left, top: tooltip.top }}
                >
                  <div className="font-bold text-[#bec2ff] mb-1">
                    Intervalo: {tooltip.x0.toFixed(2)} – {tooltip.x1.toFixed(2)} Nm
                  </div>
                  <div>
                    Frecuencia: <strong>{tooltip.count}</strong> lecturas ({tooltip.pct}%)
                  </div>
                  <div className="text-[11px] text-[#9A9DA3] mt-1 border-t border-white/[0.06] pt-1">
                    Medida:{' '}
                    <strong className="text-[#e5e2e3]">
                      {tooltip.measures.length === 0
                        ? '—'
                        : tooltip.measures.length <= 10
                          ? `${tooltip.measures.map((v) => v.toFixed(2)).join(', ')} Nm`
                          : `${tooltip.measures.slice(0, 10).map((v) => v.toFixed(2)).join(', ')} (+${tooltip.measures.length - 10} más) Nm`}
                    </strong>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="xl:col-span-4 bg-[#0a0a0b] rounded-xl border border-[#232426] p-5 sm:p-6 flex flex-col justify-start space-y-5">
            <div>
              <h3 className="text-xs font-mono uppercase tracking-[0.15em] text-[#e5e2e3]">
                Diagnóstico Automático de Ingeniería
              </h3>
              <p className="text-xs text-[#9A9DA3] mt-1">
                Evaluación de calibración y dispersión del proceso de torque
              </p>
            </div>

            {/* Calibración / Centrado */}
            <div
              className={`rounded-lg border p-4 space-y-2 ${
                isMiscalibrated
                  ? 'bg-[#ffb689]/10 border-[#ffb689]/35'
                  : 'bg-[#50d8e9]/10 border-[#50d8e9]/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#e5e2e3]">
                  Calibración / Centrado
                </span>
                <span
                  className={`text-[11px] font-mono font-bold ${
                    isMiscalibrated ? 'text-[#ffb689]' : 'text-[#50d8e9]'
                  }`}
                >
                  {isMiscalibrated ? 'Posible Descalibración' : 'Centrado en Nominal'}
                </span>
              </div>
              <p className="text-xs text-[#c6c5d8] leading-relaxed">
                {isMiscalibrated
                  ? `La media real (${metrics.stats.mean.toFixed(2)} Nm) se desplaza ${Math.abs(bias).toFixed(2)} Nm ${
                      bias > 0 ? 'por encima (+)' : 'por debajo (−)'
                    } del Nominal (${spec.nominal.toFixed(2)} Nm). Conviene revisar calibración de herramienta o ajuste de torque.`
                  : `La media real (${metrics.stats.mean.toFixed(2)} Nm) está próxima al Nominal (${spec.nominal.toFixed(
                      2
                    )} Nm), con desviación de ${bias >= 0 ? '+' : ''}${bias.toFixed(2)} Nm.`}
              </p>
            </div>

            {/* Dispersión / Desgaste / Variación */}
            <div
              className={`rounded-lg border p-4 space-y-2 ${
                isHighVar
                  ? 'bg-[#fb7185]/10 border-[#fb7185]/35'
                  : isModerateVar
                    ? 'bg-[#ffb689]/10 border-[#ffb689]/35'
                    : 'bg-[#50d8e9]/10 border-[#50d8e9]/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#e5e2e3]">
                  Dispersión / Variación
                </span>
                <span
                  className={`text-[11px] font-mono font-bold ${
                    isHighVar ? 'text-[#fb7185]' : isModerateVar ? 'text-[#ffb689]' : 'text-[#50d8e9]'
                  }`}
                >
                  {isHighVar
                    ? 'Alta Variación / No Capaz'
                    : isModerateVar
                      ? 'Dispersión Moderada / Vigilar'
                      : 'Dispersión Controlada'}
                </span>
              </div>
              <p className="text-xs text-[#c6c5d8] leading-relaxed">
                {isHighVar
                  ? `Con Cpk ${metrics.cpk.toFixed(2)} y Ppk ${metrics.ppk.toFixed(
                      2
                    )} (< 1.00 o con lecturas fuera de especificación), el proceso presenta dispersión excesiva frente a [LSL, USL].${
                      driftPct > 20
                        ? ` Se observa deriva en el tiempo (σ_overall supera en ${driftPct.toFixed(0)}% a σ_within).`
                        : ' Evaluar desgaste mecánico, estado de herramienta o variación de operario.'
                    }`
                  : isModerateVar
                    ? `Cpk (${metrics.cpk.toFixed(2)}) y Ppk (${metrics.ppk.toFixed(
                        2
                      )}) son marginales (< 1.33) o muestran deriva temporal (${driftPct.toFixed(
                        0
                      )}%). Conviene vigilar desgaste y consistencia operativa.`
                    : `Proceso capaz y estable (Cpk ${metrics.cpk.toFixed(2)} y Ppk ${metrics.ppk.toFixed(
                        2
                      )} ≥ 1.33), con distribución contenida dentro de las tolerancias.`}
              </p>
            </div>
          </div>
        </div>

        {/* Measurements Table */}
        <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#232426] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h3 className="font-display text-base font-medium text-[#e5e2e3]">
              Mediciones Filtradas
            </h3>
            <span className="text-xs font-mono text-[#9A9DA3] tabular-nums">
              {metrics.stats.sortedItems.length} registros
            </span>
          </div>
          <div className="overflow-x-auto max-h-72">
            <table className="min-w-full divide-y divide-white/[0.06] text-left text-xs sm:text-sm">
              <thead className="bg-[#070708] text-[#9A9DA3] font-mono uppercase text-[11px] tracking-wider sticky top-0">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">#</th>
                  <th className="px-4 py-3 whitespace-nowrap">Punto de Torque</th>
                  <th className="px-4 py-3 whitespace-nowrap">Línea</th>
                  <th className="px-4 py-3 whitespace-nowrap">Mes</th>
                  <th className="px-4 py-3 whitespace-nowrap">Fecha</th>
                  <th className="px-4 py-3 whitespace-nowrap">Modelo</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">Real (Nm)</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">Desv. vs Nominal</th>
                  <th className="px-4 py-3 whitespace-nowrap text-center">Estado Spec</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {metrics.stats.sortedItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-6 text-center text-[#9A9DA3]">
                      Sin mediciones para los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  metrics.stats.sortedItems.map((it, idx) => {
                    const dev = it.real - spec.nominal;
                    const out = it.real < spec.lsl || it.real > spec.usl;
                    return (
                      <tr key={`${it.punto}-${it.fecha}-${idx}`} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-2.5 font-mono text-xs text-[#9A9DA3] tabular-nums">{idx + 1}</td>
                        <td className="px-4 py-2.5 font-medium text-[#e5e2e3] whitespace-nowrap">{it.punto}</td>
                        <td className="px-4 py-2.5 text-[#c6c5d8] whitespace-nowrap">{it.linea}</td>
                        <td className="px-4 py-2.5 text-[#9A9DA3] whitespace-nowrap">{it.mes}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-[#9A9DA3] whitespace-nowrap tabular-nums">
                          {it.fecha || '-'}
                        </td>
                        <td className="px-4 py-2.5 text-[#e5e2e3] whitespace-nowrap">{it.modelo}</td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-[#e5e2e3] whitespace-nowrap tabular-nums">
                          {it.real.toFixed(2)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-[#c6c5d8] whitespace-nowrap tabular-nums">
                          {dev >= 0 ? '+' : ''}
                          {dev.toFixed(2)}
                        </td>
                        <td className="px-4 py-2.5 text-center whitespace-nowrap font-mono text-[11px]">
                          {out ? (
                            <span className="text-[#fb7185] font-bold">Fuera de Spec</span>
                          ) : (
                            <span className="text-[#50d8e9] font-bold">En Spec</span>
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
