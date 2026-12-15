import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Car,
  CheckCircle2,
  FastForward,
  FileText,
  GraduationCap,
  Play,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  ANIME_BAYS,
  ANIME_CLIENTS,
  ANIME_MENTOR,
  ANIME_SCENES,
  ANIME_TOOLS,
} from './data/animeAssets';
import {
  CAMPAIGN_CASES,
  CAMPAIGN_CONFIG,
  CAMPAIGN_DAYS,
  STUDY_MODULES,
  TOOLS_CATALOG,
  WORKSHOP_PARKING_SLOTS,
} from './data/gameCampaignData';
import RadioTougeWidget from './components/game/RadioTougeWidget';
import WorkshopParkingStage from './components/game/WorkshopParkingStage';
import WorkbenchDiagnosticStage from './components/game/WorkbenchDiagnosticStage';
import ToolMarketModal from './components/game/ToolMarketModal';
import StudyAcademyModal from './components/game/StudyAcademyModal';
import { workshopAudio } from './utils/workshopAudio';

const SAVE_KEY = 'par_motor_anime_game_v1';

const STARTER_TOOL_IDS = TOOLS_CATALOG.filter((t) => t.starter).map((t) => t.id);

function loadGameSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function computeCareerRank(rep, honestCount, totalCases, safetyIncidents) {
  if (honestCount >= 9 && rep >= 90 && safetyIncidents === 0) {
    return {
      grade: 'S',
      title: 'Leyenda del Touge & Maestro Anti-Estafas',
      color: '#4CD98B',
      quote:
        '“Ni un solo cuento, ni un solo tornillo flojo. Tu taller es el santuario donde la física manda y nadie estafa a un conductor.”',
    };
  }
  if (honestCount >= 7 && rep >= 70) {
    return {
      grade: 'A',
      title: 'Mecánico Jefe de Confianza',
      color: '#4FD1FF',
      quote:
        '“Mides antes de hablar y cuidas tanto un Volvo carburado de 1979 como una red CAN-Bus de 2026. Ya puedes llevar el taller solo.”',
    };
  }
  if (honestCount >= 5 && rep >= 45) {
    return {
      grade: 'B',
      title: 'Técnico en Formación Sólida',
      color: '#F2B824',
      quote:
        '“Vas por buen camino. Repasa las certificaciones en Estudiar para afinar el multímetro y los fuel trims.”',
    };
  }
  return {
    grade: 'C',
    title: 'Taller Bajo Auditoría',
    color: '#FF5A45',
    quote:
      '“Demasiados reclamos o adivinanzas sin medir. En mecánica real, primero se comprueba la evidencia y jamás se vende humo.”',
  };
}

