export interface Bd1Record {
  linea: string;
  mes: string;
  fecha: string;
  modelo: string;
  tiempoStandard: number;
  tiempoReal: number;
  varianzaSeg: number;
  varianzaPct: number;
}

export interface EcnInstruments {
  catalogo_embalaje: boolean;
  hip_pre_ensamble: boolean;
  hip_ensamble: boolean;
  sos_pre_ensamble: boolean;
  sos_ensamble: boolean;
  checklist_tornilleria: boolean;
  tabla_torque: boolean;
}

export interface EcnRawRecord {
  ecn: string;
  periodo: string;
  linea: string;
  modelo: string;
  oportuna: boolean;
  leadTimeDias: number;
  diasRetraso: number;
  produccionTotal?: number | null;
  isProductionOnly?: boolean;
  instrumentos: EcnInstruments;
}

export type EcnValidationResult = 'A tiempo' | 'Parcial' | 'Retraso';

export interface EcnEvaluatedRecord extends EcnRawRecord {
  validatedCount: number;
  limpia: boolean;
  exitoTotal: boolean;
  resultado: EcnValidationResult;
}

export interface TorqueRow {
  punto: string;
  linea: string;
  mes: string;
  fecha: string;
  modelo: string;
  lsl: number | null;
  nominal: number | null;
  usl: number | null;
  real: number;
}

export interface TorqueSortedRow extends TorqueRow {
  _origIdx: number;
  _ts: number;
}

export const SAMPLE_BD1_ROWS: (string | number)[][] = [
  ['Línea 1', 'Enero', '2026-01-08', 'Alpha-X1', 40, 47, 17.5],
  ['Línea 1', 'Enero', '2026-01-14', 'Alpha-X1', 40, 38, -5.0],
  ['Línea 1', 'Febrero', '2026-02-05', 'Beta-Z2', 55, 64, 16.36],
  ['Línea 2', 'Enero', '2026-01-11', 'Delta-M4', 30, 27, -10.0],
  ['Línea 2', 'Enero', '2026-01-19', 'Delta-M4', 30, 35, 16.67],
  ['Línea 2', 'Febrero', '2026-02-09', 'Gamma-K9', 60, 56, -6.67],
  ['Línea 3', 'Enero', '2026-01-15', 'Omega-P7', 50, 61, 22.0],
  ['Línea 3', 'Febrero', '2026-02-03', 'Omega-P7', 50, 46, -8.0],
  ['Línea 3', 'Febrero', '2026-02-18', 'Sigma-R3', 45, 51, 13.33],
  ['Línea 4', 'Marzo', '2026-03-04', 'Alpha-X1', 40, 36, -10.0],
  ['Línea 4', 'Marzo', '2026-03-12', 'Sigma-R3', 45, 49, 8.89],
  ['Línea 4', 'Marzo', '2026-03-22', 'Gamma-K9', 60, 54, -10.0],
];

export const COMPLETION_INSTRUMENTS: { key: keyof EcnInstruments; label: string }[] = [
  { key: 'catalogo_embalaje', label: 'Catálogo de embalaje' },
  { key: 'hip_pre_ensamble', label: 'HIP Pre-ensamble' },
  { key: 'hip_ensamble', label: 'HIP Ensamble' },
  { key: 'sos_pre_ensamble', label: 'SOS Pre-ensamble' },
  { key: 'sos_ensamble', label: 'SOS Ensamble' },
  { key: 'checklist_tornilleria', label: 'Check list tornillería' },
  { key: 'tabla_torque', label: 'Tabla de torque' },
];

