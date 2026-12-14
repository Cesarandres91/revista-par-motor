import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  DollarSign,
  Gauge,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { WORKSHOP_CASES } from '../data/workshopCases';
import { engineAudio } from '../utils/engineAudio';

const BEST_STORAGE_KEY = 'par_motor_taller_mvp_v1';

function loadBestScore() {
  try {
    const raw = localStorage.getItem(BEST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function computeRank(rep, correctCount, totalCases, safetyFails) {
  if (correctCount === totalCases && rep >= 95 && safetyFails === 0) {
    return { grade: 'S', label: 'Maestro Anti-Estafas', color: '#5AC48D' };
  }
  if (correctCount >= 4 && rep >= 75) {
    return { grade: 'A', label: 'Mecánico de Confianza', color: '#4BA3DF' };
  }
  if (correctCount >= 3 && rep >= 50) {
    return { grade: 'B', label: 'Taller en Práctica', color: '#E0A33A' };
  }
  return { grade: 'C', label: 'Riesgo de Reclamos', color: '#F04E32' };
}

export default function WorkshopGameModal({ isOpen, onClose, onOpenDrivingGame, onMissionComplete }) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [cash, setCash] = useState(500);
  const [reputation, setReputation] = useState(100);
  const [totalSaved, setTotalSaved] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [safetyFails, setSafetyFails] = useState(0);
  const [shiftDone, setShiftDone] = useState(false);

  // Per-case interactive state
  const [activeToolTab, setActiveToolTab] = useState('bay'); // 'bay' | 'obd' | 'road'
  const [timeLeft, setTimeLeft] = useState(WORKSHOP_CASES[0].timeBudget);
  const [inspectedIds, setInspectedIds] = useState([]);
  const [obdConnected, setObdConnected] = useState(false);
  const [obdThrottle, setObdThrottle] = useState(15);
  const [roadTestUnlocked, setRoadTestUnlocked] = useState(false);
  const [roadAction, setRoadAction] = useState('straight'); // 'left' | 'straight' | 'right' | 'brake'
  const [selectedVerdict, setSelectedVerdict] = useState(null);
  const [audioOn, setAudioOn] = useState(false);
  const [bestRecord, setBestRecord] = useState(() => loadBestScore());

  const currentCase = WORKSHOP_CASES[caseIdx];

  // Lock body scroll & Escape handler
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      engineAudio.silence();
    };
  }, [isOpen, onClose]);

  // Subtle Web Audio sound cue during Road Test
  useEffect(() => {
    if (!isOpen || !audioOn) return undefined;
    if (activeToolTab === 'road' && roadTestUnlocked && currentCase.roadTestConfig && !selectedVerdict) {
      const fault = currentCase.roadTestConfig.fault;
      let scrub = 0.08;
      let rpm = 2600;
      if (fault === 'right-bearing') {
        scrub = roadAction === 'left' ? 0.9 : roadAction === 'straight' ? 0.35 : 0.04;
        rpm = 2800;
      } else if (fault === 'warped-rotors') {
        scrub = roadAction === 'brake' ? 0.85 : 0.1;
        rpm = roadAction === 'brake' ? 1600 : 3000;
      }
      engineAudio.updateEngine({ rpm, throttle: roadAction === 'brake' ? 0.05 : 0.4, electric: false, tireScrub: scrub });
    } else {
      engineAudio.silence();
    }
    return undefined;
  }, [isOpen, audioOn, activeToolTab, roadTestUnlocked, roadAction, currentCase, selectedVerdict]);

  const resetCaseState = (idx) => {
    const next = WORKSHOP_CASES[idx];
    setCaseIdx(idx);
    setActiveToolTab('bay');
    setTimeLeft(next.timeBudget);
    setInspectedIds([]);
    setObdConnected(false);
    setObdThrottle(15);
    setRoadTestUnlocked(false);
    setRoadAction('straight');
    setSelectedVerdict(null);
    engineAudio.silence();
  };

  const resetFullShift = () => {
    setCash(500);
    setReputation(100);
    setTotalSaved(0);
    setCorrectCount(0);
    setSafetyFails(0);
    setShiftDone(false);
    resetCaseState(0);
  };

  const toggleAudio = async () => {
    const ok = await engineAudio.setEnabled(!audioOn);
    setAudioOn(ok);
  };

  const inspectItem = (item) => {
    if (selectedVerdict) return;
    if (inspectedIds.includes(item.id)) return;
    setInspectedIds((prev) => [...prev, item.id]);
    setTimeLeft((t) => Math.max(0, t - item.timeCost));
    if (item.danger) {
      setSafetyFails((n) => n + 1);
      setReputation((r) => Math.max(0, r - (item.safetyPenaltyRep || 20)));
      setCash((c) => Math.max(0, c - (item.safetyPenaltyCash || 80)));
      engineAudio.playParkBeep(true);
    } else {
      engineAudio.playClick();
    }
  };

  const connectObd = () => {
    if (obdConnected || selectedVerdict) return;
    setObdConnected(true);
    setTimeLeft((t) => Math.max(0, t - 10));
    engineAudio.playClick();
  };

  const startRoadTest = () => {
    if (roadTestUnlocked || selectedVerdict) return;
    setRoadTestUnlocked(true);
    setTimeLeft((t) => Math.max(0, t - 15));
    engineAudio.playClick();
  };

  const handleVerdict = (verdict) => {
    if (selectedVerdict) return;
    setSelectedVerdict(verdict);
    const efficiencyBonus = verdict.outcome === 'correct' && timeLeft >= 10 ? 25 : 0;
    const nextCash = Math.max(0, cash + verdict.cashDelta + efficiencyBonus);
    const nextRep = Math.max(0, Math.min(100, reputation + verdict.repDelta));
    const nextSaved = totalSaved + (verdict.scamSaved || 0);
    const nextCorrect = correctCount + (verdict.outcome === 'correct' ? 1 : 0);

    setCash(nextCash);
    setReputation(nextRep);
    setTotalSaved(nextSaved);
    setCorrectCount(nextCorrect);
    engineAudio.silence();
    if (verdict.outcome === 'correct') {
      engineAudio.playClick();
    } else {
      engineAudio.playParkBeep(true);
    }

    if (caseIdx === WORKSHOP_CASES.length - 1) {
      const rank = computeRank(nextRep, nextCorrect, WORKSHOP_CASES.length, safetyFails);
      const record = { grade: rank.grade, saved: nextSaved, cash: nextCash, rep: nextRep };
      if (!bestRecord || nextSaved > bestRecord.saved || nextCash > bestRecord.cash) {
        setBestRecord(record);
        try {
          localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(record));
        } catch {
          // ignore storage quota
        }
      }
      if (nextCorrect >= 3) {
        onMissionComplete?.('mvp-turno-taller');
      }
    }
  };

  const goNextCase = () => {
    if (caseIdx < WORKSHOP_CASES.length - 1) {
      resetCaseState(caseIdx + 1);
    } else {
      setShiftDone(true);
      engineAudio.silence();
    }
  };

  // Collected evidence list for right-hand clipboard
  const findings = useMemo(() => {
    const list = [];
    const allItems = [...currentCase.hotspots, ...(currentCase.extraActions || [])];
    inspectedIds.forEach((id) => {
      const found = allItems.find((x) => x.id === id);
      if (found) list.push(found);
    });
    if (obdConnected && currentCase.obdConfig) {
      const isVacuum = currentCase.obdConfig.faultType === 'vacuum';
      list.push({
        id: 'obd-clue',
        findingTitle: isVacuum ? 'OBD-II: P0171 (STFT +18,4 % en ralentí → +3,1 % a 60 %)' : 'OBD-II: 0 códigos pero Monitores NOT READY',
        findingText: isVacuum
          ? 'El fuel trim mejora drásticamente al acelerar: firma clásica de fuga de vacío post-MAF (el MAF está sano).'
          : 'Alguien borró los códigos de falla hace pocos kilómetros para apagar la luz Check Engine antes de mostrar el auto.',
        severity: 'bad',
        partPhoto: '/parts/sonda-lambda.jpg',
      });
    }
    if (roadTestUnlocked && currentCase.roadTestConfig) {
      const isBearing = currentCase.roadTestConfig.fault === 'right-bearing';
      list.push({
        id: 'road-clue',
        findingTitle: isBearing
          ? 'Prueba de Ruta: Zumbido aumenta al doblar a la IZQUIERDA'
          : 'Prueba de Ruta: Vibración fuerte en volante al frenar a 80 km/h',
        findingText: isBearing
          ? 'Al doblar a la izquierda el peso se transfiere al lado DERECHO, sobrecargando el rodamiento derecho gastado.'
          : 'Discos de freno delanteros alabeados por recalentamiento; además el pedal exige recorrido largo.',
        severity: 'bad',
        partPhoto: isBearing ? '/parts/rodamiento-maza.jpg' : '/parts/disco-freno.jpg',
      });
    }
    return list;
  }, [currentCase, inspectedIds, obdConnected, roadTestUnlocked]);

  // Live OBD-II numbers for Case 02 & Case 05
  const obdLive = useMemo(() => {
    if (!currentCase.obdConfig) return null;
    const isWot = obdThrottle >= 82;
    if (currentCase.obdConfig.faultType === 'vacuum') {
      const stft = isWot ? 0.0 : Number((18.4 - ((obdThrottle - 15) / 67) * 15.8).toFixed(1));
      const maf = Number((3.2 + (obdThrottle / 100) * 62).toFixed(1));
      const afr = isWot ? 12.5 : Number((15.6 - ((obdThrottle - 15) / 67) * 0.85).toFixed(1));
      return {
        loop: isWot ? 'OPEN LOOP (WOT · ENRIQUECIMIENTO)' : 'CLOSED LOOP (LAMBDA ACTIVA)',
        maf,
        stft,
        afr,
        monitors: 'READY (8/8)',
      };
    }
    return {
      loop: isWot ? 'OPEN LOOP (WOT)' : 'CLOSED LOOP',
      maf: Number((3.4 + (obdThrottle / 100) * 60).toFixed(1)),
      stft: isWot ? 0.0 : +4.2,
      afr: isWot ? 12.6 : 14.7,
      monitors: 'NOT READY (CAT / O₂ / EVAP BORRADOS)',
    };
  }, [currentCase.obdConfig, obdThrottle]);

  if (!isOpen) return null;

  const finalRank = computeRank(reputation, correctCount, WORKSHOP_CASES.length, safetyFails);

  return (
    <div className="workshop-modal-root" role="dialog" aria-modal="true" aria-label="TURNO DE TALLER — Protocolo Anti-Estafas MVP">
      {/* TOP GAME BAR */}
      <header className="game-topbar workshop-topbar">
        <div className="game-topbar-left">
          <button type="button" className="game-back-btn" onClick={onClose}>
            <ArrowLeft size={15} /> Revista
          </button>
          <span className="workshop-brand-badge">
            <Wrench size={13} /> TURNO DE TALLER <em>MVP</em>
          </span>
        </div>

        <div className="workshop-stats-strip">
          <div className="ws-stat-pill">
            <small>CASO</small>
            <strong>{caseIdx + 1}/{WORKSHOP_CASES.length}</strong>
          </div>
          <div className="ws-stat-pill">
            <small>CAJA</small>
            <strong style={{ color: '#5AC48D' }}>${cash}</strong>
          </div>
          <div className="ws-stat-pill">
            <small>ANTI-ESTAFA</small>
            <strong style={{ color: reputation >= 75 ? '#4BA3DF' : reputation >= 50 ? '#E0A33A' : '#F04E32' }}>
              {reputation}%
            </strong>
          </div>
          <div className="ws-stat-pill hide-xs">
            <small>AHORRADO</small>
            <strong style={{ color: '#E0A33A' }}>${totalSaved}</strong>
          </div>
          {!shiftDone && (
            <div className="ws-stat-pill" style={{ borderColor: timeLeft <= 10 ? '#F04E32' : undefined }}>
              <small><Clock size={10} /> MIN</small>
              <strong style={{ color: timeLeft <= 10 ? '#F04E32' : '#FFFDF9' }}>{timeLeft}m</strong>
            </div>
          )}
        </div>

        <div className="game-topbar-right">
          <button type="button" className={`game-icon-btn ${audioOn ? 'active' : ''}`} onClick={toggleAudio} title="Audio Web Audio">
            {audioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
          <button type="button" className="game-icon-btn" onClick={resetFullShift} title="Reiniciar turno completo">
            <RotateCcw size={14} />
          </button>
        </div>
      </header>

      {/* BODY */}
      <div className="workshop-body">
        {shiftDone ? (
          <div className="workshop-summary-card">
            <div className="ws-rank-badge" style={{ borderColor: finalRank.color, color: finalRank.color }}>
              <span>RANGO</span>
              <strong>{finalRank.grade}</strong>
            </div>
            <h2>{finalRank.label}</h2>
            <p className="ws-summary-sub">
              Completaste el Turno de Taller MVP (5 casos reales). Cada diagnóstico correcto protegió el bolsillo y el motor de un conductor.
            </p>

            <div className="ws-summary-grid">
              <div className="ws-summary-box">
                <small>Diagnósticos exactos</small>
                <strong>{correctCount} / {WORKSHOP_CASES.length}</strong>
              </div>
              <div className="ws-summary-box">
                <small>Estafas evitadas a clientes</small>
                <strong style={{ color: '#E0A33A' }}>${totalSaved.toLocaleString('es-419')}</strong>
              </div>
              <div className="ws-summary-box">
                <small>Caja final del taller</small>
                <strong style={{ color: '#5AC48D' }}>${cash.toLocaleString('es-419')}</strong>
              </div>
              <div className="ws-summary-box">
                <small>Reputación / Incidentes</small>
                <strong>{reputation}% · {safetyFails} fallas seg.</strong>
              </div>
            </div>

            {bestRecord && (
              <p className="ws-best-note">
                <Award size={14} /> Mejor marca guardada: Rango <strong>{bestRecord.grade}</strong> · ${bestRecord.saved.toLocaleString('es-419')} ahorrados a clientes
              </p>
            )}

            <div className="ws-summary-actions">
              <button type="button" className="parking-next-btn" onClick={resetFullShift}>
                <RotateCcw size={14} /> Jugar nuevo turno
              </button>
              {onOpenDrivingGame && (
                <button
                  type="button"
                  className="parking-mini-btn"
                  onClick={() => {
                    onClose();
                    onOpenDrivingGame('curves');
                  }}
                >
                  Probar Pista de Curvas y Estacionamiento →
                </button>
              )}
              <button type="button" className="parking-mini-btn" onClick={onClose}>
                Volver a la Revista
              </button>
            </div>
          </div>
        ) : (
          <div className="workshop-grid">
            {/* LEFT COLUMN: CLIENT ORDER + INTERACTIVE ENGINE BAY / OBD-II / ROAD TEST */}
            <div className="workshop-left">
              {/* CLIENT TICKET (Papers, Please inspired editorial paper card) */}
              <div className="ws-client-ticket">
                <div className="ws-ticket-top">
                  <span className="ws-ticket-kicker">{currentCase.dayLabel} · {currentCase.tag}</span>
                  <span className={`ws-era-pill ${currentCase.era}`}>
                    {currentCase.era === 'clasico' ? 'Clásico Analógico' : 'Mecatrónico 2026'}
                  </span>
                </div>
                <h3>
                  {currentCase.clientName} — <span>{currentCase.vehicle}</span>
                </h3>
                <p className="ws-client-quote">{currentCase.clientQuote}</p>
                <div className="ws-competitor-bar">
                  <AlertTriangle size={14} />
                  <span>
                    Presupuesto sospechoso / riesgo de otro taller: <strong>${currentCase.otherShopQuote.toLocaleString('es-419')}</strong>
                  </span>
                </div>
              </div>

              {/* TOOL TABS */}
              <div className="ws-tool-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeToolTab === 'bay'}
                  className={`ws-tool-tab ${activeToolTab === 'bay' ? 'active' : ''}`}
                  onClick={() => setActiveToolTab('bay')}
                >
                  <Wrench size={14} /> 1. Inspección Física
                </button>
                {currentCase.obdConfig && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeToolTab === 'obd'}
                    className={`ws-tool-tab ${activeToolTab === 'obd' ? 'active' : ''}`}
                    onClick={() => setActiveToolTab('obd')}
                  >
                    <Activity size={14} /> 2. Escáner OBD-II {obdConnected ? '✓' : '(-10m)'}
                  </button>
                )}
                {currentCase.roadTestConfig && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeToolTab === 'road'}
                    className={`ws-tool-tab ${activeToolTab === 'road' ? 'active' : ''}`}
                    onClick={() => setActiveToolTab('road')}
                  >
                    <Gauge size={14} /> {currentCase.obdConfig ? '3.' : '2.'} Prueba de Ruta {roadTestUnlocked ? '✓' : '(-15m)'}
                  </button>
                )}
              </div>

              {/* STAGE VIEWPORT */}
              {activeToolTab === 'bay' && (
                <div className="ws-bay-stage">
                  <div className="ws-bay-img-wrap">
                    <img src={currentCase.bayImage} alt={currentCase.vehicle} className="ws-bay-img" />
                    {currentCase.hotspots.map((hs, i) => {
                      const done = inspectedIds.includes(hs.id);
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          className={`ws-pin ${done ? `done sev-${hs.severity}` : 'pending'}`}
                          style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                          onClick={() => inspectItem(hs)}
                          title={`${hs.label} (-${hs.timeCost} min)`}
                        >
                          {done ? (hs.severity === 'ok' ? '✓' : '!') : i + 1}
                        </button>
                      );
                    })}
                  </div>
                  <div className="ws-bay-caption">{currentCase.bayCaption}</div>

                  {/* Quick tap inspection buttons (great for mobile!) */}
                  <div className="ws-actions-grid">
                    {currentCase.hotspots.map((hs, i) => {
                      const done = inspectedIds.includes(hs.id);
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          disabled={done || Boolean(selectedVerdict)}
                          className={`ws-action-btn ${done ? `done sev-${hs.severity}` : ''}`}
                          onClick={() => inspectItem(hs)}
                        >
                          <span>#{i + 1} · {hs.label}</span>
                          <em>{done ? 'Revisado' : `-${hs.timeCost}m`}</em>
                        </button>
                      );
                    })}
                    {(currentCase.extraActions || []).map((act) => {
                      const done = inspectedIds.includes(act.id);
                      return (
                        <button
                          key={act.id}
                          type="button"
                          disabled={done || Boolean(selectedVerdict)}
                          className={`ws-action-btn extra ${done ? `done sev-${act.severity}` : ''}`}
                          onClick={() => inspectItem(act)}
                        >
                          <span>{act.label}</span>
                          <em>{done ? 'Hecho' : `-${act.timeCost}m`}</em>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeToolTab === 'obd' && currentCase.obdConfig && (
                <div className="ws-obd-panel">
                  {!obdConnected ? (
                    <div className="ws-unlock-box">
                      <Activity size={28} />
                      <h4>Conectar Escáner OBD-II (CAN-Bus 500 kbps)</h4>
                      <p>Lee códigos DTC, Fuel Trims en vivo (STFT), Sensor MAF y estado de monitores de emisiones.</p>
                      <button type="button" className="parking-next-btn" onClick={connectObd}>
                        Enchufar Escáner OBD-II (-10 min)
                      </button>
                    </div>
                  ) : (
                    <div className="ws-obd-live">
                      <div className="obd-status-bar" data-open={obdLive.loop.startsWith('OPEN')}>
                        <span>ECU: <strong>{obdLive.loop}</strong></span>
                        <span>MONITORES: <strong>{obdLive.monitors}</strong></span>
                      </div>
                      <div className="obd-dtc-box fault" style={{ marginTop: 10 }}>
                        <AlertTriangle size={16} />
                        <div>
                          <small>CÓDIGO PUERTO OBD-II</small>
                          <strong>{currentCase.obdConfig.dtc}</strong>
                        </div>
                      </div>
                      <div className="obd-grid" style={{ marginTop: 10 }}>
                        <div className="obd-gauge">
                          <small>Sensor MAF</small>
                          <strong>{obdLive.maf} g/s</strong>
                        </div>
                        <div className="obd-gauge">
                          <small>Fuel Trim (STFT)</small>
                          <strong style={{ color: Math.abs(obdLive.stft) > 10 ? '#F04E32' : '#5AC48D' }}>
                            {obdLive.stft >= 0 ? `+${obdLive.stft}` : obdLive.stft} %
                          </strong>
                        </div>
                        <div className="obd-gauge">
                          <small>Relación AFR</small>
                          <strong>{obdLive.afr} : 1</strong>
                        </div>
                        <div className="obd-gauge">
                          <small>Acelerador</small>
                          <strong>{obdThrottle} %</strong>
                        </div>
                      </div>
                      <div className="ws-obd-slider">
                        <label htmlFor="ws-obd-thr">
                          Pisa el acelerador en vivo para ver cómo reacciona el STFT (15 % ralentí → 60 % crucero → 90 % WOT)
                        </label>
                        <input
                          id="ws-obd-thr"
                          type="range"
                          min={15}
                          max={95}
                          step={5}
                          value={obdThrottle}
                          onChange={(e) => setObdThrottle(Number(e.target.value))}
                        />
                      </div>
                      <p className="ws-tool-hint">{currentCase.obdConfig.hint}</p>
                    </div>
                  )}
                </div>
              )}

              {activeToolTab === 'road' && currentCase.roadTestConfig && (
                <div className="ws-road-panel">
                  {!roadTestUnlocked ? (
                    <div className="ws-unlock-box">
                      <Gauge size={28} />
                      <h4>Salir a Prueba Dinámica ({currentCase.roadTestConfig.speedKmh} km/h)</h4>
                      <p>{currentCase.roadTestConfig.desc}</p>
                      <button type="button" className="parking-next-btn" onClick={startRoadTest}>
                        Iniciar Prueba de Ruta (-15 min)
                      </button>
                    </div>
                  ) : (
                    <div className="ws-road-live">
                      <div className="ws-road-hud">
                        <span>VELOCIDAD: <strong>{roadAction === 'brake' ? '80 → 30 km/h' : `${currentCase.roadTestConfig.speedKmh} km/h`}</strong></span>
                        <span>
                          CARGA LATERAL:{' '}
                          <strong>
                            {roadAction === 'left'
                              ? 'PESO SOBRE LADO DERECHO →'
                              : roadAction === 'right'
                                ? '← PESO SOBRE LADO IZQUIERDO'
                                : 'CENTRADA 50/50'}
                          </strong>
                        </span>
                      </div>

                      <div className="ws-road-feedback">
                        {currentCase.roadTestConfig.fault === 'right-bearing' ? (
                          <div className={`ws-noise-meter level-${roadAction === 'left' ? 'high' : roadAction === 'straight' ? 'mid' : 'low'}`}>
                            <strong>
                              {roadAction === 'left'
                                ? '🔊 ZUMBIDO MUY FUERTE (“UUUUUH!!”) — Rueda derecha cargada al máximo'
                                : roadAction === 'right'
                                  ? '🔈 ZUMBIDO CASI DESAPARECE — Rueda derecha descargada'
                                  : '🔉 Zumbido grave constante en línea recta'}
                            </strong>
                            <p>Recuerda la física: al girar a la izquierda, la transferencia lateral carga el neumático y rodamiento DERECHO.</p>
                          </div>
                        ) : (
                          <div className={`ws-noise-meter level-${roadAction === 'brake' ? 'high' : 'low'}`}>
                            <strong>
                              {roadAction === 'brake'
                                ? '⚠ ¡VOLANTE VIBRA FUERTE AL FRENAR! (Discos delanteros alabeados)'
                                : 'Rodando a 80 km/h: el auto se siente estable en recta antes de tocar el freno.'}
                            </strong>
                            <p>Pulsa “Frenar Firme” para comprobar si hay discos doblados por temperatura.</p>
                          </div>
                        )}
                      </div>

                      <div className="ws-road-controls">
                        <button
                          type="button"
                          className={`ws-drive-btn ${roadAction === 'left' ? 'active' : ''}`}
                          onClick={() => setRoadAction('left')}
                        >
                          ◀ Doblar Izquierda
                        </button>
                        <button
                          type="button"
                          className={`ws-drive-btn ${roadAction === 'straight' ? 'active' : ''}`}
                          onClick={() => setRoadAction('straight')}
                        >
                          ▲ Recto ({currentCase.roadTestConfig.speedKmh} km/h)
                        </button>
                        <button
                          type="button"
                          className={`ws-drive-btn ${roadAction === 'right' ? 'active' : ''}`}
                          onClick={() => setRoadAction('right')}
                        >
                          Doblar Derecha ▶
                        </button>
                        <button
                          type="button"
                          className={`ws-drive-btn brake ${roadAction === 'brake' ? 'active' : ''}`}
                          onClick={() => setRoadAction('brake')}
                        >
                          Frenar Firme
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: EVIDENCE NOTEBOOK + FINAL VERDICT */}
            <aside className="workshop-right">
              <div className="ws-notebook">
                <div className="ws-notebook-head">
                  <span><Stethoscope size={14} /> Libreta de Evidencia ({findings.length})</span>
                  <small>Inspecciona antes de dictaminar</small>
                </div>

                {findings.length === 0 ? (
                  <div className="ws-empty-clues">
                    Haz clic en los pines del capó, conecta el escáner OBD-II o sal a prueba de ruta para reunir pruebas reales antes de firmar la orden.
                  </div>
                ) : (
                  <ul className="ws-clues-list">
                    {findings.map((f) => (
                      <li key={f.id} className={`ws-clue-item sev-${f.severity}`}>
                        {f.partPhoto && <img src={f.partPhoto} alt="" className="ws-clue-thumb" />}
                        <div>
                          <strong>{f.findingTitle}</strong>
                          <p>{f.findingText}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* VERDICT SECTION */}
              <div className="ws-verdict-box">
                <div className="ws-notebook-head">
                  <span><ShieldCheck size={14} /> Emitir Dictamen Honesto</span>
                  <small>Elige la reparación real</small>
                </div>

                {!selectedVerdict ? (
                  <div className="ws-verdict-list">
                    {currentCase.verdicts.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        className="ws-verdict-btn"
                        onClick={() => handleVerdict(v)}
                      >
                        <span className="ws-verdict-title">{v.title}</span>
                        <span className="ws-verdict-price">
                          <DollarSign size={12} /> {v.price === 0 ? '$0' : `$${v.price}`}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className={`ws-result-stamp outcome-${selectedVerdict.outcome}`}>
                    <div className="ws-stamp-header">
                      {selectedVerdict.outcome === 'correct' ? (
                        <CheckCircle2 size={20} />
                      ) : (
                        <ShieldAlert size={20} />
                      )}
                      <strong>
                        {selectedVerdict.outcome === 'correct'
                          ? '¡DIAGNÓSTICO HONESTO VERIFICADO!'
                          : selectedVerdict.outcome === 'scam'
                            ? '¡ALERTA: SOBRE-REPARACIÓN / ESTAFA!'
                            : 'DIAGNÓSTICO INCORRECTO'}
                      </strong>
                    </div>
                    <p>{selectedVerdict.summary}</p>
                    <div className="ws-result-deltas">
                      <span>
                        Caja:{' '}
                        <strong style={{ color: selectedVerdict.cashDelta >= 0 ? '#5AC48D' : '#F04E32' }}>
                          {selectedVerdict.cashDelta >= 0 ? `+$${selectedVerdict.cashDelta}` : `-$${Math.abs(selectedVerdict.cashDelta)}`}
                        </strong>
                      </span>
                      <span>
                        Reputación:{' '}
                        <strong style={{ color: selectedVerdict.repDelta >= 0 ? '#4BA3DF' : '#F04E32' }}>
                          {selectedVerdict.repDelta >= 0 ? `+${selectedVerdict.repDelta}%` : `${selectedVerdict.repDelta}%`}
                        </strong>
                      </span>
                      {selectedVerdict.scamSaved > 0 && (
                        <span>
                          Ahorrado al cliente: <strong style={{ color: '#E0A33A' }}>${selectedVerdict.scamSaved}</strong>
                        </span>
                      )}
                    </div>
                    <button type="button" className="parking-next-btn" style={{ width: '100%', marginTop: 10 }} onClick={goNextCase}>
                      {caseIdx < WORKSHOP_CASES.length - 1
                        ? `Siguiente Cliente (${WORKSHOP_CASES[caseIdx + 1].number}/05) →`
                        : 'Ver Reporte Final del Turno →'}
                    </button>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