export default function App() {
  const saved = useMemo(() => loadGameSave(), []);

  // Core game progression state
  const [stage, setStage] = useState(() => saved?.stage || 'title');
  // stages: 'title' | 'reception' | 'parking_in' | 'workbench' | 'parking_out' | 'day_ledger' | 'finale' | 'free_parking'
  const [caseIdx, setCaseIdx] = useState(() => saved?.caseIdx ?? 0);
  const [cash, setCash] = useState(() => saved?.cash ?? CAMPAIGN_CONFIG.startingCash);
  const [reputation, setReputation] = useState(() => saved?.reputation ?? CAMPAIGN_CONFIG.startingReputation);
  const [totalSaved, setTotalSaved] = useState(() => saved?.totalSaved ?? 0);
  const [ownedTools, setOwnedTools] = useState(() =>
    Array.from(new Set([...STARTER_TOOL_IDS, ...(saved?.ownedTools || [])])),
  );
  const [completedModules, setCompletedModules] = useState(() => saved?.completedModules || []);
  const [unlockedPerks, setUnlockedPerks] = useState(() => saved?.unlockedPerks || []);
  const [solvedCases, setSolvedCases] = useState(() => saved?.solvedCases || {});
  const [parkingStars, setParkingStars] = useState(() => saved?.parkingStars || {});
  const [curveStars, setCurveStars] = useState(() => saved?.curveStars || {});
  const [mentorLevel, setMentorLevel] = useState(() => saved?.mentorLevel || 'guided');
  const [safetyIncidents, setSafetyIncidents] = useState(() => saved?.safetyIncidents ?? 0);

  // Per-case transient flow state
  const [receptionDrivingNote, setReceptionDrivingNote] = useState(null);
  const [dayShiftEarned, setDayShiftEarned] = useState(0);
  const [dayTipsEarned, setDayTipsEarned] = useState(0);
  const [pendingChargebacks, setPendingChargebacks] = useState(() => saved?.pendingChargebacks ?? 0);

  // Global modals (available anytime!)
  const [marketOpen, setMarketOpen] = useState(false);
  const [academyModal, setAcademyModal] = useState({ open: false, moduleId: null });

  const currentCase = CAMPAIGN_CASES[caseIdx] || CAMPAIGN_CASES[0];
  const currentSlot =
    WORKSHOP_PARKING_SLOTS.find((s) => s.id === currentCase.parkingChallengeId) ||
    WORKSHOP_PARKING_SLOTS[0];
  const currentDayInfo =
    CAMPAIGN_DAYS.find((d) => d.day === currentCase.day) || CAMPAIGN_DAYS[0];

  const hasAckermannPerk = unlockedPerks.includes('perk_chassis_pilot');

  // Force dark theme on document root so embedded physics simulators render sleekly
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  // Persist save automatically
  useEffect(() => {
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          stage: stage === 'free_parking' ? 'title' : stage,
          caseIdx,
          cash,
          reputation,
          totalSaved,
          ownedTools,
          completedModules,
          unlockedPerks,
          solvedCases,
          parkingStars,
          curveStars,
          mentorLevel,
          safetyIncidents,
          pendingChargebacks,
        }),
      );
    } catch {
      // Ignore quota issues
    }
  }, [
    stage,
    caseIdx,
    cash,
    reputation,
    totalSaved,
    ownedTools,
    completedModules,
    unlockedPerks,
    solvedCases,
    parkingStars,
    curveStars,
    mentorLevel,
    safetyIncidents,
    pendingChargebacks,
  ]);

  // Dynamic Radio Touge FM scene sync
  useEffect(() => {
    if (academyModal.open) {
      workshopAudio.setSceneMusic('academy');
      return;
    }
    if (marketOpen) {
      workshopAudio.setSceneMusic('market');
      return;
    }
    if (stage === 'title' || stage === 'finale') {
      workshopAudio.setSceneMusic('title');
    } else if (stage === 'reception' || stage === 'day_ledger') {
      workshopAudio.setSceneMusic('reception');
    } else if (stage === 'parking_in' || stage === 'parking_out' || stage === 'free_parking') {
      workshopAudio.setSceneMusic('parking');
    } else if (stage === 'workbench') {
      workshopAudio.setSceneMusic(currentCase.isNightTouge ? 'roadtest' : 'workbench');
    }
  }, [stage, marketOpen, academyModal.open, currentCase.isNightTouge]);

  const handleBuyTool = (toolId, cost) => {
    if (ownedTools.includes(toolId) || cash < cost) return;
    setCash((c) => Math.max(0, c - cost));
    setOwnedTools((prev) => [...prev, toolId]);
  };

  const handleCompleteStudyModule = (modId, perkId) => {
    setCompletedModules((prev) => (prev.includes(modId) ? prev : [...prev, modId]));
    if (perkId) {
      setUnlockedPerks((prev) => (prev.includes(perkId) ? prev : [...prev, perkId]));
    }
  };

  const handleUpdateParkingStar = (chId, stars) => {
    setParkingStars((prev) => ({
      ...prev,
      [chId]: Math.max(prev[chId] || 0, stars),
    }));
  };

  const handleUpdateCurveStar = (trId, stars) => {
    setCurveStars((prev) => ({
      ...prev,
      [trId]: Math.max(prev[trId] || 0, stars),
    }));
  };

  const startOrJumpToCase = (idx) => {
    try {
      workshopAudio.playToolSfx('whoosh');
    } catch {
      // Ignore audio init errors
    }
    setCaseIdx(idx);
    setReceptionDrivingNote(null);
    setStage('reception');
  };

  const resetFullCareer = () => {
    setCaseIdx(0);
    setCash(CAMPAIGN_CONFIG.startingCash);
    setReputation(CAMPAIGN_CONFIG.startingReputation);
    setTotalSaved(0);
    setOwnedTools([...STARTER_TOOL_IDS]);
    setSolvedCases({});
    setSafetyIncidents(0);
    setDayShiftEarned(0);
    setDayTipsEarned(0);
    setPendingChargebacks(0);
    setReceptionDrivingNote(null);
    setStage('reception');
  };

  // Reception Parking finished -> enter Workbench
  const handleReceptionParkingDone = ({ symptomNote }) => {
    if (symptomNote) {
      setReceptionDrivingNote(symptomNote);
    }
    setStage('workbench');
  };

  // Workbench Verdict stamped (updates cash/rep immediately while showing debrief modal)
  const handleVerdictResolved = (resObj) => {
    const alreadyHonest = solvedCases[currentCase.id] === 'honest';
    if (!(alreadyHonest && resObj.isCorrect)) {
      setCash((c) => Math.max(0, c + resObj.totalCashDelta));
      setReputation((r) => Math.max(0, Math.min(100, r + resObj.repDelta)));
      setTotalSaved((s) => s + (resObj.scamSaved || 0));
      setDayShiftEarned((d) => d + resObj.totalCashDelta);
      if (resObj.pendingChargeback > 0) {
        setPendingChargebacks((p) => p + resObj.pendingChargeback);
      }
    }
    setSolvedCases((prev) => ({
      ...prev,
      [currentCase.id]:
        prev[currentCase.id] === 'honest'
          ? 'honest'
          : resObj.isCorrect
            ? 'honest'
            : resObj.isScam
              ? 'scam'
              : 'wrong',
    }));
  };

  // Proceed after reading Verdict / Real Diagnosis Debrief
  const handleProceedAfterVerdict = (resObj) => {
    if (!resObj.isCorrect) {
      // Failed or scam verdicts do not get a clean delivery / tip phase
      advanceToNextCaseOrLedger();
    } else {
      setStage('parking_out');
    }
  };

  // Delivery Parking finished -> apply precision tip & move to next case / day ledger / finale
  const handleDeliveryParkingDone = ({ tipBonus = 0, stars = 2 }) => {
    if (tipBonus > 0) {
      setCash((c) => c + tipBonus);
      setDayTipsEarned((t) => t + tipBonus);
    }
    if (stars === 3) {
      setReputation((r) => Math.min(100, r + 3));
    }
    advanceToNextCaseOrLedger();
  };

  const advanceToNextCaseOrLedger = () => {
    const nextIdx = caseIdx + 1;
    if (nextIdx >= CAMPAIGN_CASES.length) {
      setStage('finale');
      return;
    }
    const nextCase = CAMPAIGN_CASES[nextIdx];
    if (nextCase.day !== currentCase.day) {
      // End of Day! Show Papers, Please Daily Workshop Expense Ledger
      setStage('day_ledger');
    } else {
      setCaseIdx(nextIdx);
      setReceptionDrivingNote(null);
      setStage('reception');
    }
  };

  const handlePayDailyLedgerAndContinue = () => {
    const rent = currentDayInfo.dailyExpenses || CAMPAIGN_CONFIG.dailyExpenses;
    const totalDue = rent + pendingChargebacks;
    if (cash < totalDue) {
      // Papers, Please workshop rent arrears penalty!
      setReputation((r) => Math.max(0, r - 15));
    }
    setCash((c) => Math.max(0, c - totalDue));
    setPendingChargebacks(0);
    setDayShiftEarned(0);
    setDayTipsEarned(0);
    setCaseIdx((i) => Math.min(CAMPAIGN_CASES.length - 1, i + 1));
    setReceptionDrivingNote(null);
    workshopAudio.playCashRegister();
    setStage('reception');
  };

  const honestCount = Object.values(solvedCases).filter((v) => v === 'honest').length;
  const careerRank = computeCareerRank(reputation, honestCount, CAMPAIGN_CASES.length, safetyIncidents);
  const slotStars = parkingStars[currentCase.parkingChallengeId] || 0;
  const clientPortrait =
    ANIME_CLIENTS[currentCase.clientId] ||
    ANIME_CLIENTS[currentCase.clientFallbackId] ||
    '/media/volvo-perfil.jpg';

  return (
    <div className="anime-game-shell">
      {/* ==================== PERSISTENT TOP WORKSHOP HUD ==================== */}
      <header className="ag-HUD-header">
        <div className="ag-brand-cluster">
          <button
            type="button"
            className="ag-logo-btn"
            onClick={() => {
              workshopAudio.silenceEngine();
              setStage('title');
            }}
            title="Ir al Menú Principal del Taller"
          >
            <span className="ag-logo-mark">PAR MOTOR</span>
            <div className="ag-logo-text">
              <strong>TALLER ANTI-ESTAFAS</strong>
              <small>DÍA {currentCase.day}/3 · CASO {currentCase.number}/10</small>
            </div>
          </button>

          <div className="ag-stats-ribbon">
            <div className="ag-stat-box">
              <small>CAJA TALLER</small>
              <strong style={{ color: '#4CD98B' }}>${cash.toLocaleString('es-419')}</strong>
            </div>
            <div className="ag-stat-box">
              <small>REPUTACIÓN</small>
              <strong
                style={{
                  color: reputation >= 70 ? '#4FD1FF' : reputation >= 45 ? '#F2B824' : '#FF5A45',
                }}
              >
                {reputation}%
              </strong>
            </div>
            <div className="ag-stat-box">
              <small>ESTAFAS EVITADAS</small>
              <strong style={{ color: '#F2B824' }}>${totalSaved.toLocaleString('es-419')}</strong>
            </div>
          </div>
        </div>

        <div className="ag-nav-actions">
          <button
            type="button"
            className="ag-hud-nav-btn market-glow"
            onClick={() => setMarketOpen(true)}
          >
            <ShoppingBag size={14} /> Mercado ({ownedTools.length}/{TOOLS_CATALOG.length})
          </button>

          <button
            type="button"
            className="ag-hud-nav-btn academy-glow"
            onClick={() => setAcademyModal({ open: true, moduleId: null })}
          >
            <GraduationCap size={15} /> Estudiar ({completedModules.length}/{STUDY_MODULES.length})
          </button>

          <button
            type="button"
            className="ag-hud-nav-btn"
            onClick={() => {
              workshopAudio.silenceEngine();
              setStage('free_parking');
            }}
          >
            <Car size={14} /> Patio 1:1
          </button>

          <RadioTougeWidget />
        </div>
      </header>

      {/* ==================== STAGE 0: TITLE / INITIAL-D GARAGE HUB ==================== */}
      {stage === 'title' && (
        <main className="ag-title-screen">
          <section className="ag-hero-card">
            <img src={ANIME_SCENES.titleHero} alt="Taller Par Motor al anochecer" className="ag-hero-bg" />
            <div className="ag-hero-gradient" />
            <div className="ag-hero-content">
              <span className="anime-kicker-badge">
                <Wrench size={13} /> SIMULADOR 2D ANIME · DIAGNÓSTICO REAL + CONDUCCIÓN 1:1
              </span>
              <h1>
                Encuentra la falla real.<br />
                <span>Destapa la estafa.</span>
              </h1>
              <p className="ag-hero-lead">
                Recibe cada vehículo estacionándolo a escala real en el patio del taller, abre el capó 2D estilo{' '}
                <em>Initial D</em>, mide con multímetro, OBD-II, máquina de humo o test CO₂ y estampa tu dictamen honesto.
              </p>

              <div className="ag-hero-cta-row">
                <button
                  type="button"
                  className="anime-btn-primary"
                  onClick={() => {
                    workshopAudio.setEnabled(true);
                    setStage('reception');
                  }}
                >
                  <Play size={16} />
                  {Object.keys(solvedCases).length > 0
                    ? `Continuar Turno (Caso ${currentCase.number}: ${currentCase.clientName})`
                    : 'Iniciar Turno en el Taller (Caso 01)'}
                </button>

                <button
                  type="button"
                  className="anime-btn-accent"
                  onClick={() => setAcademyModal({ open: true, moduleId: null })}
                >
                  <GraduationCap size={15} /> Ir a Estudiar &amp; Simuladores
                </button>

                <button
                  type="button"
                  className="anime-btn-ghost"
                  onClick={() => setStage('free_parking')}
                >
                  <Car size={15} /> Practicar Estacionamiento y Touge
                </button>
              </div>
            </div>
          </section>

          <aside className="ag-side-hub">
            {/* MENTOR KENJI & ASSISTANCE MODE */}
            <div className="ag-hub-card">
              <div className="ag-mentor-welcome">
                <img src={ANIME_MENTOR.point} alt="Maestro Kenji" className="anime-breathe" />
                <div>
                  <span className="anime-kicker-badge">TU COMPAÑERO MENTOR</span>
                  <strong>Maestro Kenji (Ex-Mecánico de Touge)</strong>
                  <p>
                    “Bienvenido al taller. Allá afuera sobran los ‘cambia-piezas’ que cobran $1.400 sin medir nada. Yo te enseño a estacionar al milímetro y a diagnosticar con ciencia.”
                  </p>
                </div>
              </div>

              <div className="ag-mentor-level-picker" role="radiogroup" aria-label="Nivel de asistencia del mentor">
                {[
                  { id: 'guided', title: 'Novato Guiado', sub: 'Trazo Ackermann + pistas activas' },
                  { id: 'normal', title: 'Mecánico', sub: 'Guías base + consulta libre' },
                  { id: 'expert', title: 'Maestro Solo', sub: 'Sin líneas · 100% a prueba' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`ag-lvl-opt ${mentorLevel === opt.id ? 'active' : ''}`}
                    onClick={() => setMentorLevel(opt.id)}
                  >
                    <strong>{opt.title}</strong>
                    <small>{opt.sub}</small>
                  </button>
                ))}
              </div>
            </div>

            {/* CASE SELECTOR / CAMPAIGN PROGRESS */}
            <div className="ag-hub-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="anime-kicker-badge">
                  <FileText size={13} /> EXPEDIENTES DEL TALLER ({honestCount}/10 HONESTOS)
                </span>
                {Object.keys(solvedCases).length > 0 && (
                  <button type="button" className="anime-btn-ghost" onClick={resetFullCareer} style={{ padding: '4px 8px', fontSize: 11 }}>
                    <RotateCcw size={12} /> Nueva Partida
                  </button>
                )}
              </div>

              <div className="ag-case-roadmap-list">
                {CAMPAIGN_CASES.map((c, idx) => {
                  const status = solvedCases[c.id];
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`ag-case-jump-btn ${idx === caseIdx ? 'current' : ''} ${status === 'honest' ? 'solved' : ''}`}
                      onClick={() => startOrJumpToCase(idx)}
                    >
                      <span>#{c.number}</span>
                      <div style={{ overflow: 'hidden' }}>
                        <strong style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {c.clientName}
                        </strong>
                        <small style={{ color: '#9aa6bc', fontSize: 10.5 }}>
                          {status === 'honest' ? '✓ Honesto' : status ? '⚠ Revisar' : c.era === 'clasico' ? 'Volvo 245' : 'Mazda 3'}
                        </small>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </main>
      )}

      {/* ==================== STAGE 1: RECEPTION COUNTER (PAPERS, PLEASE ARRIVAL) ==================== */}
      {stage === 'reception' && (
        <main className="ag-reception-wrap">
          <div className="ag-reception-stage">
            <img src={ANIME_SCENES.workshopDesk} alt="Mostrador del taller" className="ag-reception-bg" />
            <div className="ag-reception-inner">
              <div className="ag-reception-char-box">
                <img
                  src={clientPortrait}
                  alt={currentCase.clientName}
                  className="ag-reception-char-img anime-breathe"
                />
                <span className="anime-chip">
                  {currentCase.isSmartClient ? '★ CLIENTE INFORMADO' : 'CLIENTE EN RECEPCIÓN'}
                </span>
              </div>

              <div className="ag-reception-ticket">
                <div className="ag-ticket-header">
                  <span>
                    CAPÍTULO {currentCase.chapter} · DÍA {currentCase.day} · {currentCase.timeOfDay}
                  </span>
                  <strong>ORDEN DE INGRESO #{currentCase.number}</strong>
                </div>

                <h2>
                  {currentCase.clientName} — <span>{currentCase.vehicleName}</span>
                </h2>
                {currentCase.clientProfile && (
                  <p style={{ margin: '0 0 8px', fontSize: 13, color: '#554f43' }}>{currentCase.clientProfile}</p>
                )}

                <blockquote className="ag-reception-quote">{currentCase.clientQuote}</blockquote>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    background: '#fbe3dd',
                    color: '#8e1f11',
                    padding: '8px 12px',
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  <AlertTriangle size={16} />
                  <span>
                    Presupuesto sospechoso de otro taller: ${currentCase.otherShopQuote?.toLocaleString('es-419')}
                  </span>
                </div>

                <div className="ag-reception-slot-box">
                  <img src={ANIME_MENTOR.idle} alt="Maestro Kenji" />
                  <div>
                    <strong style={{ color: '#F2B824', fontSize: 13 }}>
                      Maestro Kenji · Llevar a: {currentSlot.slotName}
                    </strong>
                    <p style={{ margin: '3px 0 0', fontSize: 12.5, color: '#dbe3f2' }}>
                      {currentSlot.receptionContext}
                    </p>
                  </div>
                </div>

                <div className="ag-reception-actions">
                  <button
                    type="button"
                    className="anime-btn-primary"
                    onClick={() => {
                      workshopAudio.playToolSfx('ignition_on');
                      setStage('parking_in');
                    }}
                  >
                    <Car size={16} /> Tomar las Llaves y Estacionar en Box →
                  </button>

                  {(slotStars >= 3 || hasAckermannPerk) && (
                    <button
                      type="button"
                      className="anime-btn-ghost"
                      onClick={() => {
                        setReceptionDrivingNote(currentCase.parkingSymptomFeel || null);
                        setStage('workbench');
                      }}
                      title="Ya dominaste esta zona con 3★ o tienes certificación Ackermann"
                    >
                      <FastForward size={14} /> Recepción Rápida c/ Kenji (3★) →
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ==================== STAGE 2: PARKING RECEPTION ==================== */}
      {stage === 'parking_in' && (
        <WorkshopParkingStage
          phase="reception"
          challengeId={currentCase.parkingChallengeId}
          vehicleId={currentCase.vehicleId}
          slotInfo={currentSlot}
          symptomFeel={{
            text: currentCase.parkingSymptomFeel,
            mod: currentCase.parkingMod !== 'none' ? currentCase.parkingMod : null,
          }}
          clientName={currentCase.clientName}
          mentorSprites={ANIME_MENTOR}
          mentorLevel={mentorLevel}
          hasAckermannPerk={hasAckermannPerk}
          parkingStars={parkingStars}
          curveStars={curveStars}
          onUpdateParkingStar={handleUpdateParkingStar}
          onUpdateCurveStar={handleUpdateCurveStar}
          onComplete={handleReceptionParkingDone}
          onBack={() => setStage('reception')}
        />
      )}

      {/* ==================== STAGE 3: 2D ANIME WORKBENCH & VERDICT ==================== */}
      {stage === 'workbench' && (
        <WorkbenchDiagnosticStage
          currentCase={currentCase}
          toolsCatalog={TOOLS_CATALOG}
          ownedTools={ownedTools}
          unlockedPerks={unlockedPerks}
          receptionNote={receptionDrivingNote}
          animeBays={ANIME_BAYS}
          toolSprites={ANIME_TOOLS}
          mentorSprites={ANIME_MENTOR}
          clientSprites={ANIME_CLIENTS}
          mentorLevel={mentorLevel}
          onOpenMarket={() => setMarketOpen(true)}
          onOpenAcademyModule={(modId) => setAcademyModal({ open: true, moduleId: modId })}
          onSafetyIncident={(cashPen, repPen) => {
            setSafetyIncidents((n) => n + 1);
            setCash((c) => Math.max(0, c - cashPen));
            setReputation((r) => Math.max(0, r - repPen));
          }}
          onOvertimeCharge={(fee) => {
            setCash((c) => Math.max(0, c - fee));
            setDayShiftEarned((d) => d - fee);
          }}
          onVerdictResolved={handleVerdictResolved}
          onProceedAfterVerdict={handleProceedAfterVerdict}
        />
      )}

      {/* ==================== STAGE 4: PARKING DELIVERY (OR NIGHT TOUGE FINALE!) ==================== */}
      {stage === 'parking_out' && (
        <WorkshopParkingStage
          phase="delivery"
          initialMode={currentCase.isNightTouge ? 'curves' : 'parking'}
          challengeId={currentCase.parkingChallengeId}
          vehicleId={currentCase.vehicleId}
          slotInfo={currentSlot}
          clientName={currentCase.clientName}
          mentorSprites={ANIME_MENTOR}
          mentorLevel={mentorLevel}
          hasAckermannPerk={hasAckermannPerk}
          parkingStars={parkingStars}
          curveStars={curveStars}
          onUpdateParkingStar={handleUpdateParkingStar}
          onUpdateCurveStar={handleUpdateCurveStar}
          onComplete={handleDeliveryParkingDone}
        />
      )}

      {/* ==================== STAGE 5: END-OF-DAY PAPERS, PLEASE LEDGER ==================== */}
      {stage === 'day_ledger' && (
        <main className="ag-ledger-wrap">
          <div className="ag-ledger-card">
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5, fontWeight: 800, color: '#8a5a10' }}>
              CIERRE CONTABLE DEL TALLER · FIN DEL DÍA {currentDayInfo.day}
            </span>
            <h2>{currentDayInfo.title}</h2>

            <div className="ag-ledger-lines">
              <div className="ag-ledger-row">
                <span>Balance Neto de Órdenes del Día</span>
                <strong style={{ color: dayShiftEarned >= 0 ? '#157347' : '#c02a1b' }}>
                  {dayShiftEarned >= 0 ? `+$${dayShiftEarned}` : `-$${Math.abs(dayShiftEarned)}`}
                </strong>
              </div>
              <div className="ag-ledger-row">
                <span>Propinas por Entrega Impecable (0 Roces)</span>
                <strong style={{ color: '#157347' }}>+${dayTipsEarned}</strong>
              </div>
              <div className="ag-ledger-row">
                <span>Gastos Fijos del Taller ({currentDayInfo.expenseBreakdown})</span>
                <strong style={{ color: '#c02a1b' }}>-${currentDayInfo.dailyExpenses}</strong>
              </div>
              {pendingChargebacks > 0 && (
                <div className="ag-ledger-row">
                  <span>⚠ Contra-Cargos y Devoluciones por Sobre-Reparación</span>
                  <strong style={{ color: '#c02a1b' }}>-${pendingChargebacks}</strong>
                </div>
              )}
              {cash < currentDayInfo.dailyExpenses + pendingChargebacks && (
                <div className="ag-ledger-row" style={{ color: '#c02a1b', fontWeight: 700 }}>
                  <span>⚠ Mora por falta de fondos para cubrir el alquiler</span>
                  <strong>-15% Reputación</strong>
                </div>
              )}
              <div className="ag-ledger-row total">
                <span>Caja Disponible para Mañana</span>
                <strong>
                  ${Math.max(0, cash - currentDayInfo.dailyExpenses - pendingChargebacks).toLocaleString('es-419')}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="anime-btn-accent"
                onClick={() => setMarketOpen(true)}
              >
                <ShoppingBag size={15} /> Comprar Herramientas Pro
              </button>
              <button
                type="button"
                className="anime-btn-primary"
                style={{ flex: 1 }}
                onClick={handlePayDailyLedgerAndContinue}
              >
                Pagar Gastos y Abrir Día {currentDayInfo.day + 1} →
              </button>
            </div>
          </div>
        </main>
      )}

      {/* ==================== STAGE 6: CAMPAIGN FINALE / GRADUATION ==================== */}
      {stage === 'finale' && (
        <main className="ag-ledger-wrap">
          <div
            className="ag-hub-card"
            style={{
              maxWidth: 740,
              width: '100%',
              padding: 28,
              border: `3px solid ${careerRank.color}`,
              textAlign: 'center',
            }}
          >
            <img
              src={careerRank.grade === 'C' ? ANIME_MENTOR.warn : ANIME_MENTOR.proud}
              alt="Maestro Kenji"
              style={{ width: 120, height: 120, objectFit: 'contain', margin: '0 auto 10px' }}
            />
            <span className="anime-kicker-badge">CERTIFICADO FINAL · 10 CASOS COMPLETADOS</span>
            <h2 style={{ fontSize: 36, margin: '6px 0', color: careerRank.color }}>
              RANGO {careerRank.grade} — {careerRank.title}
            </h2>
            <p style={{ fontSize: 14.5, color: '#dbe3f2', maxWidth: 560, margin: '0 auto 18px' }}>
              {careerRank.quote}
            </p>

            <div className="debrief-deltas-strip" style={{ marginBottom: 18, textAlign: 'left' }}>
              <div className="delta-box">
                <small>Diagnósticos Honestos</small>
                <strong style={{ color: '#4CD98B' }}>{honestCount} / 10</strong>
              </div>
              <div className="delta-box">
                <small>Estafas Evitadas a Conductores</small>
                <strong style={{ color: '#F2B824' }}>${totalSaved.toLocaleString('es-419')}</strong>
              </div>
              <div className="delta-box">
                <small>Reputación / Seguridad</small>
                <strong style={{ color: '#4FD1FF' }}>
                  {reputation}% · {safetyIncidents} acc.
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="anime-btn-primary" onClick={resetFullCareer}>
                <RotateCcw size={15} /> Jugar Nueva Campaña
              </button>
              <button
                type="button"
                className="anime-btn-accent"
                onClick={() => setAcademyModal({ open: true, moduleId: null })}
              >
                <Award size={15} /> Completar Certificaciones en Estudiar
              </button>
              <button type="button" className="anime-btn-ghost" onClick={() => setStage('title')}>
                Volver al Garaje Principal
              </button>
            </div>
          </div>
        </main>
      )}

      {/* ==================== FREE PRACTICE PARKING & TOUGE STAGE ==================== */}
      {stage === 'free_parking' && (
        <WorkshopParkingStage
          phase="practice"
          challengeId={currentCase.parkingChallengeId}
          vehicleId={currentCase.vehicleId}
          mentorSprites={ANIME_MENTOR}
          mentorLevel={mentorLevel}
          hasAckermannPerk={hasAckermannPerk}
          parkingStars={parkingStars}
          curveStars={curveStars}
          onUpdateParkingStar={handleUpdateParkingStar}
          onUpdateCurveStar={handleUpdateCurveStar}
          onBack={() => setStage('title')}
        />
      )}

      {/* ==================== GLOBAL MODALS: TOOL MARKET & STUDY ACADEMY ==================== */}
      <ToolMarketModal
        isOpen={marketOpen}
        onClose={() => setMarketOpen(false)}
        toolsCatalog={TOOLS_CATALOG}
        ownedTools={ownedTools}
        toolSprites={ANIME_TOOLS}
        mentorSprites={ANIME_MENTOR}
        cash={cash}
        unlockedPerks={unlockedPerks}
        onBuyTool={handleBuyTool}
      />

      <StudyAcademyModal
        isOpen={academyModal.open}
        onClose={() => setAcademyModal({ open: false, moduleId: null })}
        initialModuleId={academyModal.moduleId}
        studyModules={STUDY_MODULES}
        completedModules={completedModules}
        onCompleteModule={handleCompleteStudyModule}
        mentorSprites={ANIME_MENTOR}
        onOpenPracticeParking={() => setStage('free_parking')}
      />
    </div>
  );
}