export const SAMPLE_ECNS: EcnRawRecord[] = [
  {
    ecn: 'ECN-2026-01',
    periodo: 'Sem 01 · Ene',
    linea: 'Línea 1',
    modelo: 'Alpha-X1',
    oportuna: true,
    leadTimeDias: 3,
    diasRetraso: 0,
    produccionTotal: 120,
    instrumentos: {
      catalogo_embalaje: true,
      hip_pre_ensamble: true,
      hip_ensamble: true,
      sos_pre_ensamble: true,
      sos_ensamble: true,
      checklist_tornilleria: true,
      tabla_torque: true,
    },
  },
  {
    ecn: 'ECN-2026-02',
    periodo: 'Sem 01 · Ene',
    linea: 'Línea 2',
    modelo: 'Delta-M4',
    oportuna: true,
    leadTimeDias: 4,
    diasRetraso: 0,
    produccionTotal: 95,
    instrumentos: {
      catalogo_embalaje: true,
      hip_pre_ensamble: true,
      hip_ensamble: true,
      sos_pre_ensamble: true,
      sos_ensamble: true,
      checklist_tornilleria: true,
      tabla_torque: true,
    },
  },
  {
    ecn: 'ECN-2026-03',
    periodo: 'Sem 02 · Ene',
    linea: 'Línea 1',
    modelo: 'Beta-Z2',
    oportuna: false,
    leadTimeDias: 7,
    diasRetraso: 2,
    produccionTotal: 140,
    instrumentos: {
      catalogo_embalaje: true,
      hip_pre_ensamble: true,
      hip_ensamble: false,
      sos_pre_ensamble: true,
      sos_ensamble: false,
      checklist_tornilleria: true,
      tabla_torque: false,
    },
  },
  {
    ecn: 'ECN-2026-04',
    periodo: 'Sem 02 · Ene',
    linea: 'Línea 3',
    modelo: 'Omega-P7',
    oportuna: true,
    leadTimeDias: 6,
    diasRetraso: 1,
    produccionTotal: 85,
    instrumentos: {
      catalogo_embalaje: true,
      hip_pre_ensamble: false,
      hip_ensamble: true,
      sos_pre_ensamble: true,
      sos_ensamble: true,
      checklist_tornilleria: false,
      tabla_torque: false,
    },
  },
  {
    ecn: 'ECN-2026-05',
    periodo: 'Sem 03 · Feb',
    linea: 'Línea 2',
    modelo: 'Gamma-K9',
    oportuna: true,
    leadTimeDias: 3.5,
    diasRetraso: 0,
    produccionTotal: 110,
    instrumentos: {
      catalogo_embalaje: true,
      hip_pre_ensamble: true,
      hip_ensamble: true,
      sos_pre_ensamble: true,
      sos_ensamble: true,
      checklist_tornilleria: true,
      tabla_torque: true,
    },
  },
  {
    ecn: 'ECN-2026-06',
    periodo: 'Sem 03 · Feb',
    linea: 'Línea 3',
    modelo: 'Sigma-R3',
    oportuna: false,
    leadTimeDias: 8.5,
    diasRetraso: 4,
    produccionTotal: 130,
    instrumentos: {
      catalogo_embalaje: false,
      hip_pre_ensamble: true,
      hip_ensamble: false,
      sos_pre_ensamble: true,
      sos_ensamble: false,
      checklist_tornilleria: true,
      tabla_torque: false,
    },
  },
  {
    ecn: 'ECN-2026-07',
    periodo: 'Sem 04 · Feb',
    linea: 'Línea 4',
    modelo: 'Alpha-X1',
    oportuna: true,
    leadTimeDias: 4,
    diasRetraso: 0,
    produccionTotal: 150,
    instrumentos: {
      catalogo_embalaje: true,
      hip_pre_ensamble: true,
      hip_ensamble: true,
      sos_pre_ensamble: true,
      sos_ensamble: true,
      checklist_tornilleria: true,
      tabla_torque: true,
    },
  },
  {
    ecn: 'ECN-2026-08',
    periodo: 'Sem 04 · Feb',
    linea: 'Línea 1',
    modelo: 'Sigma-R3',
    oportuna: true,
    leadTimeDias: 6.5,
    diasRetraso: 1.5,
    produccionTotal: 105,
    instrumentos: {
      catalogo_embalaje: true,
      hip_pre_ensamble: true,
      hip_ensamble: true,
      sos_pre_ensamble: true,
      sos_ensamble: true,
      checklist_tornilleria: true,
      tabla_torque: false,
    },
  },
  {
    ecn: 'ECN-2026-09',
    periodo: 'Sem 05 · Mar',
    linea: 'Línea 4',
    modelo: 'Gamma-K9',
    oportuna: true,
    leadTimeDias: 2.5,
    diasRetraso: 0,
    produccionTotal: 160,
    instrumentos: {
      catalogo_embalaje: true,
      hip_pre_ensamble: true,
      hip_ensamble: true,
      sos_pre_ensamble: true,
      sos_ensamble: true,
      checklist_tornilleria: true,
      tabla_torque: true,
    },
  },
  {
    ecn: 'ECN-2026-10',
    periodo: 'Sem 05 · Mar',
    linea: 'Línea 2',
    modelo: 'Omega-P7',
    oportuna: false,
    leadTimeDias: 9,
    diasRetraso: 5,
    produccionTotal: 115,
    instrumentos: {
      catalogo_embalaje: true,
      hip_pre_ensamble: true,
      hip_ensamble: false,
      sos_pre_ensamble: false,
      sos_ensamble: false,
      checklist_tornilleria: false,
      tabla_torque: true,
    },
  },
];

