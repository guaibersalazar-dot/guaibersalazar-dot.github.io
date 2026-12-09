import { useCallback, useEffect, useMemo, useState } from 'react';
import { CommandHero } from './components/CommandHero';
import { EcnSection } from './components/EcnSection';
import { GoogleDriveSyncBar } from './components/GoogleDriveSyncBar';
import { Navbar } from './components/Navbar';
import { TechnicalFooter } from './components/TechnicalFooter';
import { TorqueSection } from './components/TorqueSection';
import { VarianceSection } from './components/VarianceSection';
import { IS_STANDALONE_BUNDLE } from './utils/exportHtml';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from './utils/googleAuth';
import {
  GoogleWorkspaceAuthError,
  loadKpisFromGoogleDrive,
} from './utils/googleSheetsKpis';
import {
  isStorageKeyForKpi,
  loadCachedModule,
  loadSnapshotsFromFirestore,
  saveCachedModule,
  saveModuleSnapshotToFirestore,
  testFirestoreConnection,
} from './utils/kpisPersistence';
import {
  computeProcessStats,
  evaluateEcn,
  getInitialBd1Records,
  SAMPLE_ECNS,
  SAMPLE_TORQUE_DATA,
  type Bd1Record,
  type EcnRawRecord,
  type TorqueRow,
} from './data/kpisData';

