import {
  doc,
  getDoc,
  getDocFromServer,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import type { Bd1Record, EcnRawRecord, TorqueRow } from '../data/kpisData';
import { auth, db } from './firebaseClient';

export type KpiModuleKey = 'bd1' | 'bd2' | 'bd3';

export interface CachedModuleData<T> {
  sourceLabel: string;
  rows: T[];
}

export interface PersistedKpiBundle {
  bd1?: CachedModuleData<Bd1Record>;
  bd2?: CachedModuleData<TorqueRow>;
  bd3?: CachedModuleData<EcnRawRecord>;
}

const STORAGE_KEYS: Record<KpiModuleKey, string> = {
  bd1: 'rologin_kpis_bd1_v1',
  bd2: 'rologin_kpis_bd2_v1',
  bd3: 'rologin_kpis_bd3_v1',
};

const MAX_FIRESTORE_ROWS = 5000;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function loadCachedModule<T>(key: KpiModuleKey): CachedModuleData<T> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS[key]);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedModuleData<T>>;
    if (!Array.isArray(parsed.rows) || parsed.rows.length === 0) return null;
    return {
      sourceLabel: typeof parsed.sourceLabel === 'string' && parsed.sourceLabel.trim()
        ? parsed.sourceLabel
        : `Datos guardados (${key.toUpperCase()})`,
      rows: parsed.rows,
    };
  } catch {
    return null;
  }
}

export function saveCachedModule<T>(key: KpiModuleKey, data: CachedModuleData<T>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function isStorageKeyForKpi(storageKey: string | null): KpiModuleKey | null {
  if (!storageKey) return null;
  if (storageKey === STORAGE_KEYS.bd1) return 'bd1';
  if (storageKey === STORAGE_KEYS.bd2) return 'bd2';
  if (storageKey === STORAGE_KEYS.bd3) return 'bd3';
  return null;
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

async function readModuleSnapshot<T>(key: KpiModuleKey): Promise<CachedModuleData<T> | undefined> {
  const path = `kpis_snapshots/${key}`;
  try {
    const snap = await getDoc(doc(db, 'kpis_snapshots', key));
    if (!snap.exists()) return undefined;
    const data = snap.data() as {
      sourceLabel?: unknown;
      rows?: unknown;
    };
    if (!Array.isArray(data.rows) || data.rows.length === 0) return undefined;
    const result: CachedModuleData<T> = {
      sourceLabel:
        typeof data.sourceLabel === 'string' && data.sourceLabel.trim()
          ? data.sourceLabel
          : `Google Sheets · KPIS (${key.toUpperCase()})`,
      rows: data.rows as T[],
    };
    saveCachedModule(key, result);
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function loadSnapshotsFromFirestore(): Promise<PersistedKpiBundle> {
  const [bd1, bd2, bd3] = await Promise.all([
    readModuleSnapshot<Bd1Record>('bd1'),
    readModuleSnapshot<TorqueRow>('bd2'),
    readModuleSnapshot<EcnRawRecord>('bd3'),
  ]);
  return { bd1, bd2, bd3 };
}

export async function saveModuleSnapshotToFirestore<T>(
  key: KpiModuleKey,
  data: CachedModuleData<T>
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || data.rows.length === 0) return;

  const path = `kpis_snapshots/${key}`;
  const cleanRows = stripUndefinedDeep(data.rows.slice(0, MAX_FIRESTORE_ROWS));
  const cleanLabel = (data.sourceLabel || `Google Sheets · KPIS (${key.toUpperCase()})`)
    .trim()
    .slice(0, 120);

  try {
    await setDoc(doc(db, 'kpis_snapshots', key), {
      module: key,
      sourceLabel: cleanLabel,
      rows: cleanRows,
      updatedByUid: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