export const SAMPLE_TORQUE_DATA: TorqueRow[] = [
  { punto: 'Eje Delantero', linea: 'Línea 1', mes: 'Enero', fecha: '2026-01-05', modelo: 'Alpha-X1', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 84.8 },
  { punto: 'Eje Delantero', linea: 'Línea 1', mes: 'Enero', fecha: '2026-01-08', modelo: 'Alpha-X1', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 85.2 },
  { punto: 'Eje Delantero', linea: 'Línea 1', mes: 'Enero', fecha: '2026-01-12', modelo: 'Alpha-X1', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 84.7 },
  { punto: 'Eje Delantero', linea: 'Línea 1', mes: 'Enero', fecha: '2026-01-16', modelo: 'Alpha-X1', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 85.4 },
  { punto: 'Eje Delantero', linea: 'Línea 1', mes: 'Febrero', fecha: '2026-02-04', modelo: 'Alpha-X1', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 85.1 },
  { punto: 'Eje Delantero', linea: 'Línea 1', mes: 'Febrero', fecha: '2026-02-11', modelo: 'Alpha-X1', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 84.9 },
  { punto: 'Eje Delantero', linea: 'Línea 2', mes: 'Febrero', fecha: '2026-02-18', modelo: 'Beta-Z2', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 85.5 },
  { punto: 'Eje Delantero', linea: 'Línea 2', mes: 'Febrero', fecha: '2026-02-24', modelo: 'Beta-Z2', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 84.6 },
  { punto: 'Eje Delantero', linea: 'Línea 2', mes: 'Marzo', fecha: '2026-03-03', modelo: 'Beta-Z2', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 85.3 },
  { punto: 'Eje Delantero', linea: 'Línea 2', mes: 'Marzo', fecha: '2026-03-10', modelo: 'Beta-Z2', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 85.0 },
  { punto: 'Eje Delantero', linea: 'Línea 1', mes: 'Marzo', fecha: '2026-03-15', modelo: 'Alpha-X1', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 84.8 },
  { punto: 'Eje Delantero', linea: 'Línea 1', mes: 'Marzo', fecha: '2026-03-21', modelo: 'Alpha-X1', lsl: 80.0, nominal: 85.0, usl: 90.0, real: 85.2 },

  { punto: 'Eje Trasero', linea: 'Línea 1', mes: 'Enero', fecha: '2026-01-06', modelo: 'Alpha-X1', lsl: 90.0, nominal: 95.0, usl: 100.0, real: 96.4 },
  { punto: 'Eje Trasero', linea: 'Línea 1', mes: 'Enero', fecha: '2026-01-13', modelo: 'Alpha-X1', lsl: 90.0, nominal: 95.0, usl: 100.0, real: 96.7 },
  { punto: 'Eje Trasero', linea: 'Línea 1', mes: 'Febrero', fecha: '2026-02-05', modelo: 'Alpha-X1', lsl: 90.0, nominal: 95.0, usl: 100.0, real: 97.6 },
  { punto: 'Eje Trasero', linea: 'Línea 1', mes: 'Febrero', fecha: '2026-02-14', modelo: 'Alpha-X1', lsl: 90.0, nominal: 95.0, usl: 100.0, real: 98.0 },
  { punto: 'Eje Trasero', linea: 'Línea 2', mes: 'Febrero', fecha: '2026-02-20', modelo: 'Beta-Z2', lsl: 90.0, nominal: 95.0, usl: 100.0, real: 98.4 },
  { punto: 'Eje Trasero', linea: 'Línea 2', mes: 'Marzo', fecha: '2026-03-04', modelo: 'Beta-Z2', lsl: 90.0, nominal: 95.0, usl: 100.0, real: 99.2 },
  { punto: 'Eje Trasero', linea: 'Línea 2', mes: 'Marzo', fecha: '2026-03-11', modelo: 'Beta-Z2', lsl: 90.0, nominal: 95.0, usl: 100.0, real: 99.6 },
  { punto: 'Eje Trasero', linea: 'Línea 2', mes: 'Marzo', fecha: '2026-03-19', modelo: 'Beta-Z2', lsl: 90.0, nominal: 95.0, usl: 100.0, real: 100.2 },

  { punto: 'Horquilla', linea: 'Línea 2', mes: 'Enero', fecha: '2026-01-07', modelo: 'Gamma-K9', lsl: 40.0, nominal: 45.0, usl: 50.0, real: 41.5 },
  { punto: 'Horquilla', linea: 'Línea 2', mes: 'Enero', fecha: '2026-01-15', modelo: 'Gamma-K9', lsl: 40.0, nominal: 45.0, usl: 50.0, real: 48.4 },
  { punto: 'Horquilla', linea: 'Línea 2', mes: 'Febrero', fecha: '2026-02-07', modelo: 'Gamma-K9', lsl: 40.0, nominal: 45.0, usl: 50.0, real: 43.2 },
  { punto: 'Horquilla', linea: 'Línea 2', mes: 'Febrero', fecha: '2026-02-16', modelo: 'Gamma-K9', lsl: 40.0, nominal: 45.0, usl: 50.0, real: 49.1 },
  { punto: 'Horquilla', linea: 'Línea 3', mes: 'Marzo', fecha: '2026-03-06', modelo: 'Alpha-X1', lsl: 40.0, nominal: 45.0, usl: 50.0, real: 39.6 },
  { punto: 'Horquilla', linea: 'Línea 3', mes: 'Marzo', fecha: '2026-03-14', modelo: 'Alpha-X1', lsl: 40.0, nominal: 45.0, usl: 50.0, real: 47.8 },
  { punto: 'Horquilla', linea: 'Línea 3', mes: 'Marzo', fecha: '2026-03-22', modelo: 'Alpha-X1', lsl: 40.0, nominal: 45.0, usl: 50.0, real: 44.0 },
  { punto: 'Horquilla', linea: 'Línea 3', mes: 'Marzo', fecha: '2026-03-27', modelo: 'Alpha-X1', lsl: 40.0, nominal: 45.0, usl: 50.0, real: 46.7 },

  { punto: 'Motor', linea: 'Línea 3', mes: 'Enero', fecha: '2026-01-09', modelo: 'Gamma-K9', lsl: 30.0, nominal: 32.0, usl: 34.0, real: 31.96 },
  { punto: 'Motor', linea: 'Línea 3', mes: 'Enero', fecha: '2026-01-17', modelo: 'Gamma-K9', lsl: 30.0, nominal: 32.0, usl: 34.0, real: 32.05 },
  { punto: 'Motor', linea: 'Línea 3', mes: 'Febrero', fecha: '2026-02-06', modelo: 'Gamma-K9', lsl: 30.0, nominal: 32.0, usl: 34.0, real: 31.92 },
  { punto: 'Motor', linea: 'Línea 3', mes: 'Febrero', fecha: '2026-02-15', modelo: 'Gamma-K9', lsl: 30.0, nominal: 32.0, usl: 34.0, real: 32.08 },
  { punto: 'Motor', linea: 'Línea 1', mes: 'Marzo', fecha: '2026-03-05', modelo: 'Alpha-X1', lsl: 30.0, nominal: 32.0, usl: 34.0, real: 32.01 },
  { punto: 'Motor', linea: 'Línea 1', mes: 'Marzo', fecha: '2026-03-13', modelo: 'Alpha-X1', lsl: 30.0, nominal: 32.0, usl: 34.0, real: 31.98 },
  { punto: 'Motor', linea: 'Línea 1', mes: 'Marzo', fecha: '2026-03-20', modelo: 'Alpha-X1', lsl: 30.0, nominal: 32.0, usl: 34.0, real: 32.04 },
  { punto: 'Motor', linea: 'Línea 1', mes: 'Marzo', fecha: '2026-03-26', modelo: 'Alpha-X1', lsl: 30.0, nominal: 32.0, usl: 34.0, real: 31.95 },
];

