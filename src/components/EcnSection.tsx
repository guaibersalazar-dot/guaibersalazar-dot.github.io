import { useEffect, useMemo, useRef, useState } from 'react';
import Chart, { type Plugin } from 'chart.js/auto';
import { ChevronDown, Search, ShieldCheck } from 'lucide-react';
import {
  COMPLETION_INSTRUMENTS,
  evaluateEcn,
  type EcnRawRecord,
} from '../data/kpisData';

interface EcnSectionProps {
  rawEcns: EcnRawRecord[];
  sourceLabel: string;
  goalPct: number;
  onGoalPctChange: (val: number) => void;
  resetVersion: number;
}

export function EcnSection({
  rawEcns,
  goalPct,
  onGoalPctChange,
  resetVersion,
}: EcnSectionProps) {
  const [filterPeriodo, setFilterPeriodo] = useState('ALL');
  const [filterLinea, setFilterLinea] = useState('ALL');
  const [filterModelo, setFilterModelo] = useState('ALL');
  const [filterCumplimiento, setFilterCumplimiento] = useState<
    'ALL' | 'A tiempo' | 'Parcial' | 'Retraso'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTableOpen, setIsTableOpen] = useState(false);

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
        parcialPct: 0,
        parcialCount: 0,
        sinExitoPct: 0,
        sinExitoCount: 0,
      };
    }
    const exitoCount = filteredEcns.filter((r) => r.exitoTotal).length;
    const oportunaCount = filteredEcns.filter((r) => r.oportuna).length;
    const parcialCount = filteredEcns.filter((r) => r.resultado === 'Parcial').length;
    const sinExitoCount = filteredEcns.filter((r) => r.resultado === 'Retraso').length;
    return {
      exitoPct: (exitoCount / total) * 100,
      exitoCount,
      total,
      oportunaPct: (oportunaCount / total) * 100,
      parcialPct: (parcialCount / total) * 100,
      parcialCount,
      sinExitoPct: (sinExitoCount / total) * 100,
      sinExitoCount,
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
    const triples = labels.map((k) => {
      const b = map.get(k)!;
      if (b.total <= 0) return [0, 0, 0] as const;
      const pA = Math.round((b.aTiempo / b.total) * 100);
      if (b.parcial === 0 && b.retraso === 0) return [100, 0, 0] as const;
      if (b.retraso === 0) return [pA, Math.max(0, 100 - pA), 0] as const;
      if (b.parcial === 0) return [pA, 0, Math.max(0, 100 - pA)] as const;
      const pP = Math.round((b.parcial / b.total) * 100);
      return [pA, pP, Math.max(0, 100 - pA - pP)] as const;
    });

    const aTiempoPct = triples.map((t) => t[0]);
    const parcialPct = triples.map((t) => t[1]);
    const retrasoPct = triples.map((t) => t[2]);

    const segmentNames = ['Éxito Completo', 'Éxito Parcial', 'Sin Éxito'];

    const roundRectPath = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) => {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    };

    const cumplimientoPlugin: Plugin = {
      id: 'cumplimientoPlugin',
      afterDatasetsDraw(chart) {
        const { ctx, chartArea, scales, data } = chart;
        if (!chartArea || !scales.y) return;

        const yGoal = scales.y.getPixelForValue(goalPct);

        // 1. Inside-segment percentage + label text
        const meta0 = chart.getDatasetMeta(0);
        const slotWidth = labels.length > 0 ? chartArea.width / labels.length : chartArea.width;

        data.datasets.forEach((ds, dsIdx) => {
          const meta = chart.getDatasetMeta(dsIdx);
          meta.data.forEach((el, idx) => {
            const val = Number(ds.data[idx] ?? 0);
            if (!(val > 0)) return;
            const props = el.getProps(['x', 'y', 'base', 'width'], true);
            const segHeight = Math.abs(props.base - props.y);
            const centerX = props.x;
            const centerY = (props.y + props.base) / 2;

            if (segHeight < 18 || props.width < 34) return;

            ctx.save();
            ctx.fillStyle = '#091014';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            if (segHeight >= 46 && props.width >= 82) {
              const pctFontSize = props.width >= 120 ? 22 : 17;
              ctx.font = `700 ${pctFontSize}px Manrope, DM Sans, sans-serif`;
              ctx.fillText(`${val}%`, centerX, centerY - 9);

              ctx.font = '600 11px DM Sans, sans-serif';
              ctx.fillStyle = 'rgba(9, 16, 20, 0.88)';
              ctx.fillText(segmentNames[dsIdx] ?? '', centerX, centerY + 12);
            } else {
              ctx.font = '700 12px Manrope, DM Sans, sans-serif';
              ctx.fillText(`${val}%`, centerX, centerY);
            }
            ctx.restore();
          });
        });

        // 2. Dashed Meta line across chart + left Y-axis tick (when non-multiple of 10) + right pill
        ctx.save();
        if (goalPct % 10 !== 0) {
          ctx.fillStyle = '#e5e2e3';
          ctx.font = '600 11px JetBrains Mono, monospace';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${goalPct}%`, chartArea.left - 8, yGoal);
        }

        ctx.beginPath();
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 1.75;
        ctx.strokeStyle = 'rgba(229, 226, 227, 0.9)';
        ctx.moveTo(chartArea.left, yGoal);
        ctx.lineTo(chartArea.right + 16, yGoal);
        ctx.stroke();
        ctx.setLineDash([]);

        // Meta pill badge on right edge
        const metaText = `Meta: ${goalPct}%`;
        ctx.font = '600 11px JetBrains Mono, monospace';
        const pillW = ctx.measureText(metaText).width + 18;
        const pillH = 24;
        const pillX = chartArea.right + 14;
        const pillY = yGoal - pillH / 2;

        roundRectPath(ctx, pillX, pillY, pillW, pillH, 6);
        ctx.fillStyle = '#1b1d22';
        ctx.fill();
        ctx.strokeStyle = '#383c47';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#e5e2e3';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(metaText, pillX + pillW / 2, yGoal);
        ctx.restore();

        // 3. Brecha bracket + callout card beside each bar
        meta0.data.forEach((barEl, idx) => {
          const successVal = Number(aTiempoPct[idx] ?? 0);
          const diff = successVal - goalPct;
          const barProps = barEl.getProps(['x', 'y', 'width'], true);
          const barRight = barProps.x + barProps.width / 2;
          const ySuccess = scales.y.getPixelForValue(successVal);

          // Check available horizontal space to avoid colliding with next bar or Meta pill
          const nextBar = meta0.data[idx + 1];
          const nextBarLeft = nextBar
            ? nextBar.getProps(['x', 'width'], true).x - nextBar.getProps(['x', 'width'], true).width / 2
            : chartArea.right + 10;
          const availableSpace = nextBarLeft - barRight;

          if (availableSpace < 64) return;

          ctx.save();
          if (diff < 0) {
            const bracketX = barRight + 8;
            const topY = Math.min(yGoal, ySuccess) + 2;
            const botY = Math.max(yGoal, ySuccess) - 2;
            const span = Math.abs(botY - topY);

            if (span >= 12) {
              // Draw vertical bracket [
              ctx.strokeStyle = '#c6c5d8';
              ctx.lineWidth = 1.25;
              ctx.beginPath();
              ctx.moveTo(bracketX - 4, topY);
              ctx.lineTo(bracketX + 2, topY);
              ctx.lineTo(bracketX + 2, botY);
              ctx.lineTo(bracketX - 4, botY);
              ctx.stroke();
            }

            const midY = (topY + botY) / 2;
            const boxX = bracketX + 10;
            const compact = availableSpace < 135 || slotWidth < 180;
            const titleText = 'Brecha:';
            const valueText = `↓ ${diff}% vs Meta`;

            ctx.font = compact
              ? '600 10px JetBrains Mono, monospace'
              : '600 11px JetBrains Mono, monospace';
            const valWidth = ctx.measureText(valueText).width;
            ctx.font = compact
              ? '500 10px DM Sans, sans-serif'
              : '500 11px DM Sans, sans-serif';
            const titleWidth = ctx.measureText(titleText).width;

            const boxW = Math.min(Math.max(valWidth, titleWidth) + 20, availableSpace - 18);
            const boxH = compact ? 38 : 44;
            const boxY = Math.max(chartArea.top + 4, Math.min(midY - boxH / 2, chartArea.bottom - boxH - 4));

            // Small horizontal connector tick from bracket to callout
            if (span >= 12) {
              ctx.strokeStyle = '#6c707d';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(bracketX + 2, boxY + boxH / 2);
              ctx.lineTo(boxX, boxY + boxH / 2);
              ctx.stroke();
            }

            roundRectPath(ctx, boxX, boxY, boxW, boxH, 6);
            ctx.fillStyle = 'rgba(22, 24, 30, 0.94)';
            ctx.fill();
            ctx.strokeStyle = '#323642';
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#9A9DA3';
            ctx.font = compact
              ? '500 10px DM Sans, sans-serif'
              : '500 11px DM Sans, sans-serif';
            ctx.fillText(titleText, boxX + 10, boxY + (compact ? 12 : 14));

            ctx.fillStyle = '#fb7185';
            ctx.font = compact
              ? '600 10px JetBrains Mono, monospace'
              : '600 11px JetBrains Mono, monospace';
            ctx.fillText(valueText, boxX + 10, boxY + (compact ? 26 : 30));
          } else {
            const boxX = barRight + 10;
            const boxW = Math.min(108, availableSpace - 14);
            const boxH = 38;
            const boxY = Math.max(chartArea.top + 4, ySuccess - boxH / 2);

            roundRectPath(ctx, boxX, boxY, boxW, boxH, 6);
            ctx.fillStyle = 'rgba(22, 24, 30, 0.94)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#9A9DA3';
            ctx.font = '500 10px DM Sans, sans-serif';
            ctx.fillText('Meta:', boxX + 10, boxY + 12);

            ctx.fillStyle = '#34d399';
            ctx.font = '600 11px JetBrains Mono, monospace';
            ctx.fillText(`✓ +${diff}%`, boxX + 10, boxY + 26);
          }
          ctx.restore();
        });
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
            backgroundColor: '#33bdd2',
            borderColor: '#0c0d10',
            borderWidth: 1.5,
            borderRadius: (ctx) =>
              parcialPct[ctx.dataIndex] === 0 && retrasoPct[ctx.dataIndex] === 0
                ? { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 }
                : 0,
            stack: 'periodoStack',
            barPercentage: 0.44,
            categoryPercentage: 0.72,
            maxBarThickness: 190,
          },
          {
            label: 'Éxito Parcial (%)',
            data: parcialPct,
            backgroundColor: '#f4b412',
            borderColor: '#0c0d10',
            borderWidth: 1.5,
            borderRadius: (ctx) =>
              retrasoPct[ctx.dataIndex] === 0
                ? { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 }
                : 0,
            stack: 'periodoStack',
            barPercentage: 0.44,
            categoryPercentage: 0.72,
            maxBarThickness: 190,
          },
          {
            label: 'Sin Éxito (%)',
            data: retrasoPct,
            backgroundColor: '#fb4b6a',
            borderColor: '#0c0d10',
            borderWidth: 1.5,
            borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
            stack: 'periodoStack',
            barPercentage: 0.44,
            categoryPercentage: 0.72,
            maxBarThickness: 190,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: {
            top: 14,
            right: 132,
          },
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: '#0d0e0f',
            borderColor: '#232426',
            borderWidth: 1,
            callbacks: {
              afterBody: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const b = map.get(labels[idx]);
                const succ = aTiempoPct[idx] ?? 0;
                const gap = succ - goalPct;
                return b
                  ? [
                      `Éxito Completo: ${b.aTiempo} · Éxito Parcial: ${b.parcial} · Sin Éxito: ${b.retraso} (de ${b.total})`,
                      `Brecha vs Meta (${goalPct}%): ${gap >= 0 ? `+${gap}%` : `${gap}%`}`,
                    ]
                  : [];
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: {
              color: '#c6c5d8',
              font: { family: 'JetBrains Mono, monospace', size: 12 },
              padding: 8,
            },
          },
          y: {
            stacked: true,
            min: 0,
            max: 100,
            grid: { color: 'rgba(255, 255, 255, 0.06)' },
            ticks: {
              stepSize: 10,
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
      plugins: [cumplimientoPlugin],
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
                return `${item.pct.toFixed(1)}% (${item.count} de ${item.total} Lotes)`;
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

  // Chart 3: Periodo Vs Días de Retraso
  useEffect(() => {
    const canvas = leadTimeCanvasRef.current;
    if (!canvas) return;
    leadTimeChartRef.current?.destroy();

    const periodLabels = Array.from(new Set(filteredEcns.map((r) => r.periodo)));

    const successPoints = filteredEcns
      .filter((r) => r.exitoTotal)
      .map((r) => ({ x: r.periodo, y: r.diasRetraso, ecn: r.ecn, linea: r.linea, modelo: r.modelo }));

    const partialPoints = filteredEcns
      .filter((r) => !r.exitoTotal && r.resultado === 'Parcial')
      .map((r) => ({ x: r.periodo, y: r.diasRetraso, ecn: r.ecn, linea: r.linea, modelo: r.modelo }));

    const delayPoints = filteredEcns
      .filter((r) => !r.exitoTotal && r.resultado !== 'Parcial')
      .map((r) => ({ x: r.periodo, y: r.diasRetraso, ecn: r.ecn, linea: r.linea, modelo: r.modelo }));

    const trendPoints: { x: string; y: number }[] = [];
    if (periodLabels.length >= 2 && filteredEcns.length >= 2) {
      const regPoints = filteredEcns.map((r) => ({
        x: periodLabels.indexOf(r.periodo),
        y: r.diasRetraso,
      }));
      const n = regPoints.length;
      const meanX = regPoints.reduce((acc, p) => acc + p.x, 0) / n;
      const meanY = regPoints.reduce((acc, p) => acc + p.y, 0) / n;
      const denom = regPoints.reduce((acc, p) => acc + Math.pow(p.x - meanX, 2), 0);
      const slope =
        denom !== 0
          ? regPoints.reduce((acc, p) => acc + (p.x - meanX) * (p.y - meanY), 0) / denom
          : 0;
      const intercept = meanY - slope * meanX;
      for (let i = 0; i < periodLabels.length; i++) {
        trendPoints.push({
          x: periodLabels[i],
          y: Number(Math.max(0, slope * i + intercept).toFixed(2)),
        });
      }
    }

    leadTimeChartRef.current = new Chart(canvas, {
      type: 'scatter',
      data: {
        labels: periodLabels,
        datasets: [
          {
            label: 'Éxito Total',
            data: successPoints as unknown as { x: number; y: number }[],
            backgroundColor: 'rgba(80, 216, 233, 0.85)',
            borderColor: '#50d8e9',
            pointRadius: 7,
            pointHoverRadius: 9,
          },
          {
            label: 'Éxito Parcial',
            data: partialPoints as unknown as { x: number; y: number }[],
            backgroundColor: 'rgba(244, 180, 18, 0.85)',
            borderColor: '#f4b412',
            pointRadius: 7,
            pointHoverRadius: 9,
          },
          {
            label: 'Retraso',
            data: delayPoints as unknown as { x: number; y: number }[],
            backgroundColor: 'rgba(251, 113, 133, 0.85)',
            borderColor: '#fb7185',
            pointRadius: 7,
            pointHoverRadius: 9,
          },
          ...(trendPoints.length >= 2
            ? [
                {
                  label: 'Tendencia',
                  data: trendPoints as unknown as { x: number; y: number }[],
                  showLine: true,
                  borderColor: '#bec2ff',
                  backgroundColor: '#bec2ff',
                  borderWidth: 2,
                  borderDash: [6, 4],
                  pointRadius: 0,
                  pointHoverRadius: 4,
                  fill: false,
                  tension: 0,
                },
              ]
            : []),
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
                if (context.dataset.label === 'Tendencia') {
                  const pt = context.raw as { x: string; y: number };
                  return `Tendencia (${pt.x}): ${pt.y.toFixed(2)} d`;
                }
                const d = context.raw as { ecn: string; linea: string; modelo: string; x: string; y: number };
                return `${d.ecn} (${d.linea} · ${d.modelo}): Período ${d.x} · Días de retraso ${d.y} d`;
              },
            },
          },
        },
        scales: {
          x: {
            type: 'category',
            offset: true,
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#9A9DA3', font: { family: 'JetBrains Mono, monospace', size: 11 } },
            title: {
              display: true,
              text: 'Período',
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
    });

    return () => {
      leadTimeChartRef.current?.destroy();
      leadTimeChartRef.current = null;
    };
  }, [filteredEcns]);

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
                Ejecución Oportuna De Ensamblaje
              </h2>
            </div>
          </div>
        </div>

        {/* Control de Metas y Filtros */}
        <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-[#e5e2e3]">
                CONTROL DE METAS Y FILTROS DE DATOS OPERATIVOS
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
                CONDICIÓN
              </label>
              <select
                id="ecnFilterCond"
                value={filterCumplimiento}
                onChange={(e) => setFilterCumplimiento(e.target.value as typeof filterCumplimiento)}
                className="w-full rounded border border-[#232426] bg-[#070708] px-3 py-2 text-xs text-[#e5e2e3] outline-none focus:border-[#50d8e9]"
              >
                <option value="ALL">Todos</option>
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
            <p className="text-xs text-[#9A9DA3] mt-1.5">Lotes implementados sin retrasos</p>
          </div>

          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#9A9DA3]">ÉXITO PARCIAL</span>
              <span className="text-[#fbbf24]">Parcial</span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-3xl font-bold text-[#e5e2e3]">{kpis.parcialPct.toFixed(1)}%</span>
              <span className="text-xs text-[#9A9DA3]">
                ({kpis.parcialCount}/{kpis.total})
              </span>
            </div>
            <p className="text-xs text-[#9A9DA3] mt-1.5">Cumplimiento parcial (&gt;50% de instrumentos)</p>
          </div>

          <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] p-5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#9A9DA3]">SIN ÉXITO</span>
              <span className="text-[#fb7185]">Sin Éxito</span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-3xl font-bold text-[#e5e2e3]">{kpis.sinExitoPct.toFixed(1)}%</span>
              <span className="text-xs text-[#9A9DA3]">
                ({kpis.sinExitoCount}/{kpis.total})
              </span>
            </div>
            <p className="text-xs text-[#9A9DA3] mt-1.5">Cumplimiento insuficiente (&lt;50% de instrumentos)</p>
          </div>
        </div>

        {/* Gráfica 1 */}
        <div className="bg-[#0b0c0f] rounded-xl border border-[#232426] p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-4 border-b border-white/[0.06]">
            <div>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#e5e2e3]">
                Cumplimiento de Éxito por Periodo
              </h3>
              <p className="text-xs sm:text-sm text-[#9A9DA3] mt-0.5">
                Distribución de Lotes por periodo y brecha respecto a la meta del {goalPct}%
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-[#c6c5d8]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#33bdd2] inline-block" />
                Éxito Completo (%)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#c6c5d8]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#f4b412] inline-block" />
                Éxito Parcial (%)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#c6c5d8]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#fb4b6a] inline-block" />
                Sin Éxito (%)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#e5e2e3]">
                <span className="w-4 border-t-2 border-dashed border-[#e5e2e3] inline-block" />
                Meta: {goalPct}%
              </span>
            </div>
          </div>
          <div className="relative h-[380px] sm:h-[420px] w-full mt-4">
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
                  Periodo Vs Días de Retraso
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
                <span className="text-[#50d8e9]">● Éxito Total</span>
                <span className="text-[#f4b412]">● Éxito Parcial</span>
                <span className="text-[#fb7185]">● Retraso</span>
                <span className="text-[#bec2ff]">--- Tendencia</span>
              </div>
            </div>
            <div className="relative h-[360px] w-full mt-4">
              <canvas ref={leadTimeCanvasRef} />
            </div>
          </div>
        </div>

        {/* Matriz de Validación Individual de Instrumentos por ECN */}
        <div className="bg-[#0a0a0b] rounded-xl border border-[#232426] overflow-hidden">
          <button
            type="button"
            onClick={() => setIsTableOpen((prev) => !prev)}
            aria-expanded={isTableOpen}
            className={`w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] transition-colors cursor-pointer ${
              isTableOpen ? 'border-b border-[#232426]' : ''
            }`}
          >
            <h3 className="font-display text-base font-medium text-[#e5e2e3]">
              Validación individual de instrumentos por lote
            </h3>
            <span className="p-1.5 rounded-md border border-[#232426] bg-[#070708] text-[#9A9DA3]">
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  isTableOpen ? 'rotate-180 text-[#50d8e9]' : ''
                }`}
              />
            </span>
          </button>

          {isTableOpen && (
            <>
              <div className="px-5 py-3 border-b border-[#232426] bg-[#070708]/50 flex justify-end">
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
            </>
          )}
        </div>
      </div>
    </section>
  );
}
