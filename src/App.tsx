import { useCallback, useEffect, useMemo, useState } from 'react';
import { CommandHero } from './components/CommandHero';
import { EcnSection } from './components/EcnSection';
import { GoogleDriveSyncBar } from './components/GoogleDriveSyncBar';
import { Navbar } from './components/Navbar';
import { TechnicalFooter } from './components/TechnicalFooter';
import { TorqueSection } from './components/TorqueSection';
import { VarianceSection } from './components/VarianceSection';
import { downloadStandaloneHtml, IS_STANDALONE_BUNDLE } from './utils/exportHtml';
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
  const [activeSection, setActiveSection] = useState<string>('resumen');

  // Module 1: BD1 Variance state
  const [bd1Records, setBd1Records] = useState<Bd1Record[]>(() => getInitialBd1Records());
  const [bd1Source, setBd1Source] = useState<string>('Datos de Muestra (BD1)');

  // Module 2: ECN state
  const [rawEcns, setRawEcns] = useState<EcnRawRecord[]>(() =>
    SAMPLE_ECNS.map((x) => ({ ...x, instrumentos: { ...x.instrumentos } }))
  );
  const [ecnSource, setEcnSource] = useState<string>('Datos Base ECN');
  const [ecnGoalPct, setEcnGoalPct] = useState<number>(95);
  const [ecnLeadTimeGoal, setEcnLeadTimeGoal] = useState<number>(5);

  // Module 3: Torque SPC state
  const [torqueRows, setTorqueRows] = useState<TorqueRow[]>(() =>
    SAMPLE_TORQUE_DATA.map((d) => ({ ...d }))
  );
  const [torqueSource, setTorqueSource] = useState<string>('Muestra precargada (9 col. · Nm)');
  const [selectedTorquePoint, setSelectedTorquePoint] = useState<string>('Eje Delantero');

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

  const isStandaloneFile =
    IS_STANDALONE_BUNDLE ||
    (typeof window !== 'undefined' &&
      (window.location.protocol === 'file:' ||
        window.location.protocol === 'content:' ||
        !window.location.host));

  const [resetVersion, setResetVersion] = useState<number>(0);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isSyncingDrive, setIsSyncingDrive] = useState<boolean>(false);
  const [driveUserEmail, setDriveUserEmail] = useState<string | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [driveLastInfo, setDriveLastInfo] = useState<string | null>(null);

  const syncFromGoogleDrive = useCallback(async (accessToken: string) => {
    setIsSyncingDrive(true);
    setDriveError(null);
    try {
      const loaded = await loadKpisFromGoogleDrive(accessToken);
      if (loaded.bd1.length > 0) {
        setBd1Records(loaded.bd1);
        setBd1Source('Google Sheets · KPIS (BD1)');
      }
      if (loaded.bd2.length > 0) {
        setTorqueRows(loaded.bd2);
        setTorqueSource('Google Sheets · KPIS (BD2)');
        const firstPt = loaded.bd2[0]?.punto;
        if (firstPt) setSelectedTorquePoint(firstPt);
      }
      if (loaded.bd3.length > 0) {
        setRawEcns(loaded.bd3);
        setEcnSource('Google Sheets · KPIS (BD3)');
      }
      setDriveLastInfo(
        `Sincronizado "${loaded.spreadsheetTitle}": BD1 (${loaded.bd1.length} reg.) · BD2 (${loaded.bd2.length} med.) · BD3 (${loaded.bd3.length} ECNs)`
      );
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
    setDriveLastInfo(null);
    setDriveError(null);
  }, []);

  const handleRestoreAll = useCallback(() => {
    setEcnGoalPct(95);
    setEcnLeadTimeGoal(5);
    setResetVersion((v) => v + 1);
    const token = !isStandaloneFile ? getAccessToken() : null;
    if (token) {
      void syncFromGoogleDrive(token);
      return;
    }
    setBd1Records(getInitialBd1Records());
    setBd1Source('Datos de Muestra (BD1)');
    setRawEcns(SAMPLE_ECNS.map((x) => ({ ...x, instrumentos: { ...x.instrumentos } })));
    setEcnSource('Datos Base ECN');
    setTorqueRows(SAMPLE_TORQUE_DATA.map((d) => ({ ...d })));
    setTorqueSource('Muestra precargada (9 col. · Nm)');
    setSelectedTorquePoint('Eje Delantero');
  }, [isStandaloneFile, syncFromGoogleDrive]);

  const handleExportHtml = useCallback(() => {
    downloadStandaloneHtml();
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[#070708] text-[#e5e2e3] font-sans overflow-x-clip">
      <Navbar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onExportHtml={handleExportHtml}
        onRestoreAll={handleRestoreAll}
        isStandaloneFile={isStandaloneFile}
      />

      <main className="max-w-[1728px] mx-auto">
        {!isStandaloneFile && (
          <GoogleDriveSyncBar
            needsAuth={needsAuth}
            isLoggingIn={isLoggingIn}
            isSyncing={isSyncingDrive}
            userEmail={driveUserEmail}
            errorMessage={driveError}
            lastLoadedInfo={driveLastInfo}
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
          }}
          resetVersion={resetVersion}
        />

        <TechnicalFooter onJump={setActiveSection} />
      </main>
    </div>
  );
}
