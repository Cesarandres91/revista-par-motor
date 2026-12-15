import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  FileCheck2,
  Gauge,
  HelpCircle,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stamp,
  Stethoscope,
  Wrench,
} from 'lucide-react';
import { workshopAudio } from '../../utils/workshopAudio';

const TOOL_SFX_MAP = {
  flashlight: 'flashlight',
  dipstick_fluids: 'dipstick',
  multimeter: 'multimeter',
  obd_basic: 'obd',
  obd_pro: 'obd',
  smoke_machine: 'smoke',
  co2_tester: 'co2',
  lift_stands: 'lift',
  torque_micrometer: 'torque',
};

const WRONG_TOOL_QUIPS = {
  flashlight: '“¿Con la linterna sola? Sirve para ver grietas o fugas visuales, no para medir. Cambia de herramienta en el carro.”',
  dipstick_fluids: '“La varilla y probador de fluidos son para aceite, refrigerante o DOT 4. Equipa el instrumento adecuado en tu carro.”',
  multimeter: '“El multímetro mide voltios, caída de masa, ohmios y consumo en mA; aquí necesitas otra herramienta del carro.”',
  obd_basic: '“El escáner lee códigos y sensores vía puerto DLC, no mide físicamente esta pieza. Elige otra herramienta.”',
  obd_pro: '“El escáner Pro CAN es para telemetría y módulos, no para esta comprobación directa. Cambia de herramienta.”',
  smoke_machine: '“La máquina de humo detecta fugas de vacío o admisión; aquí toca usar otra herramienta del carrito.”',
  co2_tester: '“El test químico de CO₂ va sobre el vaso/radiador para buscar gases de culata, no en este punto.”',
  lift_stands: '“Las torres y gato sirven para revisar chasis, holguras de ruedas y tren delantero bajo el auto.”',
  torque_micrometer: '“El micrómetro y torquímetro miden alabeo, espesor y par mecánico; prueba con otra herramienta aquí.”',
};

const WORKSHOP_REFERENCE_MANUAL = [
  {
    id: 'elec',
    title: '⚡ Eléctrico 12V & Masas',
    items: [
      ['Batería en reposo (OFF)', '12.4 – 12.7 V (< 12.0 V = descargada)'],
      ['Voltaje en arranque (crank)', '≥ 9.6 V (si cae < 9 V, revisar batería o masa)'],
      ['Alternador cargando (RUN)', '13.8 – 14.4 V'],
      ['Caída de tensión en masa', '≤ 0.2 V (si > 0.5 V = trenza o borne sulfatado)'],
      ['Consumo parásito (dormido)', '≤ 40 mA (0.04 A) tras 15 min cerrado'],
    ],
  },
  {
    id: 'obd',
    title: '💨 Inyección, Vacío & Turbo (OBD-II)',
    items: [
      ['STFT / LTFT sano', '-8% a +8%'],
      ['Fuga de vacío clásica', 'STFT > +15% en ralentí y baja cerca de 0% en crucero'],
      ['Turbo (Boost real vs. pedido)', 'Tolerancia ±0.15 bar (P0299 = pérdida de presión)'],
      ['Monitores OBD "NOT READY"', 'Alerta: borraron fallas recién antes de vender el auto'],
    ],
  },
  {
    id: 'thermal',
    title: '🌡️ Térmico, Culata & Fluidos',
    items: [
      ['Temperatura de servicio', '88 – 95 °C (¡NUNCA abrir tapa presurizada > 60 °C!)'],
      ['Test químico CO₂', 'AZUL = sano · AMARILLO/VERDE = gases de culata'],
      ['Condensación vs. Culata', 'Vapor tenue en frío (< 10 °C) sin bajar nivel = normal'],
      ['Frenos DOT 4 (humedad)', '> 3% agua = ebullición baja (Vapor Lock / pedal largo)'],
    ],
  },
  {
    id: 'chassis',
    title: '🛞 Sensores, Chasis & Rodamientos',
    items: [
      ['Sensor CKP inductivo', '500 – 1.200 Ω (OL en caliente = bobina abierta)'],
      ['Sensor ABS de rueda (WSS)', '0.8 – 2.0 kΩ (viruta metálica = lectura falsa)'],
      ['Rodamiento en curva', 'Zumba al doblar IZQUIERDA → falla rueda DERECHA'],
      ['Vibración solo al frenar', 'Discos alabeados (> 0.05 mm runout en micrómetro)'],
    ],
  },
];

function computeInitialTimeBudget(caseData, isGuided, extraTimePerk) {
  const ptsCost = (caseData.inspectionPoints || []).reduce((sum, p) => sum + (p.timeCost || 5), 0);
  const tightBase = Math.max(
    24,
    Math.min(
      38,
      Math.round(ptsCost * 0.82 + (caseData.obdConfig ? 5 : 0) + (caseData.roadTestConfig ? 7 : 0)),
    ),
  );
  const modeBase = isGuided ? Math.min(46, tightBase + 8) : tightBase;
  return modeBase + extraTimePerk;
}

/**
 * In Mecánico & Maestro Solo, trims long parenthetical/explanatory spoilers from verdict buttons
 * so the player selects the concrete workshop action rather than the longest explanation.
 */
function formatVerdictOptionLabel(title, isGuided) {
  if (isGuided || !title) return title;
  let clean = title.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const dashIdx = clean.indexOf(' — ');
  if (dashIdx >= 16) clean = clean.slice(0, dashIdx).trim();
  const colonIdx = clean.indexOf(': ');
  if (colonIdx >= 18 && clean.length - colonIdx > 22) clean = clean.slice(0, colonIdx).trim();
  return clean || title;
}

function getProbeKind(toolId) {
  if (toolId === 'multimeter') return 'multimeter';
  if (toolId === 'co2_tester') return 'co2';
  if (toolId === 'smoke_machine') return 'smoke';
  if (toolId === 'dipstick_fluids') return 'fluid';
  if (toolId === 'torque_micrometer') return 'micrometer';
  if (toolId === 'obd_basic' || toolId === 'obd_pro') return 'obd';
  return 'visual';
}