export function parseNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : fallback;
  if (val === null || val === undefined) return fallback;
  const cleaned = String(val).replace('%', '').replace(/\s+/g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : fallback;
}

export function parseStrictNumber(val: unknown): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : NaN;
  if (val === null || val === undefined) return NaN;
  const cleaned = String(val).trim().replace(',', '.');
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

export function parseProductionNumber(val: unknown): number | null {
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  if (val === null || val === undefined) return null;
  const raw = String(val).trim();
  if (!raw) return null;
  const s = raw.replace(/\s+/g, '');
  let normalized = s;
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) {
    normalized = s.replace(/,/g, '');
  } else if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    normalized = s.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d+,\d+$/.test(s)) {
    normalized = s.replace(',', '.');
  } else {
    normalized = s.replace(/,/g, '');
  }
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

export function parseBool(val: unknown): boolean {
  if (typeof val === 'boolean') return val;
  const s = String(val ?? '').trim().toLowerCase();
  return ['1', 'true', 'si', 'sí', 'yes', 'ok', 'cumple', 'aplicado', 'x', '✓', '✔'].includes(s);
}

export function formatSigned(num: number, decimals = 1, suffix = ''): string {
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(decimals)}${suffix}`;
}

export function parseDelimitedText(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];

  const firstLine = lines[0];
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;

  let delimiter = ',';
  if (tabCount >= semiCount && tabCount >= commaCount && tabCount > 0) delimiter = '\t';
  else if (semiCount > commaCount) delimiter = ';';

  return lines.map((line) => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  });
}

export function normalizeBd1Rows(matrix: (string | number)[][]): Bd1Record[] {
  if (!Array.isArray(matrix) || matrix.length <= 1) return [];
  const headers = matrix[0].map((h) => String(h ?? '').trim().toLowerCase());
  const dataRows = matrix.slice(1);

  const findCol = (candidates: string[], fallback: number) => {
    for (const cand of candidates) {
      const idx = headers.findIndex((h) => h.includes(cand));
      if (idx !== -1) return idx;
    }
    return fallback;
  };

  const colLinea = findCol(['linea', 'línea'], 0);
  const colMes = findCol(['mes'], 1);
  const colFecha = findCol(['fecha'], 2);
  const colModelo = findCol(['modelo'], 3);
  const colStd = findCol(['standard', 'estándar', 'estandar', 'std'], 4);
  const colReal = findCol(['real', 'actual'], 5);
  const colVarPct = findCol(['varianza %', 'varianza%', 'var %', 'varianza'], 6);

  const records: Bd1Record[] = [];
  for (const row of dataRows) {
    if (!row || row.every((c) => String(c ?? '').trim() === '')) continue;
    const linea = String(row[colLinea] ?? 'Sin Línea').trim() || 'Sin Línea';
    const mes = String(row[colMes] ?? 'Sin Mes').trim() || 'Sin Mes';
    const fecha = String(row[colFecha] ?? '').trim();
    const modelo = String(row[colModelo] ?? 'Sin Modelo').trim() || 'Sin Modelo';
    const tiempoStandard = parseNumber(row[colStd]);
    const tiempoReal = parseNumber(row[colReal]);
    const varianzaSeg = tiempoReal - tiempoStandard;

    let varianzaPct = 0;
    const rawPct = row[colVarPct];
    if (rawPct !== undefined && String(rawPct).trim() !== '') {
      varianzaPct = parseNumber(rawPct);
    } else if (tiempoStandard !== 0) {
      varianzaPct = (varianzaSeg / tiempoStandard) * 100;
    }

    records.push({
      linea,
      mes,
      fecha,
      modelo,
      tiempoStandard,
      tiempoReal,
      varianzaSeg,
      varianzaPct,
    });
  }
  return records;
}

export function getInitialBd1Records(): Bd1Record[] {
  const headers = [
    'Linea',
    'Mes',
    'Fecha',
    'Modelo',
    'Tiempo Standard (Seg)',
    'Tiempo Real Promedio (Seg)',
    'Varianza %',
  ];
  return normalizeBd1Rows([headers, ...SAMPLE_BD1_ROWS]);
}

export function evaluateEcn(ecn: EcnRawRecord): EcnEvaluatedRecord {
  const inst = ecn.instrumentos;
  const total = COMPLETION_INSTRUMENTS.length;
  const validatedCount = COMPLETION_INSTRUMENTS.filter((i) => Boolean(inst[i.key])).length;
  const limpia = validatedCount === total;
  const exitoTotal = Boolean(ecn.oportuna) && limpia;
  const resultado: EcnValidationResult =
    validatedCount === total
      ? 'A tiempo'
      : validatedCount > total / 2
        ? 'Parcial'
        : 'Retraso';
  return {
    ...ecn,
    validatedCount,
    limpia,
    exitoTotal,
    resultado,
  };
}

export function normalizeEcnRows(matrix: (string | number)[][]): EcnRawRecord[] {
  if (!Array.isArray(matrix) || matrix.length < 2) return [];
  const stripAccents = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const headers = matrix[0].map((h) => String(h ?? '').trim().toLowerCase());
  const headersNorm = matrix[0].map((h) => stripAccents(String(h ?? '')));

  const findIdx = (patterns: string[], fallback: number) => {
    for (const p of patterns) {
      const i = headers.findIndex((h) => h.includes(p));
      if (i !== -1) return i;
    }
    return fallback;
  };

  const findNormIdx = (patterns: string[], fallback: number) => {
    for (const p of patterns) {
      const i = headersNorm.findIndex((h) => h.includes(p));
      if (i !== -1) return i;
    }
    return fallback;
  };

  const idxEcn = findIdx(['ecn', 'id', 'cambio'], 0);
  const idxPeriodo = findIdx(['periodo', 'período', 'semana', 'mes', 'lote'], 1);
  const idxLinea = findIdx(['linea', 'línea'], 2);
  const idxModelo = findIdx(['modelo'], 3);
  const idxOportuna = findIdx(['oportun', 'a tiempo'], 4);
  const idxLeadTime = findIdx(['lead'], 5);
  const idxDiasRetraso = findIdx(['retraso', 'dias_retraso', 'dias de retraso', 'días de retraso'], 6);
  const idxCatEmb = findIdx(['embalaje'], 7);
  const idxHipPre = findIdx(['hip pre', 'hip_pre'], 8);
  const idxHipEns = findIdx(['hip ens', 'hip_ens'], 9);
  const idxSosPre = findIdx(['sos pre', 'sos_pre'], 10);
  const idxSosEns = findIdx(['sos ens', 'sos_ens'], 11);
  const idxCheck = findIdx(['torniller', 'check'], 12);
  const idxTorque = findIdx(['torque'], 13);
  const idxProduccionTotal = findNormIdx(['produccion total', 'produccion'], 15);

  const parsed: EcnRawRecord[] = [];
  for (let r = 1; r < matrix.length; r++) {
    const row = matrix[r];
    if (!row || row.every((c) => String(c ?? '').trim() === '')) continue;

    const hasNonProdContent = row.some(
      (c, colIdx) => colIdx !== idxProduccionTotal && String(c ?? '').trim() !== ''
    );
    const produccionTotal = parseProductionNumber(row[idxProduccionTotal]);

    if (!hasNonProdContent && produccionTotal === null) continue;

    const cellStr = (idx: number, def: string) => {
      const val = String(row[idx] ?? '').trim();
      return val || def;
    };

    parsed.push({
      ecn: cellStr(idxEcn, `ECN-${r}`),
      periodo: cellStr(idxPeriodo, 'Sin Período'),
      linea: cellStr(idxLinea, 'Sin Línea'),
      modelo: cellStr(idxModelo, 'Sin Modelo'),
      oportuna: parseBool(row[idxOportuna]),
      leadTimeDias: Math.max(0, parseNumber(row[idxLeadTime], 0)),
      diasRetraso: Math.max(0, parseNumber(row[idxDiasRetraso], 0)),
      produccionTotal,
      ...(hasNonProdContent ? {} : { isProductionOnly: true }),
      instrumentos: {
        catalogo_embalaje: parseBool(row[idxCatEmb]),
        hip_pre_ensamble: parseBool(row[idxHipPre]),
        hip_ensamble: parseBool(row[idxHipEns]),
        sos_pre_ensamble: parseBool(row[idxSosPre]),
        sos_ensamble: parseBool(row[idxSosEns]),
        checklist_tornilleria: parseBool(row[idxCheck]),
        tabla_torque: parseBool(row[idxTorque]),
      },
    });
  }
  return parsed;
}

export function parseCsvToEcns(csvText: string): EcnRawRecord[] {
  return normalizeEcnRows(parseDelimitedText(csvText));
}

export function normalizeTorqueRows(matrix: (string | number)[][]): TorqueRow[] {
  if (!Array.isArray(matrix) || matrix.length < 2) return [];
  const normHeader = (h: string | number) => String(h ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const headers = matrix[0].map(normHeader);

  const findCol = (candidates: string[], fallback: number) => {
    for (const c of candidates) {
      const idx = headers.findIndex((h) => h.includes(c));
      if (idx !== -1) return idx;
    }
    return fallback;
  };

  const idxPunto = findCol(['puntodetorque', 'punto', 'torque'], 0);
  const idxLinea = findCol(['linea'], 1);
  const idxMes = findCol(['mes'], 2);
  const idxFecha = findCol(['fecha'], 3);
  const idxModelo = findCol(['modelo'], 4);
  const idxLsl = findCol(['lsl', 'min'], 5);
  const idxNominal = findCol(['nominalobj', 'obj', 'objetivo'], 6);
  const idxUsl = findCol(['usl', 'max'], 7);
  const idxReal = findCol(['nominalreal', 'real', 'medicion', 'medición', 'valor'], 8);

  const parsed: TorqueRow[] = [];
  for (let r = 1; r < matrix.length; r++) {
    const row = matrix[r];
    if (!row || row.every((c) => String(c ?? '').trim() === '')) continue;
    const realVal = parseStrictNumber(row[idxReal]);
    if (!Number.isFinite(realVal)) continue;

    const lslVal = parseStrictNumber(row[idxLsl]);
    const nomVal = parseStrictNumber(row[idxNominal]);
    const uslVal = parseStrictNumber(row[idxUsl]);

    parsed.push({
      punto: String(row[idxPunto] ?? '').trim() || 'Punto Principal',
      linea: String(row[idxLinea] ?? '').trim() || 'Sin Línea',
      mes: String(row[idxMes] ?? '').trim() || 'Sin Mes',
      fecha: String(row[idxFecha] ?? '').trim(),
      modelo: String(row[idxModelo] ?? '').trim() || 'Sin Modelo',
      lsl: Number.isFinite(lslVal) ? lslVal : null,
      nominal: Number.isFinite(nomVal) ? nomVal : null,
      usl: Number.isFinite(uslVal) ? uslVal : null,
      real: realVal,
    });
  }
  return parsed;
}

export function parseTorqueCsv(text: string): TorqueRow[] {
  return normalizeTorqueRows(parseDelimitedText(text));
}

export function computeProcessStats(items: TorqueRow[]) {
  const n = items.length;
  if (n === 0) {
    return {
      sortedItems: [] as TorqueSortedRow[],
      mean: 0,
      sigmaWithin: 0,
      sigmaOverall: 0,
      min: 0,
      max: 0,
      movingRangesCount: 0,
    };
  }

  const sortedItems: TorqueSortedRow[] = items
    .map((it, idx) => ({ ...it, _origIdx: idx, _ts: Date.parse(it.fecha) }))
    .sort((a, b) => {
      const aValid = Number.isFinite(a._ts);
      const bValid = Number.isFinite(b._ts);
      if (aValid && bValid && a._ts !== b._ts) return a._ts - b._ts;
      return a._origIdx - b._origIdx;
    });

  const values = sortedItems.map((i) => i.real);
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const min = Math.min(...values);
  const max = Math.max(...values);

  const ssOverall = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
  const sigmaOverall = n > 1 ? Math.sqrt(ssOverall / (n - 1)) : 0;

  const d2 = 1.128;
  let mrSum = 0;
  let mrCount = 0;
  for (let i = 1; i < values.length; i++) {
    mrSum += Math.abs(values[i] - values[i - 1]);
    mrCount += 1;
  }

  const sigmaWithin = mrCount > 0 ? mrSum / mrCount / d2 : sigmaOverall;

  return {
    sortedItems,
    mean,
    sigmaWithin,
    sigmaOverall,
    min,
    max,
    movingRangesCount: mrCount,
  };
}

export function normalPdf(x: number, mean: number, sigma: number): number {
  if (!(sigma > 0)) return 0;
  const z = (x - mean) / sigma;
  return (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
}
