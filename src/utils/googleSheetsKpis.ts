import {
  normalizeBd1Rows,
  normalizeEcnRows,
  normalizeTorqueRows,
  type Bd1Record,
  type EcnRawRecord,
  type TorqueRow,
} from '../data/kpisData';

export const DRIVE_FOLDER_ID = '17r_mjaZIQOCoO4dmERFwSY-Tnbx24uZQ';
export const KPIS_SPREADSHEET_NAME = 'KPIS';

export class GoogleWorkspaceAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GoogleWorkspaceAuthError';
  }
}

interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
}

interface SheetMetadataResponse {
  properties?: { title?: string };
  sheets?: { properties?: { title?: string } }[];
}

interface BatchGetResponse {
  valueRanges?: {
    range?: string;
    values?: (string | number)[][];
  }[];
}

export interface LoadedDriveKpis {
  spreadsheetId: string;
  spreadsheetTitle: string;
  bd1: Bd1Record[];
  bd2: TorqueRow[];
  bd3: EcnRawRecord[];
}

async function fetchGoogleJson<T>(url: string, accessToken: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (res.status === 401) {
    throw new GoogleWorkspaceAuthError('Tu sesión de Google expiró. Vuelve a iniciar sesión para sincronizar.');
  }

  if (!res.ok) {
    let detail = '';
    try {
      const errJson = (await res.json()) as { error?: { message?: string } };
      detail = errJson?.error?.message || '';
    } catch {
      detail = await res.text().catch(() => '');
    }
    throw new Error(detail ? `Error de Google (${res.status}): ${detail}` : `Error de Google (${res.status}).`);
  }

  return (await res.json()) as T;
}

export async function loadKpisFromGoogleDrive(accessToken: string): Promise<LoadedDriveKpis> {
  const q = encodeURIComponent(`'${DRIVE_FOLDER_ID}' in parents and trashed = false`);
  const driveUrl =
    `https://www.googleapis.com/drive/v3/files?q=${q}` +
    `&supportsAllDrives=true&includeItemsFromAllDrives=true` +
    `&fields=${encodeURIComponent('files(id,name,mimeType)')}&pageSize=100`;

  const driveData = await fetchGoogleJson<{ files?: DriveFileItem[] }>(driveUrl, accessToken);
  const files = driveData.files ?? [];

  const targetName = KPIS_SPREADSHEET_NAME.toLowerCase();
  const matchingSheets = files.filter(
    (f) =>
      f.name.trim().toLowerCase() === targetName &&
      f.mimeType === 'application/vnd.google-apps.spreadsheet'
  );

  if (matchingSheets.length === 0) {
    const anyNamedKpis = files.find((f) => f.name.trim().toLowerCase() === targetName);
    if (anyNamedKpis) {
      throw new Error(
        `Se encontró "${anyNamedKpis.name}" en la carpeta, pero no es un archivo nativo de Google Sheets. Guárdalo o conviértelo a Google Sheets.`
      );
    }
    throw new Error(
      `No se encontró el archivo de Google Sheets "${KPIS_SPREADSHEET_NAME}" dentro de la carpeta indicada en Google Drive.`
    );
  }

  const spreadsheetId = matchingSheets[0].id;
  const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=${encodeURIComponent('properties.title,sheets.properties.title')}`;
  const meta = await fetchGoogleJson<SheetMetadataResponse>(metaUrl, accessToken);

  const availableTitles = (meta.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  const resolveTab = (expected: string) =>
    availableTitles.find((t) => t.trim().toUpperCase() === expected.toUpperCase());

  const bd1Tab = resolveTab('BD1');
  const bd2Tab = resolveTab('BD2');
  const bd3Tab = resolveTab('BD3');

  const missing: string[] = [];
  if (!bd1Tab) missing.push('BD1');
  if (!bd2Tab) missing.push('BD2');
  if (!bd3Tab) missing.push('BD3');

  if (missing.length > 0) {
    throw new Error(
      `El archivo "${meta.properties?.title || KPIS_SPREADSHEET_NAME}" no contiene las hojas requeridas: ${missing.join(', ')}. Hojas encontradas: ${availableTitles.join(', ') || 'ninguna'}.`
    );
  }

  const formatRange = (tab: string) => `'${tab.replace(/'/g, "''")}'`;
  const rangesParam = [bd1Tab!, bd2Tab!, bd3Tab!]
    .map((t) => `ranges=${encodeURIComponent(formatRange(t))}`)
    .join('&');

  const batchUrl =
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values:batchGet?` +
    `${rangesParam}&valueRenderOption=FORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING`;

  const batch = await fetchGoogleJson<BatchGetResponse>(batchUrl, accessToken);
  const valueRanges = batch.valueRanges ?? [];

  const bd1Matrix = valueRanges[0]?.values ?? [];
  const bd2Matrix = valueRanges[1]?.values ?? [];
  const bd3Matrix = valueRanges[2]?.values ?? [];

  return {
    spreadsheetId,
    spreadsheetTitle: meta.properties?.title || KPIS_SPREADSHEET_NAME,
    bd1: normalizeBd1Rows(bd1Matrix),
    bd2: normalizeTorqueRows(bd2Matrix),
    bd3: normalizeEcnRows(bd3Matrix),
  };
}