export default function WorkbenchDiagnosticStage({
  currentCase,
  dayNumber = 1,
  tierInfo = null,
  toolsCatalog = [],
  ownedTools = [],
  ownedUpgrades = [],
  unlockedPerks = [],
  receptionNote = null,
  animeBays = {},
  toolSprites = {},
  mentorSprites = {},
  clientSprites = {},
  mentorLevel = 'guided',
  onOpenMarket,
  onOpenAcademyModule,
  onSafetyIncident,
  onOvertimeCharge,
  onVerdictResolved,
  onProceedAfterVerdict,
}) {
  const isGuided = mentorLevel === 'guided';
  const hasCoffeeBar = ownedUpgrades.includes('upgrade_coffee_bar');
  const hasLedBay = ownedUpgrades.includes('upgrade_led_bay');
  const hasFastLift = ownedUpgrades.includes('upgrade_fast_lift');
  const hasTougeNeon = ownedUpgrades.includes('upgrade_touge_neon');

  const extraTimePerk = (unlockedPerks.includes('perk_load_master') ? 5 : 0) + (hasCoffeeBar ? 6 : 0);
  const hasThermalEye = unlockedPerks.includes('perk_thermal_eye');
  const hasChassisPerk = unlockedPerks.includes('perk_chassis_pilot');
  const hasCanAnalyst = unlockedPerks.includes('perk_can_analyst');
  const hasTribologyBonus = unlockedPerks.includes('perk_tribology_shield');
  const hasOhmSpeed = unlockedPerks.includes('perk_ohm_detective');

  const initialTimeBudget = useMemo(
    () => computeInitialTimeBudget(currentCase, isGuided, extraTimePerk),
    [currentCase, isGuided, extraTimePerk],
  );

  const [ignition, setIgnition] = useState('OFF'); // 'OFF' | 'ON' | 'RUN'
  const [activeTab, setActiveTab] = useState('bay'); // 'bay' | 'obd' | 'road'
  const [equippedTool, setEquippedTool] = useState('flashlight');
  const [showRealPhoto, setShowRealPhoto] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);

  const [timeLeft, setTimeLeft] = useState(initialTimeBudget);
  const [overtimeFees, setOvertimeFees] = useState(0);
  const [inspectedIds, setInspectedIds] = useState([]);
  const [selectedProofIds, setSelectedProofIds] = useState([]);
  const [lastFinding, setLastFinding] = useState(null);
  const [activeFx, setActiveFx] = useState(null);
  const [liveProbe, setLiveProbe] = useState(null); // { id, kind, toolId, label, value, severity, settled }
  const [toastMsg, setToastMsg] = useState(null);

  // OBD & Road Test interactive state
  const [obdConnected, setObdConnected] = useState(false);
  const [obdThrottle, setObdThrottle] = useState(15);
  const [roadUnlocked, setRoadUnlocked] = useState(false);
  const [roadAction, setRoadAction] = useState('straight');
  const [roadTestedActions, setRoadTestedActions] = useState([]);

  // Mentor Kenji hints
  const [hintTier, setHintTier] = useState(mentorLevel === 'guided' || hasCanAnalyst ? 1 : 0);
  const [mentorMood, setMentorMood] = useState('idle');

  // 2-step Papers, Please Official Stamp Ritual
  const [draftVerdictId, setDraftVerdictId] = useState(null);
  const [resolvedResult, setResolvedResult] = useState(null);

  useEffect(() => {
    setIgnition('OFF');
    setActiveTab('bay');
    setEquippedTool('flashlight');
    setShowRealPhoto(false);
    setManualOpen(false);
    setTimeLeft(initialTimeBudget);
    setOvertimeFees(0);
    setInspectedIds([]);
    setSelectedProofIds(isGuided && receptionNote ? ['driving-reception-clue'] : []);
    setLastFinding(null);
    setActiveFx(null);
    setLiveProbe(null);
    setToastMsg(null);
    setObdConnected(false);
    setObdThrottle(15);
    setRoadUnlocked(false);
    setRoadAction('straight');
    setRoadTestedActions([]);
    setHintTier(mentorLevel === 'guided' || hasCanAnalyst ? 1 : 0);
    setMentorMood('idle');
    setDraftVerdictId(null);
    setResolvedResult(null);
    workshopAudio.silenceEngine();
    return () => {
      workshopAudio.silenceEngine();
    };
  }, [currentCase, initialTimeBudget, isGuided, mentorLevel, hasCanAnalyst, receptionNote]);

  // Live Engine & Road Test Sound Synthesis
  useEffect(() => {
    if (resolvedResult) {
      workshopAudio.silenceEngine();
      return;
    }

    if (activeTab === 'road' && roadUnlocked && currentCase.roadTestConfig) {
      const fault = currentCase.roadTestConfig.fault;
      const isBearing = fault === 'right-bearing';
      const latLoad = roadAction === 'left' ? 0.95 : roadAction === 'right' ? 0.08 : 0.35;
      const rpm = roadAction === 'brake' ? 1550 : 2750;
      workshopAudio.updateEngine({
        rpm,
        throttle: roadAction === 'brake' ? 0.05 : 0.45,
        ignitionState: 'RUN',
        faultEffect: isBearing ? 'bearing-hum' : 'normal',
        lateralLoad: latLoad,
        tireScrub: !isBearing && roadAction === 'brake' ? 0.72 : 0.05,
      });
      return;
    }

    if (ignition === 'OFF') {
      workshopAudio.updateEngine({ rpm: 0, throttle: 0, ignitionState: 'OFF' });
    } else if (ignition === 'ON') {
      workshopAudio.updateEngine({ rpm: 0, throttle: 0, ignitionState: 'ON' });
    } else if (ignition === 'RUN') {
      const mod = currentCase.parkingMod;
      const faultEffect =
        mod === 'idleJitter'
          ? 'rough-idle'
          : currentCase.obdConfig?.faultType === 'vacuum'
            ? 'vacuum-whistle'
            : 'normal';
      const rpm = activeTab === 'obd' ? 700 + (obdThrottle / 100) * 3100 : 760;
      workshopAudio.updateEngine({
        rpm,
        throttle: activeTab === 'obd' ? obdThrottle / 100 : 0.16,
        ignitionState: 'RUN',
        faultEffect,
      });
    }
  }, [ignition, activeTab, roadUnlocked, roadAction, obdThrottle, currentCase, resolvedResult]);

  const consumeTimeOrOvertime = (cost) => {
    if (timeLeft >= cost) {
      setTimeLeft((t) => t - cost);
      return false;
    }
    // Overtime penalty ($15 delay cost) so the clock has real Papers, Please teeth without soft-locking!
    setTimeLeft(0);
    setOvertimeFees((f) => f + 15);
    onOvertimeCharge?.(15);
    return true;
  };

  const handleIgnitionChange = (nextIgn) => {
    if (resolvedResult || nextIgn === ignition) return;
    if (nextIgn === 'ON') {
      workshopAudio.playToolSfx('ignition_on');
    } else if (nextIgn === 'RUN') {
      workshopAudio.playToolSfx('crank_start');
    } else {
      workshopAudio.playToolSfx('flashlight');
    }
    setIgnition(nextIgn);
  };

  const getEffectiveTimeCost = (pt, toolUsed) => {
    let cost = pt.timeCost || 5;
    if (hasOhmSpeed && toolUsed === 'multimeter') cost = Math.min(cost, 3);
    if (hasThermalEye && (toolUsed === 'dipstick_fluids' || toolUsed === 'co2_tester')) {
      cost = Math.max(2, cost - 2);
    }
    if ((hasChassisPerk || hasFastLift) && toolUsed === 'lift_stands') {
      cost = Math.max(2, cost - 3);
    }
    if (hasLedBay) {
      cost = Math.max(2, cost - 1);
    }
    return cost;
  };

  const handleInspectPoint = (pt) => {
    if (resolvedResult) return;
    if (inspectedIds.includes(pt.id)) {
      setLastFinding(pt);
      return;
    }

    const accepted = pt.acceptedTools || [pt.requiredTool];
    let toolToUse = null;
    if (accepted.includes(equippedTool) && ownedTools.includes(equippedTool)) {
      toolToUse = equippedTool;
    } else {
      const ownedMatch = accepted.find((tId) => ownedTools.includes(tId));
      if (ownedMatch) {
        if (isGuided) {
          // In Novato Guiado, Maestro Kenji hands you the right tool automatically
          toolToUse = ownedMatch;
          setEquippedTool(ownedMatch);
        } else {
          // In Mecánico & Maestro Solo, the player must pick the right tool from the cart!
          workshopAudio.playVoiceBlip('mentor');
          setMentorMood('point');
          const equippedObj = toolsCatalog.find((t) => t.id === equippedTool);
          setToastMsg({
            kind: 'warn',
            text:
              WRONG_TOOL_QUIPS[equippedTool] ||
              `Maestro Kenji: «${equippedObj?.shortName || equippedTool} no sirve para este punto. Equipa la herramienta adecuada en tu carro.»`,
          });
          return;
        }
      }
    }

    if (!toolToUse) {
      const neededTool = toolsCatalog.find((t) => t.id === pt.requiredTool);
      workshopAudio.playVoiceBlip('alert');
      setMentorMood('point');
      setToastMsg({
        kind: 'warn',
        text: `Este atajo forense usa "${neededTool?.name || pt.requiredTool}". Puedes comprarla en el Mercado o resolver el caso con tus herramientas base.`,
        showMarketBtn: true,
      });
      return;
    }

    // Flexible ignition check supporting 'ON_OR_RUN' & arrays, never suggesting turning key ON/RUN into a danger trap!
    const allowedIgn = Array.isArray(pt.requiredIgnition)
      ? pt.requiredIgnition
      : pt.requiredIgnition === 'ON_OR_RUN'
        ? ['ON', 'RUN']
        : [pt.requiredIgnition];

    if (pt.requiredIgnition && pt.requiredIgnition !== 'ANY' && !allowedIgn.includes(ignition)) {
      workshopAudio.playVoiceBlip('mentor');
      setMentorMood('warn');
      setToastMsg({
        kind: 'warn',
        text:
          pt.wrongIgnitionHint ||
          `Para esta prueba gira primero la llave a ${allowedIgn[0] === 'OFF' ? '0 · OFF' : allowedIgn[0] === 'ON' ? 'II · CONTACTO' : 'III · MARCHA'}.`,
        suggestIgnition: pt.danger ? null : allowedIgn[0],
      });
      return;
    }

    const cost = getEffectiveTimeCost(pt, toolToUse);
    const wentOvertime = consumeTimeOrOvertime(cost);
    setInspectedIds((prev) => [...prev, pt.id]);
    setLastFinding(pt);

    if (pt.isKeyEvidence && isGuided) {
      setSelectedProofIds((prev) => (prev.includes(pt.id) ? prev : [...prev, pt.id]));
    }

    setActiveFx({
      x: pt.x,
      y: pt.y,
      toolId: toolToUse,
      value: pt.measurementValue || pt.findingTitle,
    });
    setTimeout(() => {
      setActiveFx((cur) => (cur?.x === pt.x && cur?.y === pt.y ? null : cur));
    }, 2400);

    // Interactive animated micro-probe widget for real instruments (Multimeter, CO2, Smoke, Fluids, Micrometer)
    const probeKind = getProbeKind(toolToUse);
    if (!pt.danger && probeKind !== 'visual') {
      const probeId = `${pt.id}-${Date.now()}`;
      setLiveProbe({
        id: probeId,
        kind: probeKind,
        toolId: toolToUse,
        label: pt.label,
        value: pt.measurementValue || pt.findingTitle,
        severity: pt.severity || 'info',
        settled: false,
      });
      setTimeout(() => {
        setLiveProbe((cur) => (cur?.id === probeId ? { ...cur, settled: true } : cur));
      }, 720);
      setTimeout(() => {
        setLiveProbe((cur) => (cur?.id === probeId ? null : cur));
      }, 2700);
    }

    if (pt.danger) {
      workshopAudio.playParkBeep(true);
      setMentorMood('warn');
      setToastMsg({
        kind: 'danger',
        text: `${pt.findingTitle} — ${pt.findingText} (-$${pt.safetyPenaltyCash || 80} / -${pt.safetyPenaltyRep || 20}% Rep)`,
      });
      onSafetyIncident?.(pt.safetyPenaltyCash || 80, pt.safetyPenaltyRep || 20);
    } else {
      workshopAudio.playToolSfx(TOOL_SFX_MAP[toolToUse] || 'ratchet');
      setMentorMood(pt.severity === 'bad' ? 'point' : 'idle');
      setToastMsg({
        kind: wentOvertime ? 'warn' : 'info',
        text: `${wentOvertime ? '[HORA EXTRA -$15] ' : ''}${pt.findingTitle}: ${pt.measurementValue || 'Registrado'}`,
      });
    }
  };

  const handleConnectObdBench = () => {
    if (obdConnected || resolvedResult) return;
    if (ignition === 'OFF') {
      workshopAudio.playVoiceBlip('mentor');
      setMentorMood('warn');
      setToastMsg({
        kind: 'warn',
        text: 'El conector OBD-II requiere alimentación: gira la llave a II · CONTACTO o III · MARCHA.',
        suggestIgnition: 'ON',
      });
      return;
    }
    const cost = ownedTools.includes('obd_pro') ? 4 : 7;
    consumeTimeOrOvertime(cost);
    setObdConnected(true);
    const obdEv = {
      id: 'obd-bench-clue',
      findingTitle: `Banco OBD-II: ${currentCase.obdConfig.dtc}`,
      measurementValue: currentCase.obdConfig.monitorsDetail,
      findingText: ownedTools.includes('obd_pro')
        ? currentCase.obdConfig.proLiveStream?.canModules || currentCase.obdConfig.hint
        : currentCase.obdConfig.basicReadout,
      severity: currentCase.obdConfig.monitorsReady ? 'warn' : 'bad',
      partPhoto: '/parts/sonda-lambda.jpg',
      isKeyEvidence: true,
    };
    setLastFinding(obdEv);
    if (isGuided) {
      setSelectedProofIds((prev) => (prev.includes('obd-bench-clue') ? prev : [...prev, 'obd-bench-clue']));
    }
    workshopAudio.playToolSfx('obd');
  };

  const handleStartRoadTest = () => {
    if (roadUnlocked || resolvedResult) return;
    const cost = Math.max(6, (hasChassisPerk ? 9 : 12) - (hasFastLift ? 3 : 0));
    consumeTimeOrOvertime(cost);
    setRoadUnlocked(true);
    setIgnition('RUN');
    setRoadTestedActions(isGuided ? ['straight', 'left'] : ['straight']);
    if (isGuided) {
      setSelectedProofIds((prev) => (prev.includes('road-bench-clue') ? prev : [...prev, 'road-bench-clue']));
    }
    workshopAudio.playToolSfx('crank_start');
  };

  const handleSelectRoadAction = (act) => {
    setRoadAction(act);
    setRoadTestedActions((prev) => (prev.includes(act) ? prev : [...prev, act]));
  };

  const roadRevealed = isGuided || roadTestedActions.length >= 2;

  const collectedEvidence = useMemo(() => {
    const list = [];
    if (receptionNote) {
      list.push({
        id: 'driving-reception-clue',
        findingTitle: 'Sensación al Estacionar en Recepción',
        measurementValue: 'Observación dinámica en patio',
        findingText: receptionNote,
        severity: 'warn',
        isKeyEvidence: false,
      });
    }
    inspectedIds.forEach((id) => {
      const pt = currentCase.inspectionPoints.find((p) => p.id === id);
      if (pt) list.push(pt);
    });
    if (obdConnected && currentCase.obdConfig) {
      list.push({
        id: 'obd-bench-clue',
        findingTitle: `Banco OBD-II: ${currentCase.obdConfig.dtc}`,
        measurementValue: currentCase.obdConfig.monitorsDetail,
        findingText: ownedTools.includes('obd_pro')
          ? currentCase.obdConfig.proLiveStream?.canModules || currentCase.obdConfig.hint
          : currentCase.obdConfig.basicReadout,
        severity: currentCase.obdConfig.monitorsReady ? 'warn' : 'bad',
        partPhoto: '/parts/sonda-lambda.jpg',
        isKeyEvidence: true,
        isProShortcut: ownedTools.includes('obd_pro'),
      });
    }
    if (roadUnlocked && roadRevealed && currentCase.roadTestConfig) {
      list.push({
        id: 'road-bench-clue',
        findingTitle: `Prueba de Ruta (${currentCase.roadTestConfig.speedKmh} km/h)`,
        measurementValue:
          currentCase.roadTestConfig.fault === 'right-bearing'
            ? 'Zumbido máximo al doblar a la IZQUIERDA'
            : 'Síntoma dinámico verificado en asfalto',
        findingText:
          currentCase.roadTestConfig.observations?.[roadAction] || currentCase.roadTestConfig.desc,
        severity: 'bad',
        partPhoto: '/parts/rodamiento-maza.jpg',
        isKeyEvidence: true,
      });
    }
    return list;
  }, [currentCase, inspectedIds, obdConnected, roadUnlocked, roadRevealed, roadAction, ownedTools, receptionNote]);

  const realMeasurementsCount = collectedEvidence.filter(
    (e) => e.id !== 'driving-reception-clue' && !e.danger,
  ).length;

  const toggleProofSelection = (evId) => {
    if (resolvedResult) return;
    setSelectedProofIds((prev) =>
      prev.includes(evId) ? prev.filter((x) => x !== evId) : [...prev, evId],
    );
  };

  const handleSelectDraftVerdict = (verdict) => {
    if (resolvedResult) return;
    setDraftVerdictId(verdict.id);
    workshopAudio.playToolSfx('flashlight');
    workshopAudio.setSceneMusic('verdict');
  };

  // Issue final Papers, Please verdict stamp!
  const handleConfirmOfficialStamp = () => {
    if (resolvedResult || !draftVerdictId) return;
    const verdict = currentCase.verdicts.find((v) => v.id === draftVerdictId);
    if (!verdict) return;

    const isCorrect = verdict.outcome === 'correct';
    const isScam = verdict.outcome === 'scam';
    const caughtBySmartClient = Boolean(isScam && currentCase.isSmartClient);
    const blindGuess = realMeasurementsCount === 0;

    const attachedKeyEv = collectedEvidence.filter(
      (e) => e.isKeyEvidence && selectedProofIds.includes(e.id),
    );
    const keyProofsAttached = attachedKeyEv.length;
    const hasProForensic = attachedKeyEv.some((e) => e.isProShortcut);

    const evidenceBonus = isCorrect && !blindGuess && keyProofsAttached >= 2 ? 25 : 0;
    const proForensicBonus = isCorrect && !blindGuess && hasProForensic ? 15 : 0;
    const speedThreshold = Math.max(8, Math.round(initialTimeBudget * 0.35));
    const speedBonus = isCorrect && !blindGuess && timeLeft >= speedThreshold ? 20 : 0;
    const tribologyBonus = isCorrect && !blindGuess && hasTribologyBonus ? 20 : 0;
    const baseWorkshopProfit = verdict.workshopProfit || 140;
    const liftProfitBonus = isCorrect && !blindGuess && hasFastLift ? Math.round(baseWorkshopProfit * 0.1) : 0;
    const neonPrestigeBonus = isCorrect && !blindGuess && hasTougeNeon ? 20 : 0;
    const upgradeBonus = liftProfitBonus + neonPrestigeBonus;

    let totalCashDelta = 0;
    let pendingChargeback = 0;
    let repDelta = verdict.repDelta || (isCorrect ? 15 : isScam ? -28 : -16);

    if (isCorrect) {
      totalCashDelta =
        baseWorkshopProfit +
        evidenceBonus +
        proForensicBonus +
        speedBonus +
        tribologyBonus +
        upgradeBonus;
      if (blindGuess) {
        // Blind lucky guess without measuring anything under the hood!
        repDelta = Math.max(-5, repDelta - 14);
      }
    } else if (caughtBySmartClient) {
      // Smart client catches scam immediately at the counter!
      totalCashDelta = verdict.cashPenalty ?? -80;
    } else if (isScam) {
      // True Papers, Please moral temptation: scamming a trusting client brings dirty cash TODAY (+$220),
      // BUT tanks reputation (-28%) AND queues a heavy $260 warranty/audit chargeback on the Day Ledger!
      totalCashDelta = 220;
      pendingChargeback = 260;
    } else {
      totalCashDelta = verdict.cashPenalty ?? verdict.workshopProfit ?? -120;
    }

    const scamSaved = isCorrect ? verdict.scamSaved || 0 : 0;

    if (isCorrect) {
      workshopAudio.playStamp('honest');
      setMentorMood('proud');
    } else if (caughtBySmartClient || isScam) {
      workshopAudio.playStamp('scam_caught');
      setMentorMood('warn');
    } else {
      workshopAudio.playStamp('wrong');
      setMentorMood('warn');
    }

    const resObj = {
      verdict,
      isCorrect,
      isScam,
      caughtBySmartClient,
      blindGuess,
      totalCashDelta,
      pendingChargeback,
      evidenceBonus: evidenceBonus + proForensicBonus,
      speedBonus,
      tribologyBonus,
      keyProofsAttached,
      repDelta,
      scamSaved,
    };

    setResolvedResult(resObj);
    onVerdictResolved?.(resObj);
  };

  const animeBayImg =
    animeBays[currentCase.bayType] || currentCase.bayImage || '/media/volvo-motor.jpg';
  const displayBayImg = showRealPhoto ? currentCase.bayImage : animeBayImg;
  const clientPortrait =
    clientSprites[currentCase.clientId] ||
    clientSprites[currentCase.clientFallbackId] ||
    '/media/volvo-perfil.jpg';
  const mentorPortrait =
    mentorSprites[mentorMood] || mentorSprites.idle || '/media/volvo-perfil.jpg';

  const dashLights = currentCase.dashboardLights?.[ignition] || {};
  const ownsObdPro = ownedTools.includes('obd_pro');

  const liveObdStream = useMemo(() => {
    const cfg = currentCase.obdConfig;
    if (!cfg) return null;
    const idle = cfg.proLiveStream?.idle || { rpm: 720, mafGs: 3.1, stftPct: 1.2, afr: 14.7 };
    const cruise = cfg.proLiveStream?.cruise60 || { rpm: 2500, mafGs: 24.5, stftPct: 1.0, afr: 14.7 };
    const ratio = Math.max(0, Math.min(1, (obdThrottle - 15) / 75));
    const lerp = (a, b) => Number((a + (b - a) * ratio).toFixed(1));
    return {
      rpm: Math.round(lerp(idle.rpm || 720, cruise.rpm || 2600)),
      mafGs: lerp(idle.mafGs ?? 3.1, cruise.mafGs ?? 25.0),
      stftPct: lerp(idle.stftPct ?? 0.8, cruise.stftPct ?? 0.8),
      afr: lerp(idle.afr ?? 14.7, cruise.afr ?? 14.7),
      extraNote:
        ratio > 0.35
          ? cruise.misfires || cruise.absSpeeds || cfg.proLiveStream?.canModules
          : idle.misfires || idle.absSpeeds || cfg.proLiveStream?.canModules,
    };
  }, [currentCase.obdConfig, obdThrottle]);

  const draftVerdictObj = currentCase.verdicts.find((v) => v.id === draftVerdictId) || null;

  return (
    <div className="wb-stage-root">
      {/* TOP INSTRUMENT & IGNITION SWITCH STRIP */}
      <div className="wb-instrument-bar">
        <div className="wb-car-badge">
          <span className="wb-case-num">ORDEN #{currentCase.number}</span>
          <div>
            <strong>{currentCase.vehicleName}</strong>
            <small>{currentCase.tag}</small>
          </div>
        </div>

        <div className="wb-dash-cluster" aria-label="Testigos del tablero">
          <span className={`dash-lamp ${dashLights.checkEngine ? 'lit amber' : ''}`}>CHECK</span>
          <span className={`dash-lamp ${dashLights.battery ? 'lit red' : ''}`}>BAT</span>
          <span className={`dash-lamp ${dashLights.oil ? 'lit red' : ''}`}>OIL</span>
          <span className={`dash-lamp ${dashLights.temp ? 'lit red' : ''}`}>TEMP</span>
          <span className={`dash-lamp ${dashLights.abs ? 'lit amber' : ''}`}>ABS</span>
          <span className={`dash-lamp ${dashLights.brake ? 'lit red' : ''}`}>BRAKE</span>
        </div>

        <div className="wb-ignition-box" role="group" aria-label="Llave de contacto">
          <span className="ign-label">
            <KeyRound size={13} /> LLAVE:
          </span>
          {['OFF', 'ON', 'RUN'].map((st) => (
            <button
              key={st}
              type="button"
              className={`ign-btn ${ignition === st ? `active state-${st}` : ''}`}
              onClick={() => handleIgnitionChange(st)}
            >
              {st === 'OFF' ? '0 · OFF' : st === 'ON' ? 'II · CONTACTO' : 'III · MARCHA'}
            </button>
          ))}
        </div>

        <div className="wb-bar-right-cluster">
          <button
            type="button"
            className={`wb-manual-toggle-btn ${manualOpen ? 'active' : ''}`}
            onClick={() => {
              setManualOpen((o) => !o);
              workshopAudio.playToolSfx('flashlight');
            }}
            title="Abrir Manual de Valores Normales (12V, STFT, CO₂, sensores)"
          >
            <BookOpen size={13} /> {manualOpen ? 'Cerrar Manual' : 'Manual Valores'}
          </button>

          <div className={`wb-timer-pill ${timeLeft <= 10 ? 'urgent' : ''}`}>
            <Clock size={14} />
            <span>
              {timeLeft > 0 ? (
                <>
                  TIEMPO: <strong>{timeLeft}m</strong>
                </>
              ) : (
                <>
                  HORAS EXTRA: <strong>-${overtimeFees}</strong>
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* PAPERS, PLEASE POCKET REFERENCE MANUAL (NORMAL WORKSHOP SPECS) */}
      {manualOpen && (
        <section className="wb-reference-manual" aria-label="Manual de Valores Normales de Taller">
          <div className="wb-manual-header">
            <div>
              <strong>📖 LIBRETA DE VALORES NORMALES · REFERENCIA RÁPIDA DE TALLER</strong>
              <small>Compara tus mediciones reales contra norma para detectar estafas sin adivinar</small>
            </div>
            <button type="button" className="wb-manual-close" onClick={() => setManualOpen(false)}>
              Ocultar ✕
            </button>
          </div>
          <div className="wb-manual-grid">
            {WORKSHOP_REFERENCE_MANUAL.map((sec) => (
              <div key={sec.id} className="wb-manual-card">
                <h4>{sec.title}</h4>
                <ul>
                  {sec.items.map(([k, v]) => (
                    <li key={k}>
                      <span>{k}:</span> <strong>{v}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* MAIN 2-COLUMN WORKBENCH GRID */}
      <div className="wb-main-grid">
        {/* LEFT COLUMN: TOOL CART + 2D ANIME ENGINE BAY / OBD / ROAD TEST */}
        <div className="wb-left-col">
          <div className="wb-toolcart-strip">
            <div className="wb-toolcart-head">
              <span>
                <Wrench size={13} />{' '}
                {isGuided
                  ? 'TU CARRITO DE HERRAMIENTAS (Elige o toca un punto del vano):'
                  : 'MODO OFICIO · Selecciona la herramienta correcta antes de medir:'}
              </span>
              <button type="button" className="wb-market-shortcut" onClick={onOpenMarket}>
                <ShoppingBag size={12} /> Mercado Pro (+{toolsCatalog.length - ownedTools.length})
              </button>
            </div>

            <div className="wb-tools-row" role="radiogroup" aria-label="Herramientas disponibles">
              {toolsCatalog.map((tool) => {
                const owned = ownedTools.includes(tool.id) || tool.starter;
                const active = equippedTool === tool.id;
                const sprite = toolSprites[tool.id];
                return (
                  <button
                    key={tool.id}
                    type="button"
                    className={`wb-tool-slot ${active ? 'active' : ''} ${owned ? 'owned' : 'locked'}`}
                    onClick={() => {
                      if (owned) {
                        setEquippedTool(tool.id);
                        workshopAudio.playToolSfx(TOOL_SFX_MAP[tool.id] || 'ratchet');
                        if (
                          tool.id.startsWith('obd') &&
                          !currentCase.obdConfig &&
                          currentCase.obdUnsupportedReason
                        ) {
                          setToastMsg({
                            kind: 'info',
                            text: currentCase.obdUnsupportedReason,
                          });
                        }
                      } else {
                        onOpenMarket?.();
                      }
                    }}
                    title={`${tool.name}: ${tool.shortDesc}`}
                  >
                    <div className="wb-tool-icon-wrap">
                      {sprite ? <img src={sprite} alt={tool.shortName} /> : <Wrench size={20} />}
                      {!owned && (
                        <span className="wb-tool-lock">
                          <Lock size={10} /> ${tool.price}
                        </span>
                      )}
                    </div>
                    <span className="wb-tool-name">{tool.shortName || tool.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="wb-stage-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'bay'}
              className={`wb-tab-btn ${activeTab === 'bay' ? 'active' : ''}`}
              onClick={() => setActiveTab('bay')}
            >
              <Wrench size={14} /> 1. Bajo el Capó / Foso 2D Anime
            </button>
            {currentCase.obdConfig && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'obd'}
                className={`wb-tab-btn ${activeTab === 'obd' ? 'active' : ''}`}
                onClick={() => setActiveTab('obd')}
              >
                <Activity size={14} /> 2. Banco OBD-II {ownsObdPro ? 'PRO CAN' : 'Básico'} {obdConnected ? '✓' : ''}
              </button>
            )}
            {currentCase.roadTestConfig && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'road'}
                className={`wb-tab-btn ${activeTab === 'road' ? 'active' : ''}`}
                onClick={() => setActiveTab('road')}
              >
                <Gauge size={14} /> {currentCase.obdConfig ? '3.' : '2.'} Prueba Dinámica en Ruta {roadUnlocked ? '✓' : ''}
              </button>
            )}

            {activeTab === 'bay' && (
              <button
                type="button"
                className={`wb-photo-toggle ${showRealPhoto ? 'active' : ''}`}
                onClick={() => setShowRealPhoto((v) => !v)}
                title="Comparar ilustración 2D Anime Initial D con la fotografía real"
              >
                <Camera size={13} /> {showRealPhoto ? 'Volver a Vista 2D Anime' : 'Comparar Foto Real'}
              </button>
            )}
          </div>

          {toastMsg && (
            <div className={`wb-toast-banner kind-${toastMsg.kind}`} role="status">
              {toastMsg.kind === 'danger' ? <AlertOctagon size={16} /> : <AlertTriangle size={16} />}
              <span>{toastMsg.text}</span>
              {toastMsg.suggestIgnition && ignition !== toastMsg.suggestIgnition && (
                <button
                  type="button"
                  className="wb-toast-cta"
                  onClick={() => {
                    handleIgnitionChange(toastMsg.suggestIgnition);
                    setToastMsg(null);
                  }}
                >
                  Poner llave en {toastMsg.suggestIgnition} →
                </button>
              )}
              {toastMsg.showMarketBtn && (
                <button type="button" className="wb-toast-cta" onClick={onOpenMarket}>
                  Abrir Mercado →
                </button>
              )}
            </div>
          )}

          {/* TAB 1: INTERACTIVE 2D ANIME ENGINE BAY (16:9 EXACT MATCH) */}
          {activeTab === 'bay' && (
            <div className="wb-bay-card">
              <div
                className={`wb-bay-viewport ${ignition === 'RUN' ? 'engine-running' : ''} ${
                  ignition === 'RUN' && currentCase.parkingMod === 'idleJitter' ? 'engine-rough' : ''
                }`}
              >
                <img src={displayBayImg} alt={currentCase.vehicleName} className="wb-bay-illustration" />

                {!showRealPhoto &&
                  currentCase.inspectionPoints.map((pt, idx) => {
                    const done = inspectedIds.includes(pt.id);
                    const accepted = pt.acceptedTools || [pt.requiredTool];
                    // Never highlight danger traps in inviting yellow pulse; only highlight matching tool in Novato Guiado!
                    const matchesEquipped = isGuided && !pt.danger && accepted.includes(equippedTool);
                    const playerOwnsAny = accepted.some((t) => ownedTools.includes(t));
                    const showDangerSkull = (hasThermalEye || hasLedBay || isGuided) && pt.danger && !done;

                    return (
                      <button
                        key={pt.id}
                        type="button"
                        className={`wb-hotspot-pin ${done ? `done sev-${pt.severity}` : ''} ${
                          !done && matchesEquipped ? 'tool-match' : ''
                        } ${!done && !playerOwnsAny ? 'pro-locked' : ''} ${showDangerSkull ? 'danger-warn' : ''}`}
                        style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                        onClick={() => handleInspectPoint(pt)}
                        title={
                          isGuided
                            ? `${pt.label} (${pt.requiredIgnition && pt.requiredIgnition !== 'ANY' ? `Llave ${pt.requiredIgnition} · ` : ''}-${pt.timeCost}m)`
                            : `${pt.label} (-${pt.timeCost}m)`
                        }
                      >
                        {done
                          ? pt.severity === 'ok'
                            ? '✓'
                            : pt.severity === 'danger'
                              ? '✕'
                              : '!'
                          : showDangerSkull
                            ? '⚠'
                            : idx + 1}
                      </button>
                    );
                  })}

                {activeFx && !liveProbe && (
                  <div
                    className="wb-tool-fx-pop"
                    style={{ left: `${Math.min(82, Math.max(18, activeFx.x))}%`, top: `${Math.max(18, activeFx.y)}%` }}
                  >
                    {toolSprites[activeFx.toolId] && (
                      <img src={toolSprites[activeFx.toolId]} alt="" className="wb-fx-tool-img" />
                    )}
                    <div className="wb-fx-readout">
                      <small>MEDICIÓN EN VIVO</small>
                      <strong>{activeFx.value}</strong>
                    </div>
                  </div>
                )}

                {/* LIVE INTERACTIVE INSTRUMENT MICRO-PROBE (Multimeter LCD / CO2 Chemical Shift / Smoke PSI / Fluid Meter) */}
                {liveProbe && (
                  <div
                    className={`wb-live-probe-card kind-${liveProbe.kind} sev-${liveProbe.severity} ${liveProbe.settled ? 'settled' : 'measuring'}`}
                    role="status"
                    onClick={() => setLiveProbe(null)}
                    title="Toca para cerrar"
                  >
                    <div className="wb-probe-head">
                      <span>
                        {liveProbe.kind === 'multimeter'
                          ? '⚡ MULTÍMETRO DIGITAL 12V'
                          : liveProbe.kind === 'co2'
                            ? '🧪 TEST QUÍMICO CO₂'
                            : liveProbe.kind === 'smoke'
                              ? '💨 MÁQUINA DE HUMO PSI'
                              : liveProbe.kind === 'micrometer'
                                ? '📏 RELOJ COMPARADOR / DOT4'
                                : liveProbe.kind === 'obd'
                                  ? '📡 INTERROGACIÓN OBD-II'
                                  : '🛢️ ANÁLISIS DE FLUIDOS'}
                      </span>
                      <small>{liveProbe.settled ? 'ESTABILIZADO ✓' : 'MIDIENDO...'}</small>
                    </div>

                    {liveProbe.kind === 'co2' ? (
                      <div className="wb-probe-co2-chamber">
                        <div className={`wb-co2-tube ${liveProbe.settled ? (liveProbe.severity === 'bad' ? 'shifted-bad' : 'stayed-ok') : 'base-blue'}`}>
                          <span className="co2-bubble b1" />
                          <span className="co2-bubble b2" />
                          <span className="co2-bubble b3" />
                        </div>
                        <div className="wb-probe-lcd-col">
                          <small>{liveProbe.label}</small>
                          <strong className="wb-probe-val">
                            {liveProbe.settled ? liveProbe.value : 'Burbujas pasando por reactivo azul...'}
                          </strong>
                        </div>
                      </div>
                    ) : (
                      <div className="wb-probe-meter-body">
                        <div className="wb-probe-lcd-screen">
                          <small>{liveProbe.label}</small>
                          <strong className="wb-probe-val">
                            {liveProbe.settled
                              ? liveProbe.value
                              : liveProbe.kind === 'multimeter'
                                ? '12.48 V → ...'
                                : liveProbe.kind === 'smoke'
                                  ? '0.8 PSI → presurizando...'
                                  : 'Leyendo sonda...'}
                          </strong>
                          <div className="wb-probe-bar-track">
                            <span
                              className={`wb-probe-bar-fill ${liveProbe.settled ? `sev-${liveProbe.severity}` : 'sweeping'}`}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* IMMEDIATE LAST-FINDING CARD RIGHT BELOW THE BAY (ZERO SCROLL ON MOBILE!) */}
              {lastFinding && (
                <div className={`wb-last-finding-card sev-${lastFinding.severity}`}>
                  {lastFinding.partPhoto && (
                    <img src={lastFinding.partPhoto} alt="" className="wb-lf-thumb" />
                  )}
                  <div className="wb-lf-body">
                    <small style={{ display: 'block', fontFamily: 'JetBrains Mono, monospace', fontSize: 9.5, fontWeight: 800, color: '#4FD1FF', marginBottom: 2 }}>
                      ÚLTIMA MEDICIÓN REGISTRADA
                    </small>
                    <div className="wb-lf-head">
                      <strong>{lastFinding.findingTitle}</strong>
                      {lastFinding.measurementValue && <em>{lastFinding.measurementValue}</em>}
                    </div>
                    <p>{lastFinding.findingText}</p>
                  </div>
                </div>
              )}

              <div className="wb-points-grid">
                {currentCase.inspectionPoints.map((pt, idx) => {
                  const done = inspectedIds.includes(pt.id);
                  const accepted = pt.acceptedTools || [pt.requiredTool];
                  const playerOwnsAny = accepted.some((t) => ownedTools.includes(t));
                  const reqToolObj = toolsCatalog.find((t) => t.id === pt.requiredTool);
                  const showDangerWarn = (hasThermalEye || hasLedBay || isGuided) && pt.danger && !done;

                  return (
                    <button
                      key={pt.id}
                      type="button"
                      disabled={Boolean(resolvedResult)}
                      className={`wb-point-btn ${done ? `done sev-${pt.severity}` : ''} ${
                        !playerOwnsAny ? 'locked' : ''
                      }`}
                      onClick={() => handleInspectPoint(pt)}
                    >
                      <div className="wb-point-btn-top">
                        <span className="wb-pt-num">#{idx + 1}</span>
                        {isGuided ? (
                          <span className="wb-pt-tool-tag">
                            {!playerOwnsAny && <Lock size={10} />} {reqToolObj?.shortName || pt.requiredTool}
                            {pt.requiredIgnition && pt.requiredIgnition !== 'ANY'
                              ? ` · ${pt.requiredIgnition === 'ON_OR_RUN' ? 'ON/RUN' : pt.requiredIgnition}`
                              : ''}
                          </span>
                        ) : (
                          <span className="wb-pt-tool-tag oficio-tag">
                            {!playerOwnsAny ? (
                              <>
                                <Lock size={10} /> Equipo Pro
                              </>
                            ) : done ? (
                              '✓ Medido'
                            ) : (
                              'Elegir herramienta'
                            )}
                          </span>
                        )}
                        <em className="wb-pt-cost">{done ? 'Ver nota' : `-${pt.timeCost}m`}</em>
                      </div>
                      <strong className="wb-pt-label">
                        {showDangerWarn ? '⚠ [RIESGO SEGURIDAD] ' : ''}
                        {pt.label}
                      </strong>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: OBD-II & CAN-BUS LIVE DATA BENCH */}
          {activeTab === 'obd' && currentCase.obdConfig && (
            <div className="wb-obd-bench">
              {!obdConnected ? (
                <div className="wb-bench-unlock">
                  <Activity size={34} />
                  <h4>
                    Conectar {ownsObdPro ? 'Escáner Pro CAN-Bus Bidireccional' : 'Lector OBD-II Básico'} al Puerto DLC
                  </h4>
                  <p>
                    Recuerda poner la llave en <strong>II · CONTACTO</strong> o <strong>III · MARCHA</strong> antes de interrogar la ECU.
                  </p>
                  <button type="button" className="anime-btn-primary" onClick={handleConnectObdBench}>
                    Enchufar al Conector de 16 Pines (-{ownsObdPro ? 4 : 7} min)
                  </button>
                </div>
              ) : (
                <div className="wb-obd-screen">
                  <div className="wb-obd-header">
                    <span>PROTOCOLO: ISO 15765-4 CAN (11 bit · 500 kbps)</span>
                    <span className={currentCase.obdConfig.monitorsReady ? 'mon-ok' : 'mon-bad'}>
                      {currentCase.obdConfig.monitorsDetail}
                    </span>
                  </div>

                  <div className="wb-obd-dtc-banner">
                    <AlertTriangle size={18} />
                    <div>
                      <small>MEMORIA DTC (MODO $03)</small>
                      <strong>{currentCase.obdConfig.dtc}</strong>
                    </div>
                  </div>

                  {ownsObdPro && liveObdStream ? (
                    <div className="wb-obd-pro-telemetry">
                      <div className="wb-obd-gauges">
                        <div className="wb-gauge-box">
                          <small>RPM MOTOR</small>
                          <strong>{ignition === 'RUN' ? liveObdStream.rpm : 0}</strong>
                        </div>
                        <div className="wb-gauge-box">
                          <small>FLUJO MAF</small>
                          <strong>{ignition === 'RUN' ? `${liveObdStream.mafGs} g/s` : '0.0 g/s'}</strong>
                        </div>
                        <div className="wb-gauge-box">
                          <small>FUEL TRIM (STFT)</small>
                          <strong
                            style={{
                              color: Math.abs(liveObdStream.stftPct) > 10 ? '#FF5A45' : '#4CD98B',
                            }}
                          >
                            {ignition === 'RUN'
                              ? `${liveObdStream.stftPct >= 0 ? '+' : ''}${liveObdStream.stftPct}%`
                              : '--'}
                          </strong>
                        </div>
                        <div className="wb-gauge-box">
                          <small>MEZCLA AFR</small>
                          <strong>{ignition === 'RUN' ? `${liveObdStream.afr}:1` : '--'}</strong>
                        </div>
                      </div>

                      <div className="wb-throttle-box">
                        <label htmlFor="wb-obd-thr">
                          Acelerador / Velocidad en Vivo ({obdThrottle}%): prueba entre ralentí/baja vel. (15%) y carga/crucero (85%)
                          {ignition !== 'RUN' && ' — ¡Enciende el motor en III · MARCHA para flujo real!'}
                        </label>
                        <input
                          id="wb-obd-thr"
                          type="range"
                          min={15}
                          max={90}
                          step={5}
                          value={obdThrottle}
                          onChange={(e) => setObdThrottle(Number(e.target.value))}
                        />
                      </div>

                      {liveObdStream.extraNote && (
                        <div className="wb-can-trace-box">
                          <small>TELEMETRÍA MULTIMÓDULO CAN / MODO $06</small>
                          <strong>{liveObdStream.extraNote}</strong>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="wb-obd-basic-upsell">
                      <p>{currentCase.obdConfig.basicReadout}</p>
                      <button type="button" className="anime-btn-accent" onClick={onOpenMarket}>
                        <ShoppingBag size={14} /> Mejorar a Escáner Pro CAN en el Mercado para ver ondas y STFT en vivo
                      </button>
                    </div>
                  )}

                  <p className="wb-obd-hint-foot">{currentCase.obdConfig.hint}</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DYNAMIC ROAD TEST */}
          {activeTab === 'road' && currentCase.roadTestConfig && (
            <div className="wb-road-bench">
              {!roadUnlocked ? (
                <div className="wb-bench-unlock">
                  <Gauge size={34} />
                  <h4>Salir a Prueba Dinámica ({currentCase.roadTestConfig.speedKmh} km/h)</h4>
                  <p>{currentCase.roadTestConfig.desc}</p>
                  <button type="button" className="anime-btn-primary" onClick={handleStartRoadTest}>
                    Salir a Asfalto (-{Math.max(6, (hasChassisPerk ? 9 : 12) - (hasFastLift ? 3 : 0))} min)
                  </button>
                </div>
              ) : (
                <div className="wb-road-active">
                  <div className="wb-road-hud">
                    <span>
                      VELOCIDAD:{' '}
                      <strong>
                        {roadAction === 'brake'
                          ? `${currentCase.roadTestConfig.speedKmh} → 0 km/h`
                          : `${currentCase.roadTestConfig.speedKmh} km/h`}
                      </strong>
                    </span>
                    <span>
                      TRANSFERENCIA DE PESO:{' '}
                      <strong>
                        {roadAction === 'left'
                          ? 'CARGA SOBRE RUEDAS DERECHAS →'
                          : roadAction === 'right'
                            ? '← CARGA SOBRE RUEDAS IZQUIERDAS'
                            : roadAction === 'brake'
                              ? 'CARGA MÁXIMA EN FRENADA ▲'
                              : 'EQUILIBRADA 50/50'}
                      </strong>
                    </span>
                  </div>

                  <div className="wb-road-observation">
                    {roadRevealed ? (
                      <strong>
                        {currentCase.roadTestConfig.observations?.[roadAction] ||
                          currentCase.roadTestConfig.desc}
                      </strong>
                    ) : (
                      <div className="wb-road-listen-prompt">
                        <strong>
                          🎧 Escucha el sonido real en vivo y compara al menos 2 maniobras distintas ({roadTestedActions.length}/2)
                        </strong>
                        <small>
                          Prueba <strong>Curva Izquierda</strong> vs. <strong>Curva Derecha</strong> o <strong>Frenada</strong>: notarás el cambio acústico antes de anotar la observación escrita.
                        </small>
                      </div>
                    )}
                  </div>

                  <div className="wb-road-btns">
                    <button
                      type="button"
                      className={`wb-drive-btn ${roadAction === 'left' ? 'active' : ''}`}
                      onClick={() => handleSelectRoadAction('left')}
                    >
                      ◀ Curva Izquierda (Carga Der.) {roadTestedActions.includes('left') ? '✓' : ''}
                    </button>
                    <button
                      type="button"
                      className={`wb-drive-btn ${roadAction === 'straight' ? 'active' : ''}`}
                      onClick={() => handleSelectRoadAction('straight')}
                    >
                      ▲ Recta ({currentCase.roadTestConfig.speedKmh} km/h) {roadTestedActions.includes('straight') ? '✓' : ''}
                    </button>
                    <button
                      type="button"
                      className={`wb-drive-btn ${roadAction === 'right' ? 'active' : ''}`}
                      onClick={() => handleSelectRoadAction('right')}
                    >
                      Curva Derecha (Carga Izq.) ▶ {roadTestedActions.includes('right') ? '✓' : ''}
                    </button>
                    <button
                      type="button"
                      className={`wb-drive-btn brake ${roadAction === 'brake' ? 'active' : ''}`}
                      onClick={() => handleSelectRoadAction('brake')}
                    >
                      ■ Frenada Firme {roadTestedActions.includes('brake') ? '✓' : ''}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: PAPERS, PLEASE CLIENT WORK ORDER + MENTOR KENJI + EVIDENCE + VERDICT */}
        <aside className="wb-right-col">
          <div className="pp-client-dossier">
            <div className="pp-client-portrait-wrap">
              <img src={clientPortrait} alt={currentCase.clientName} className="pp-client-portrait anime-breathe" />
              {currentCase.isSmartClient && (
                <span className="pp-smart-badge" title="Este cliente investiga y exige argumentos reales: no tolera cuentos ni estafas">
                  <Eye size={11} /> Ojo Crítico
                </span>
              )}
            </div>

            <div className="pp-client-speech">
              <div className="pp-ticket-meta">
                <span>
                  DÍA {dayNumber} · {currentCase.timeOfDay}
                  {tierInfo ? ` · ${tierInfo.label}` : ''}
                </span>
                <strong>{currentCase.title}</strong>
              </div>
              <h3>{currentCase.clientName}</h3>
              {currentCase.clientProfile && <small className="pp-client-role">{currentCase.clientProfile}</small>}
              <p className="pp-quote">{currentCase.clientQuote}</p>
              <div className="pp-other-quote">
                <AlertTriangle size={13} />
                <span>
                  Cotización sospechosa de otro taller: <strong>${currentCase.otherShopQuote?.toLocaleString('es-419')}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* COMPANION MENTOR KENJI PANEL + DIRECT LINK TO STUDY MODULE */}
          <div className={`pp-mentor-panel mood-${mentorMood}`}>
            <img src={mentorPortrait} alt="Maestro Kenji" className="pp-mentor-avatar" />
            <div className="pp-mentor-copy">
              <div className="pp-mentor-head">
                <strong>
                  <HelpCircle size={13} /> Maestro Kenji
                </strong>
                <div className="pp-hint-steps">
                  {[
                    { tier: 1, label: '1. Pista' },
                    { tier: 2, label: '2. Método' },
                    { tier: 3, label: '3. Física' },
                  ].map((h) => (
                    <button
                      key={h.tier}
                      type="button"
                      className={`pp-hint-pill ${hintTier === h.tier ? 'active' : ''}`}
                      onClick={() => {
                        setHintTier(h.tier);
                        setMentorMood('point');
                        workshopAudio.playVoiceBlip('mentor');
                      }}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>
              <p>
                {hintTier === 0
                  ? '“Toca ‘1. Pista’ o ‘2. Método’ si necesitas saber qué herramienta y llave usar, o abre el Manual de este sistema.”'
                  : hintTier === 1
                    ? currentCase.mentorHints?.nudge
                    : hintTier === 2
                      ? currentCase.mentorHints?.method
                      : currentCase.mentorHints?.deep}
              </p>
              {currentCase.realDiagnosisReport?.studyModuleId && (
                <button
                  type="button"
                  className="pp-study-inline-btn"
                  onClick={() => onOpenAcademyModule?.(currentCase.realDiagnosisReport.studyModuleId)}
                >
                  <BookOpen size={12} /> Consultar Manual Teórico de este Sistema →
                </button>
              )}
            </div>
          </div>

          {/* EVIDENCE CLIPBOARD */}
          <div className="pp-evidence-clipboard">
            <div className="pp-section-head">
              <span>
                <Stethoscope size={14} /> Evidencias Medidas ({collectedEvidence.length})
              </span>
              <small>
                {isGuided
                  ? `Adjuntadas: ${selectedProofIds.length} (≥2 clave = +$25)`
                  : `Tilda tus pruebas: ${selectedProofIds.length} marcadas (+$25)`}
              </small>
            </div>

            {collectedEvidence.length === 0 ? (
              <div className="pp-empty-evidence">
                Mide en el vano 2D anime, el puerto OBD-II o la prueba de ruta antes de sellar la orden.
              </div>
            ) : (
              <ul className="pp-evidence-list">
                {collectedEvidence.map((ev) => {
                  const checked = selectedProofIds.includes(ev.id);
                  return (
                    <li
                      key={ev.id}
                      className={`pp-ev-row sev-${ev.severity} ${checked ? 'attached' : ''}`}
                      onClick={() => toggleProofSelection(ev.id)}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleProofSelection(ev.id)}
                        aria-label={`Adjuntar evidencia ${ev.findingTitle}`}
                      />
                      {ev.partPhoto && <img src={ev.partPhoto} alt="" className="pp-ev-thumb" />}
                      <div className="pp-ev-body">
                        <div className="pp-ev-title-line">
                          <strong>{ev.findingTitle}</strong>
                          {ev.measurementValue && <em>{ev.measurementValue}</em>}
                        </div>
                        <p>{ev.findingText}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 2-STEP OFFICIAL VERDICT STAMP DESK */}
          <div className="pp-verdict-desk">
            <div className="pp-section-head">
              <span>
                <FileCheck2 size={14} /> 1. Redactar y Sellar Orden de Trabajo
              </span>
              <small>Elige dictamen y estampa tu firma</small>
            </div>

            <div className="pp-verdict-options">
              {currentCase.verdicts.map((v) => {
                const isDraft = draftVerdictId === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={Boolean(resolvedResult)}
                    className={`pp-verdict-choice ${isDraft ? 'draft-selected' : ''}`}
                    onClick={() => handleSelectDraftVerdict(v)}
                  >
                    <span className="pp-v-title">{formatVerdictOptionLabel(v.title, isGuided)}</span>
                    <span className="pp-v-price">
                      <DollarSign size={12} />
                      {v.price}
                    </span>
                  </button>
                );
              })}
            </div>

            {draftVerdictObj && !resolvedResult && (
              <div className="pp-stamp-confirm-bar">
                {realMeasurementsCount === 0 && (
                  <div className="pp-blind-warning">
                    <AlertTriangle size={14} />
                    <span>
                      ¡No tomaste mediciones bajo el capó! Firmar a ciegas penaliza reputación y anula bonos de evidencia.
                    </span>
                  </div>
                )}
                {!isGuided && realMeasurementsCount > 0 && selectedProofIds.length === 0 && (
                  <div className="pp-proof-reminder">
                    <FileCheck2 size={14} />
                    <span>
                      Modo Oficio: marca arriba en <strong>Evidencias Medidas</strong> las pruebas que respaldan tu sello para cobrar el bono (+$25).
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  className="anime-btn-primary pp-official-stamp-btn"
                  onClick={handleConfirmOfficialStamp}
                >
                  <Stamp size={16} /> ESTAMPAR SELLO OFICIAL (${draftVerdictObj.price})
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* ==================== MANDATORY RESOLUTION & REAL DIAGNOSIS EDUCATIONAL MODAL ==================== */}
      {resolvedResult && (
        <div className="anime-modal-backdrop verdict-debrief-backdrop" role="dialog" aria-modal="true">
          <div
            className={`anime-modal-window debrief-window outcome-${
              resolvedResult.isCorrect
                ? 'correct'
                : resolvedResult.caughtBySmartClient
                  ? 'smart-caught'
                  : 'failed'
            }`}
          >
            <div className="debrief-stamp-banner">
              {resolvedResult.isCorrect ? (
                <>
                  <CheckCircle2 size={28} />
                  <div>
                    <span className="stamp-kicker">SELLO OFICIAL · TALLER ANTI-ESTAFAS</span>
                    <h2>
                      {resolvedResult.blindGuess
                        ? 'ACERTASTE DE SUERTE, PERO SIN MEDIR PRUEBAS'
                        : '¡DIAGNÓSTICO HONESTO VERIFICADO!'}
                    </h2>
                  </div>
                </>
              ) : resolvedResult.caughtBySmartClient ? (
                <>
                  <AlertOctagon size={30} />
                  <div>
                    <span className="stamp-kicker">¡ALERTA ROJA! INTENTO DE ESTAFA DESCUBIERTO</span>
                    <h2>¡CLIENTE INTELIGENTE TE PILLÓ EN EL MOSTRADOR!</h2>
                  </div>
                </>
              ) : resolvedResult.isScam ? (
                <>
                  <ShieldAlert size={28} />
                  <div>
                    <span className="stamp-kicker">DINERO SUCIO COBRADO · RECLAMO EN CAMINO</span>
                    <h2>SOBRE-REPARACIÓN ABUSIVA — CONTRA-CARGO AL CIERRE</h2>
                  </div>
                </>
              ) : (
                <>
                  <AlertTriangle size={28} />
                  <div>
                    <span className="stamp-kicker">GARANTÍA DE TALLER · FALLA NO RESUELTA</span>
                    <h2>DIAGNÓSTICO INCORRECTO — INFORME TÉCNICO REAL</h2>
                  </div>
                </>
              )}
            </div>

            <div className="debrief-body">
              <div className="debrief-client-reaction">
                <img src={clientPortrait} alt={currentCase.clientName} />
                <div>
                  <strong>Reacción de {currentCase.clientName}:</strong>
                  <p>
                    {resolvedResult.caughtBySmartClient
                      ? resolvedResult.verdict.smartClientReaction
                      : resolvedResult.verdict.clientReaction || resolvedResult.verdict.summary}
                  </p>
                </div>
              </div>

              <div className="debrief-deltas-strip">
                <div className="delta-box">
                  <small>Caja Hoy</small>
                  <strong style={{ color: resolvedResult.totalCashDelta >= 0 ? '#4CD98B' : '#FF5A45' }}>
                    {resolvedResult.totalCashDelta >= 0
                      ? `+$${resolvedResult.totalCashDelta}`
                      : `-$${Math.abs(resolvedResult.totalCashDelta)}`}
                  </strong>
                  {resolvedResult.evidenceBonus > 0 && (
                    <em>+${resolvedResult.evidenceBonus} bono por pruebas científicas</em>
                  )}
                  {resolvedResult.pendingChargeback > 0 && (
                    <em style={{ color: '#FF7A66' }}>
                      ⚠ Contra-cargo de -${resolvedResult.pendingChargeback} al cierre del día
                    </em>
                  )}
                </div>

                <div className="delta-box">
                  <small>Reputación Boca a Boca</small>
                  <strong style={{ color: resolvedResult.repDelta >= 0 ? '#4FD1FF' : '#FF5A45' }}>
                    {resolvedResult.repDelta >= 0 ? `+${resolvedResult.repDelta}%` : `${resolvedResult.repDelta}%`}
                  </strong>
                </div>

                <div className="delta-box">
                  <small>Estafa Evitada al Conductor</small>
                  <strong style={{ color: '#F2B824' }}>${resolvedResult.scamSaved.toLocaleString('es-419')}</strong>
                </div>
              </div>

              {currentCase.realDiagnosisReport && (
                <div className={`real-diagnosis-card ${!resolvedResult.isCorrect ? 'mandatory-alert' : ''}`}>
                  <div className="real-diag-head">
                    <ShieldCheck size={18} />
                    <h3>
                      {resolvedResult.isCorrect
                        ? 'Resumen Científico del Caso Resuelto'
                        : 'AVISO DEL DIAGNÓSTICO REAL — ¿Qué tenía realmente el vehículo?'}
                    </h3>
                  </div>

                  <div className="real-diag-grid">
                    <div>
                      <small>CAUSA RAÍZ VERDADERA</small>
                      <p>{currentCase.realDiagnosisReport.trueCause}</p>
                    </div>
                    <div>
                      <small>MEDICIÓN EXACTA QUE LO DEMUESTRA</small>
                      <p>{currentCase.realDiagnosisReport.keyProof}</p>
                    </div>
                    {!resolvedResult.isCorrect && (
                      <div className="span-2">
                        <small>POR QUÉ FALLÓ TU DICTAMEN</small>
                        <p>{currentCase.realDiagnosisReport.whyWrongFails}</p>
                      </div>
                    )}
                    <div className="span-2 real-life-tip">
                      <Sparkles size={15} />
                      <p>
                        <strong>Consejo para la vida real:</strong> {currentCase.realDiagnosisReport.realLifeLesson}
                      </p>
                    </div>
                  </div>

                  {currentCase.realDiagnosisReport.studyModuleId && (
                    <button
                      type="button"
                      className="anime-btn-ghost study-jump-btn"
                      onClick={() => onOpenAcademyModule?.(currentCase.realDiagnosisReport.studyModuleId)}
                    >
                      <BookOpen size={15} /> Estudiar este sistema en la Academia del Taller →
                    </button>
                  )}
                </div>
              )}
            </div>

            <footer className="debrief-footer">
              <button
                type="button"
                className="anime-btn-primary debrief-continue-btn"
                onClick={() => onProceedAfterVerdict?.(resolvedResult)}
              >
                {!resolvedResult.isCorrect
                  ? 'Registrar Aprendizaje y Pasar al Siguiente Turno →'
                  : currentCase.isNightTouge
                    ? '¡Salir a Probar el Auto en el Tramo Nocturno Touge! →'
                    : 'Entregar Vehículo Reparado al Cliente →'}
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