export default function App() {
  const isStandaloneFile =
    IS_STANDALONE_BUNDLE ||
    (typeof window !== 'undefined' &&
      (window.location.protocol === 'file:' ||
        window.location.protocol === 'content:' ||
        !window.location.host));

  const [activeSection, setActiveSection] = useState<string>('resumen');

  const initialBd1Cache = useMemo(
    () => (isStandaloneFile ? null : loadCachedModule<Bd1Record>('bd1')),
    [isStandaloneFile]
  );
  const initialBd2Cache = useMemo(
    () => (isStandaloneFile ? null : loadCachedModule<TorqueRow>('bd2')),
    [isStandaloneFile]
  );
  const initialBd3Cache = useMemo(
    () => (isStandaloneFile ? null : loadCachedModule<EcnRawRecord>('bd3')),
    [isStandaloneFile]
  );

  // Module 1: BD1 Variance state
  const [bd1Records, setBd1Records] = useState<Bd1Record[]>(
    () => initialBd1Cache?.rows ?? getInitialBd1Records()
  );
  const [bd1Source, setBd1Source] = useState<string>(
    () => initialBd1Cache?.sourceLabel ?? 'Datos de Muestra (BD1)'
  );

  // Module 2: ECN state
  const [rawEcns, setRawEcns] = useState<EcnRawRecord[]>(
    () =>
      initialBd3Cache?.rows ??
      SAMPLE_ECNS.map((x) => ({ ...x, instrumentos: { ...x.instrumentos } }))
  );
  const [ecnSource, setEcnSource] = useState<string>(
    () => initialBd3Cache?.sourceLabel ?? 'Datos Base ECN'
  );
  const [ecnGoalPct, setEcnGoalPct] = useState<number>(95);
  const [ecnLeadTimeGoal, setEcnLeadTimeGoal] = useState<number>(5);

  // Module 3: Torque SPC state
  const [torqueRows, setTorqueRows] = useState<TorqueRow[]>(
    () => initialBd2Cache?.rows ?? SAMPLE_TORQUE_DATA.map((d) => ({ ...d }))
  );
  const [torqueSource, setTorqueSource] = useState<string>(
    () => initialBd2Cache?.sourceLabel ?? 'Muestra precargada (9 col. · Nm)'
  );
  const [selectedTorquePoint, setSelectedTorquePoint] = useState<string>(
    () => initialBd2Cache?.rows[0]?.punto ?? 'Eje Delantero'
  );

  const bd1Summary = useMemo(() => {
    const count = bd1Records.length;
    if (count === 0) return { avgVarSeg: 0, avgVarPct: 0, count: 0, overCount: 0, saveCount: 0 };
    const avgVarSeg = bd1Records.reduce((a, r) => a + r.varianzaSeg, 0) / count;
    const avgStd = bd1Records.reduce((a, r) => a + r.tiempoStandard, 0) / count;
    const avgVarPct =
      avgStd !== 0
        ? (avgVarSeg / avgStd) * 100
        : bd1Records.reduce((a, r) => a + r.varianzaPct, 0) / count;
    const overCount = bd1Records.filter((r) => r.varianzaSeg > 0).length;
    const saveCount = bd1Records.filter((r) => r.varianzaSeg < 0).length;
    return { avgVarSeg, avgVarPct, count, overCount, saveCount };
  }, [bd1Records]);

  const ecnSummary = useMemo(() => {
    const evaluated = rawEcns.map(evaluateEcn);
    const totalCount = evaluated.length;
    if (totalCount === 0) {
      return { exitoPct: 0, exitoCount: 0, totalCount: 0, avgLeadTime: 0, goalPct: ecnGoalPct };
    }
    const exitoCount = evaluated.filter((e) => e.exitoTotal).length;
    const avgLeadTime = evaluated.reduce((a, e) => a + e.leadTimeDias, 0) / totalCount;
    return {
      exitoPct: (exitoCount / totalCount) * 100,
      exitoCount,
      totalCount,
      avgLeadTime,
      goalPct: ecnGoalPct,
    };
  }, [rawEcns, ecnGoalPct]);

  const torqueSummary = useMemo(() => {
    const ptRows = torqueRows.filter((r) => !selectedTorquePoint || r.punto === selectedTorquePoint);
    const stats = computeProcessStats(ptRows);
    const ref = ptRows.find((r) => r.lsl !== null && r.usl !== null);
    const lsl = ref?.lsl ?? 0;
    const usl = ref?.usl ?? 10;
    const oos = ptRows.filter((r) => r.real < lsl || r.real > usl).length;
    const oosPct = ptRows.length > 0 ? (oos / ptRows.length) * 100 : 0;
    return {
      pointName: selectedTorquePoint || 'Torque',
      mean: stats.mean,
      oosPct,
      count: ptRows.length,
    };
  }, [torqueRows, selectedTorquePoint]);

  const [resetVersion] = useState<number>(0);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isSyncingDrive, setIsSyncingDrive] = useState<boolean>(false);
  const [driveUserEmail, setDriveUserEmail] = useState<string | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);

  // Hydrate persisted data from Firestore on startup (cross-browser & cross-device)
  useEffect(() => {
    if (isStandaloneFile) return;
    let active = true;

    void testFirestoreConnection();

    void loadSnapshotsFromFirestore()
      .then((bundle) => {
        if (!active) return;
        if (bundle.bd1) {
          setBd1Records(bundle.bd1.rows);
          setBd1Source(bundle.bd1.sourceLabel);
        }
        if (bundle.bd2) {
          setTorqueRows(bundle.bd2.rows);
          setTorqueSource(bundle.bd2.sourceLabel);
          const firstPt = bundle.bd2.rows[0]?.punto;
          if (firstPt) setSelectedTorquePoint(firstPt);
        }
        if (bundle.bd3) {
          setRawEcns(bundle.bd3.rows);
          setEcnSource(bundle.bd3.sourceLabel);
        }
      })
      .catch((err) => {
        console.error('Error al cargar KPIs guardados en Firestore:', err);
      });

    const handleStorageChange = (e: StorageEvent) => {
      const moduleKey = isStorageKeyForKpi(e.key);
      if (!moduleKey) return;
      if (moduleKey === 'bd1') {
        const cached = loadCachedModule<Bd1Record>('bd1');
        if (cached) {
          setBd1Records(cached.rows);
          setBd1Source(cached.sourceLabel);
        }
      } else if (moduleKey === 'bd2') {
        const cached = loadCachedModule<TorqueRow>('bd2');
        if (cached) {
          setTorqueRows(cached.rows);
          setTorqueSource(cached.sourceLabel);
          const firstPt = cached.rows[0]?.punto;
          if (firstPt) setSelectedTorquePoint(firstPt);
        }
      } else if (moduleKey === 'bd3') {
        const cached = loadCachedModule<EcnRawRecord>('bd3');
        if (cached) {
          setRawEcns(cached.rows);
          setEcnSource(cached.sourceLabel);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      active = false;
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isStandaloneFile]);

  const syncFromGoogleDrive = useCallback(async (accessToken: string) => {
    setIsSyncingDrive(true);
    setDriveError(null);
    try {
      const loaded = await loadKpisFromGoogleDrive(accessToken);
      const persistWrites: Promise<void>[] = [];

      if (loaded.bd1.length > 0) {
        const bd1Data = { sourceLabel: 'Google Sheets · KPIS (BD1)', rows: loaded.bd1 };
        setBd1Records(bd1Data.rows);
        setBd1Source(bd1Data.sourceLabel);
        saveCachedModule('bd1', bd1Data);
        persistWrites.push(saveModuleSnapshotToFirestore('bd1', bd1Data));
      }
      if (loaded.bd2.length > 0) {
        const bd2Data = { sourceLabel: 'Google Sheets · KPIS (BD2)', rows: loaded.bd2 };
        setTorqueRows(bd2Data.rows);
        setTorqueSource(bd2Data.sourceLabel);
        const firstPt = bd2Data.rows[0]?.punto;
        if (firstPt) setSelectedTorquePoint(firstPt);
        saveCachedModule('bd2', bd2Data);
        persistWrites.push(saveModuleSnapshotToFirestore('bd2', bd2Data));
      }
      if (loaded.bd3.length > 0) {
        const bd3Data = { sourceLabel: 'Google Sheets · KPIS (BD3)', rows: loaded.bd3 };
        setRawEcns(bd3Data.rows);
        setEcnSource(bd3Data.sourceLabel);
        saveCachedModule('bd3', bd3Data);
        persistWrites.push(saveModuleSnapshotToFirestore('bd3', bd3Data));
      }

      if (persistWrites.length > 0) {
        await Promise.all(persistWrites);
      }
    } catch (err) {
      if (err instanceof GoogleWorkspaceAuthError) {
        clearAccessToken();
        setNeedsAuth(true);
        setDriveError(err.message);
      } else {
        setDriveError(
          err instanceof Error ? err.message : 'No se pudieron cargar las hojas de Google Drive.'
        );
      }
    } finally {
      setIsSyncingDrive(false);
    }
  }, []);

  useEffect(() => {
    if (isStandaloneFile) return;
    const unsubscribe = initAuth(
      (user, token) => {
        setDriveUserEmail(user.email);
        setNeedsAuth(false);
        void syncFromGoogleDrive(token);
      },
      () => {
        setDriveUserEmail(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, [isStandaloneFile, syncFromGoogleDrive]);

  const handleGoogleLogin = useCallback(async () => {
    setIsLoggingIn(true);
    setDriveError(null);
    try {
      const { user, accessToken } = await googleSignIn();
      setDriveUserEmail(user.email);
      setNeedsAuth(false);
      await syncFromGoogleDrive(accessToken);
    } catch (err) {
      setDriveError(
        err instanceof Error ? err.message : 'No se pudo completar el inicio de sesión con Google.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  }, [syncFromGoogleDrive]);

  const handleDriveSync = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    await syncFromGoogleDrive(token);
  }, [syncFromGoogleDrive]);

  const handleGoogleLogout = useCallback(async () => {
    await logout();
    setDriveUserEmail(null);
    setNeedsAuth(true);
    setDriveError(null);
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[#070708] text-[#e5e2e3] font-sans overflow-x-clip">
      <Navbar activeSection={activeSection} onNavigate={setActiveSection} />

      <main className="max-w-[1728px] mx-auto">
        {!isStandaloneFile && (
          <GoogleDriveSyncBar
            needsAuth={needsAuth}
            isLoggingIn={isLoggingIn}
            isSyncing={isSyncingDrive}
            userEmail={driveUserEmail}
            errorMessage={driveError}
            onLogin={() => void handleGoogleLogin()}
            onSync={() => void handleDriveSync()}
            onLogout={() => void handleGoogleLogout()}
            onDismissError={() => setDriveError(null)}
          />
        )}
        <CommandHero
          bd1Summary={bd1Summary}
          ecnSummary={ecnSummary}
          torqueSummary={torqueSummary}
          onJump={setActiveSection}
        />

        <VarianceSection
          records={bd1Records}
          sourceLabel={bd1Source}
          onUpdateRecords={(recs, label) => {
            setBd1Records(recs);
            setBd1Source(label);
            if (!isStandaloneFile) {
              const payload = { sourceLabel: label, rows: recs };
              saveCachedModule('bd1', payload);
              void saveModuleSnapshotToFirestore('bd1', payload).catch((err) => {
                console.error('Error al guardar BD1 en Firestore:', err);
              });
            }
          }}
          resetVersion={resetVersion}
        />

        <EcnSection
          rawEcns={rawEcns}
          sourceLabel={ecnSource}
          goalPct={ecnGoalPct}
          leadTimeGoalDays={ecnLeadTimeGoal}
          onGoalPctChange={setEcnGoalPct}
          onLeadTimeGoalChange={setEcnLeadTimeGoal}
          onUpdateEcns={(ecns, label) => {
            setRawEcns(ecns);
            setEcnSource(label);
            if (!isStandaloneFile) {
              const payload = { sourceLabel: label, rows: ecns };
              saveCachedModule('bd3', payload);
              void saveModuleSnapshotToFirestore('bd3', payload).catch((err) => {
                console.error('Error al guardar BD3 en Firestore:', err);
              });
            }
          }}
          resetVersion={resetVersion}
        />

        <TorqueSection
          rows={torqueRows}
          sourceLabel={torqueSource}
          selectedPoint={selectedTorquePoint}
          onSelectPoint={setSelectedTorquePoint}
          onUpdateRows={(newRows, label) => {
            setTorqueRows(newRows);
            setTorqueSource(label);
            const firstPt = newRows[0]?.punto;
            if (firstPt) setSelectedTorquePoint(firstPt);
            if (!isStandaloneFile) {
              const payload = { sourceLabel: label, rows: newRows };
              saveCachedModule('bd2', payload);
              void saveModuleSnapshotToFirestore('bd2', payload).catch((err) => {
                console.error('Error al guardar BD2 en Firestore:', err);
              });
            }
          }}
          resetVersion={resetVersion}
        />

        <TechnicalFooter onJump={setActiveSection} />
      </main>
    </div>
  );
}
