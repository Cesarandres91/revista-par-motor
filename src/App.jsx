import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Car,
  FastForward,
  Flame,
  Flag,
  GraduationCap,
  Moon,
  Play,
  RotateCcw,
  ShoppingBag,
  Swords,
  Wind,
  Wrench,
  XCircle,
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
  STUDY_MODULES,
  TOOLS_CATALOG,
  WORKSHOP_PARKING_SLOTS,
  WORKSHOP_UPGRADES_CATALOG,
} from './data/gameCampaignData';
import { EXTRA_VEHICLE_CASES } from './data/extraVehicleCases';
import RadioTougeWidget from './components/game/RadioTougeWidget';
import WorkshopParkingStage from './components/game/WorkshopParkingStage';
import WorkbenchDiagnosticStage from './components/game/WorkbenchDiagnosticStage';
import ToolMarketModal from './components/game/ToolMarketModal';
import StudyAcademyModal from './components/game/StudyAcademyModal';
import ProjectGarageModal from './components/game/ProjectGarageModal';
import PilotAcademyStage from './components/game/PilotAcademyStage';
import {
  DEFAULT_GARAGE_STATE,
  DEFAULT_VISUAL_SPEC,
  FINE_TUNE_DEFAULTS,
  PROJECT_CARS,
  normalizeGarageState,
} from './data/projectGarageData';
import { TOUGE_RIVALS } from './data/tougeRivalsData';
import { DRIFT_TRACKS, TOUGE_TRACKS } from './data/tougeTracksData';
import { getTodayDateKey } from './utils/tougeGhostCodec';
import { workshopAudio } from './utils/workshopAudio';

const SAVE_KEY = 'par_motor_anime_game_v2';
const CASES_PER_DAY = 3;
const FREE_REJECTS_PER_DAY = 1;
const EXTRA_REJECT_REP_PENALTY = 4;

// Complete 33-case fleet (10 original flagship cases + 23 diverse everyday, turbo, hybrid, 4x4 & sport cars)
const ALL_CASES = [...CAMPAIGN_CASES, ...EXTRA_VEHICLE_CASES];
const CASE_BY_ID = Object.fromEntries(ALL_CASES.map((c) => [c.id, c]));
const STARTER_TOOL_IDS = TOOLS_CATALOG.filter((t) => t.starter).map((t) => t.id);

// 3-Tier learning curve keeping high brand/vehicle variety from Day 1
const TIER_1_FUNDAMENTALS = [
  'case-01-condensacion-volvo',
  'case-23-homocinetica-swift',
  'case-18-rele-bomba-v16',
  'case-27-tensor-correa-clio',
  'case-02-masa-arranque-volvo',
  'case-04-rodamiento-curva-mazda',
  'case-30-bujia-cable-ignicion-gol',
  'case-33-collarin-embrague-accent',
];

const TIER_2_ELECTRONICS_TURBO = [
  'case-11-iac-map-corsa',
  'case-19-electroventilador-accent',
  'case-03-vacio-p0171-mazda',
  'case-12-ckp-caliente-corolla',
  'case-13-diverter-boost-gti',
  'case-14-intercooler-diesel-hilux',
  'case-16-vtec-aceite-civic',
  'case-21-death-wobble-ranger',
  'case-20-correa-humeda-peugeot208',
  'case-06-consumo-parasitario-mazda',
  'case-08-misfire-cop-subida-mazda',
  'case-24-egr-hollin-l200',
  'case-29-alternador-diodo-yaris',
  'case-31-bomba-agua-sello-mazda',
];

const TIER_3_MASTER_ANTI_SCAM = [
  'case-15-prius-auxiliar-12v',
  'case-25-admision-ccv-bmwe36',
  'case-05-stromberg-pcv-m46-volvo',
  'case-17-culata-real-wrx',
  'case-07-precompra-antifraude-mazda',
  'case-22-esclavo-embrague-ae86',
  'case-09-falso-abs-viruta-mazda',
  'case-26-convergencia-miata',
  'case-28-rele-dme-porsche944',
  'case-32-disco-alabeado-vibracion-civic',
  'case-10-touge-nocturno-termostato-dot4',
];

const TIER_1_SET = new Set(TIER_1_FUNDAMENTALS);
const TIER_2_SET = new Set(TIER_2_ELECTRONICS_TURBO);

function getCaseTierInfo(caseId) {
  if (TIER_1_SET.has(caseId)) {
    return { tier: 1, label: 'NIVEL 1 · FUNDAMENTOS', color: '#4CD98B' };
  }
  if (TIER_2_SET.has(caseId)) {
    return { tier: 2, label: 'NIVEL 2 · ELECTRÓNICA & TURBO', color: '#4FD1FF' };
  }
  return { tier: 3, label: 'NIVEL 3 · MAESTRO ANTI-ESTAFAS', color: '#F2B824' };
}

function getDailyExpensesForDay(dayNum) {
  if (dayNum <= 1) return 120;
  if (dayNum === 2) return 160;
  if (dayNum === 3) return 210;
  return 260;
}

function shuffleSlice(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds a 3-Tier progressive Papers, Please arrival queue:
 * Tier 1 (Days 1–2): Fundamentals (visual, fluids, 12V, belts, chassis) with varied brands
 * Tier 2 (Days 3–6): OBD-II, STFT, sensors, turbo, diesel 4x4 & electrical drains
 * Tier 3 (Days 7–10): Hybrid, real head gasket, classics, pre-purchase & Night Touge finale
 */
function buildVariedInitialQueue() {
  const t1 = TIER_1_FUNDAMENTALS.filter((id) => Boolean(CASE_BY_ID[id]));
  const t2 = TIER_2_ELECTRONICS_TURBO.filter((id) => Boolean(CASE_BY_ID[id]));
  const t3 = TIER_3_MASTER_ANTI_SCAM.filter((id) => Boolean(CASE_BY_ID[id]));

  // Keep iconic opener (#1 Volvo) and epic Night Touge finale (#28), lightly vary middle of each tier
  const t1Ordered = t1.length > 1 ? [t1[0], ...shuffleSlice(t1.slice(1))] : t1;
  const t2Ordered = shuffleSlice(t2);
  const finaleId = 'case-10-touge-nocturno-termostato-dot4';
  const t3Body = shuffleSlice(t3.filter((id) => id !== finaleId));
  const t3Ordered = CASE_BY_ID[finaleId] ? [...t3Body, finaleId] : t3Body;

  const placed = new Set([...t1Ordered, ...t2Ordered, ...t3Ordered]);
  const extras = ALL_CASES.map((c) => c.id).filter((id) => !placed.has(id));

  return [...t1Ordered, ...t2Ordered, ...t3Ordered, ...extras];
}

function loadGameSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.caseQueue) || parsed.caseQueue.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function computeCareerRank(rep, honestCount, attendedCount, safetyIncidents) {
  const ratio = attendedCount > 0 ? honestCount / attendedCount : 0;
  if (ratio >= 0.85 && rep >= 88 && safetyIncidents === 0) {
    return {
      grade: 'S',
      title: 'Leyenda del Touge & Maestro Anti-Estafas',
      color: '#4CD98B',
      quote:
        '“Ni un solo cuento, ni un solo tornillo flojo. Tu taller es el santuario donde la física manda y nadie estafa a un conductor.”',
    };
  }
  if (ratio >= 0.68 && rep >= 68) {
    return {
      grade: 'A',
      title: 'Mecánico Jefe de Confianza',
      color: '#4FD1FF',
      quote:
        '“Mides antes de hablar y dominas desde un Corsa urbano o un Volvo clásico hasta turbos, híbridos y camionetas 4x4.”',
    };
  }
  if (ratio >= 0.48 && rep >= 45) {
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

  // Core game state
  const [stage, setStage] = useState(() => saved?.stage || 'title');
  // stages: 'title' | 'reception' | 'parking_in' | 'workbench' | 'parking_out' | 'day_ledger' | 'finale' | 'free_parking'
  const [caseQueue, setCaseQueue] = useState(() => {
    if (!saved?.caseQueue) return buildVariedInitialQueue();
    const solvedMap = saved.solvedCases || {};
    const inQueue = new Set(saved.caseQueue);
    const newlyAdded = ALL_CASES.map((c) => c.id).filter(
      (id) => !inQueue.has(id) && !solvedMap[id],
    );
    return newlyAdded.length ? [...saved.caseQueue, ...newlyAdded] : saved.caseQueue;
  });
  const [dayNumber, setDayNumber] = useState(() => saved?.dayNumber ?? 1);
  const [casesAttendedToday, setCasesAttendedToday] = useState(() => saved?.casesAttendedToday ?? 0);
  const [deferredCount, setDeferredCount] = useState(() => saved?.deferredCount ?? 0);
  const [freeRejectsUsedToday, setFreeRejectsUsedToday] = useState(() => saved?.freeRejectsUsedToday ?? 0);

  const [cash, setCash] = useState(() => saved?.cash ?? CAMPAIGN_CONFIG.startingCash);
  const [reputation, setReputation] = useState(() => saved?.reputation ?? CAMPAIGN_CONFIG.startingReputation);
  const [totalSaved, setTotalSaved] = useState(() => saved?.totalSaved ?? 0);
  const [ownedTools, setOwnedTools] = useState(() =>
    Array.from(new Set([...STARTER_TOOL_IDS, ...(saved?.ownedTools || [])])),
  );
  const [ownedUpgrades, setOwnedUpgrades] = useState(() => saved?.ownedUpgrades || []);
  const [completedModules, setCompletedModules] = useState(() => saved?.completedModules || []);
  const [completedMentorClasses, setCompletedMentorClasses] = useState(
    () => saved?.completedMentorClasses || [],
  );
  const [unlockedPerks, setUnlockedPerks] = useState(() => saved?.unlockedPerks || []);
  const [solvedCases, setSolvedCases] = useState(() => saved?.solvedCases || {});
  const [parkingStars, setParkingStars] = useState(() => saved?.parkingStars || {});
  const [curveStars, setCurveStars] = useState(() => saved?.curveStars || {});
  const [tougeStars, setTougeStars] = useState(() => saved?.tougeStars || {});
  const [dailyCompletedDates, setDailyCompletedDates] = useState(() => saved?.dailyCompletedDates || {});
  const [defeatedRivals, setDefeatedRivals] = useState(() => saved?.defeatedRivals || []);
  const [garageState, setGarageState] = useState(() => {
    const norm = normalizeGarageState(saved?.garageState);
    return {
      ...norm,
      unlockedUpgrades: saved?.garageState?.unlockedUpgrades || norm.upgrades || {},
    };
  });
  const [mentorLevel, setMentorLevel] = useState(() => saved?.mentorLevel || 'guided');
  const [safetyIncidents, setSafetyIncidents] = useState(() => saved?.safetyIncidents ?? 0);
  const [pendingChargebacks, setPendingChargebacks] = useState(() => saved?.pendingChargebacks ?? 0);

  // Per-case transient flow state
  const [receptionDrivingNote, setReceptionDrivingNote] = useState(null);
  const [dayShiftEarned, setDayShiftEarned] = useState(0);
  const [dayTipsEarned, setDayTipsEarned] = useState(0);
  const [declineToast, setDeclineToast] = useState(null);

  // Global modals & pilot sub-mode
  const [marketOpen, setMarketOpen] = useState(false);
  const [garageOpen, setGarageOpen] = useState(false);
  const [pilotInitMode, setPilotInitMode] = useState('licenses'); // 'licenses' | 'drift' | 'daily' | 'rivals'
  const [pilotReturnStage, setPilotReturnStage] = useState('title');
  const [academyModal, setAcademyModal] = useState({ open: false, moduleId: null, initialTab: null });

  const activeCaseId = caseQueue[0] || ALL_CASES[0].id;
  const currentCase = CASE_BY_ID[activeCaseId] || ALL_CASES[0];
  const currentTierInfo = getCaseTierInfo(currentCase.id);
  const currentDailyExpenses = getDailyExpensesForDay(dayNumber);
  const hasFreeRejectLeft = freeRejectsUsedToday < FREE_REJECTS_PER_DAY;
  const currentSlot =
    WORKSHOP_PARKING_SLOTS.find((s) => s.id === currentCase.parkingChallengeId) ||
    WORKSHOP_PARKING_SLOTS[0];
  const hasAckermannPerk = unlockedPerks.includes('perk_chassis_pilot');
  const hasValetUpgrade = ownedUpgrades.includes('upgrade_valet_helper');
  const hasTougeNeon = ownedUpgrades.includes('upgrade_touge_neon');

  const isDrivingMode =
    stage === 'parking_in' ||
    stage === 'parking_out' ||
    stage === 'free_parking' ||
    stage === 'pilot_academy';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  // Auto-save progression
  useEffect(() => {
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          stage: stage === 'free_parking' || stage === 'pilot_academy' ? pilotReturnStage || 'title' : stage,
          caseQueue,
          dayNumber,
          casesAttendedToday,
          deferredCount,
          freeRejectsUsedToday,
          cash,
          reputation,
          totalSaved,
          ownedTools,
          ownedUpgrades,
          completedModules,
          completedMentorClasses,
          unlockedPerks,
          solvedCases,
          parkingStars,
          curveStars,
          tougeStars,
          dailyCompletedDates,
          defeatedRivals,
          garageState,
          mentorLevel,
          safetyIncidents,
          pendingChargebacks,
        }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    stage,
    pilotReturnStage,
    caseQueue,
    dayNumber,
    casesAttendedToday,
    deferredCount,
    freeRejectsUsedToday,
    cash,
    reputation,
    totalSaved,
    ownedTools,
    ownedUpgrades,
    completedModules,
    completedMentorClasses,
    unlockedPerks,
    solvedCases,
    parkingStars,
    curveStars,
    tougeStars,
    dailyCompletedDates,
    defeatedRivals,
    garageState,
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
    if (marketOpen || garageOpen) {
      workshopAudio.setSceneMusic('market');
      return;
    }
    if (stage === 'pilot_academy') {
      workshopAudio.setSceneMusic('roadtest');
      return;
    }
    if (stage === 'title' || stage === 'finale') {
      workshopAudio.setSceneMusic('title');
    } else if (stage === 'reception' || stage === 'day_ledger') {
      workshopAudio.setSceneMusic('reception');
    } else if (isDrivingMode) {
      workshopAudio.setSceneMusic('parking');
    } else if (stage === 'workbench') {
      workshopAudio.setSceneMusic(currentCase.isNightTouge ? 'roadtest' : 'workbench');
    }
  }, [stage, isDrivingMode, marketOpen, garageOpen, academyModal.open, currentCase.isNightTouge]);

  const handleBuyTool = (toolId, cost) => {
    if (ownedTools.includes(toolId) || cash < cost) return;
    setCash((c) => Math.max(0, c - cost));
    setOwnedTools((prev) => [...prev, toolId]);
  };

  const handleBuyUpgrade = (upgradeId, cost) => {
    if (ownedUpgrades.includes(upgradeId) || cash < cost) return;
    setCash((c) => Math.max(0, c - cost));
    setOwnedUpgrades((prev) => [...prev, upgradeId]);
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

  const handleUpdateTougeStar = (trId, stars) => {
    setTougeStars((prev) => ({
      ...prev,
      [trId]: Math.max(prev[trId] || 0, stars),
    }));
  };

  const handleEarnTrackReward = (amount) => {
    if (amount > 0) {
      setCash((c) => c + amount);
    }
  };

  const handleMarkDailyCompleted = (dateKey, stars, elapsed) => {
    setDailyCompletedDates((prev) => ({
      ...prev,
      [dateKey]: { stars, elapsed },
    }));
  };

  const handleBuyProjectCar = (carId, price) => {
    if (garageState.ownedCars.includes(carId) || cash < price) return;
    setCash((c) => Math.max(0, c - price));
    setGarageState((prev) => ({
      ...prev,
      ownedCars: [...prev.ownedCars, carId],
      activeCarId: carId,
      upgrades: {
        ...prev.upgrades,
        [carId]: prev.upgrades?.[carId] || { tires: 0, brakes: 0, suspension: 0, power: 0, drivetrain: 0 },
      },
      unlockedUpgrades: {
        ...(prev.unlockedUpgrades || {}),
        [carId]: prev.unlockedUpgrades?.[carId] || { tires: 0, brakes: 0, suspension: 0, power: 0, drivetrain: 0 },
      },
      engineCharacters: {
        ...(prev.engineCharacters || {}),
        [carId]: prev.engineCharacters?.[carId] || 'balanced_oem',
      },
      unlockedCharacters: {
        ...(prev.unlockedCharacters || {}),
        [carId]: prev.unlockedCharacters?.[carId] || ['balanced_oem'],
      },
      setups: {
        ...prev.setups,
        [carId]: prev.setups?.[carId] || { balance: 'neutral', finalDrive: 'balanced', ...FINE_TUNE_DEFAULTS },
      },
      visuals: {
        ...(prev.visuals || {}),
        [carId]: prev.visuals?.[carId] || { ...DEFAULT_VISUAL_SPEC },
      },
      unlockedVisuals: {
        ...(prev.unlockedVisuals || {}),
        [carId]: prev.unlockedVisuals?.[carId] || [
          'paints:factory',
          'rims:oem',
          'calipers:silver',
          'headlights:warm_oem',
          'exhaustAero:oem',
        ],
      },
    }));
  };

  const handleSelectActiveCar = (carId) => {
    setGarageState((prev) =>
      prev.ownedCars.includes(carId) ? { ...prev, activeCarId: carId } : prev,
    );
  };

  const handleBuyOrEquipUpgrade = (carId, catId, level, cost) => {
    if (cost > 0 && cash < cost) return;
    if (cost > 0) setCash((c) => Math.max(0, c - cost));
    setGarageState((prev) => {
      const curUpg = prev.upgrades?.[carId] || { tires: 0, brakes: 0, suspension: 0, power: 0, drivetrain: 0 };
      const curUnl = prev.unlockedUpgrades?.[carId] || curUpg;
      return {
        ...prev,
        upgrades: {
          ...prev.upgrades,
          [carId]: { ...curUpg, [catId]: level },
        },
        unlockedUpgrades: {
          ...(prev.unlockedUpgrades || {}),
          [carId]: { ...curUnl, [catId]: Math.max(curUnl[catId] || 0, level) },
        },
      };
    });
  };

  const handleBuyOrEquipCharacter = (carId, charId, cost) => {
    if (cost > 0 && cash < cost) return;
    if (cost > 0) setCash((c) => Math.max(0, c - cost));
    setGarageState((prev) => {
      const curList = prev.unlockedCharacters?.[carId] || ['balanced_oem'];
      return {
        ...prev,
        engineCharacters: {
          ...(prev.engineCharacters || {}),
          [carId]: charId,
        },
        unlockedCharacters: {
          ...(prev.unlockedCharacters || {}),
          [carId]: Array.from(new Set([...curList, charId])),
        },
      };
    });
  };

  const handleUpdateCarSetup = (carId, setupKey, value) => {
    setGarageState((prev) => {
      const curSet = prev.setups?.[carId] || {
        balance: 'neutral',
        finalDrive: 'balanced',
        ...FINE_TUNE_DEFAULTS,
      };
      return {
        ...prev,
        setups: {
          ...prev.setups,
          [carId]: { ...curSet, [setupKey]: value },
        },
      };
    });
  };

  const handleBuyOrEquipVisual = (carId, categoryKey, stateField, itemId, cost) => {
    if (cost > 0 && cash < cost) return;
    if (cost > 0) setCash((c) => Math.max(0, c - cost));
    const token = `${categoryKey}:${itemId}`;
    setGarageState((prev) => {
      const curVis = prev.visuals?.[carId] || { ...DEFAULT_VISUAL_SPEC };
      const curUnl = prev.unlockedVisuals?.[carId] || [];
      return {
        ...prev,
        visuals: {
          ...(prev.visuals || {}),
          [carId]: { ...curVis, [stateField]: itemId },
        },
        unlockedVisuals: {
          ...(prev.unlockedVisuals || {}),
          [carId]: Array.from(new Set([...curUnl, token])),
        },
      };
    });
  };

  const handleRivalDefeated = (rival) => {
    if (!rival?.id) return;
    setDefeatedRivals((prev) => (prev.includes(rival.id) ? prev : [...prev, rival.id]));
  };

  const resetFullCareer = () => {
    setCaseQueue(buildVariedInitialQueue());
    setDayNumber(1);
    setCasesAttendedToday(0);
    setDeferredCount(0);
    setFreeRejectsUsedToday(0);
    setCash(CAMPAIGN_CONFIG.startingCash);
    setReputation(CAMPAIGN_CONFIG.startingReputation);
    setTotalSaved(0);
    setOwnedTools([...STARTER_TOOL_IDS]);
    setOwnedUpgrades([]);
    setSolvedCases({});
    setSafetyIncidents(0);
    setPendingChargebacks(0);
    setDayShiftEarned(0);
    setDayTipsEarned(0);
    setReceptionDrivingNote(null);
    setDeclineToast(null);
    setStage('reception');
  };

  // Papers, Please style: Decline / Defer current arriving client -> returns later in queue!
  const handleDeclineCurrentClient = () => {
    if (caseQueue.length <= 1) {
      setDeclineToast('Es el último cliente esperando afuera: no hay más autos en la fila por ahora.');
      return;
    }
    const declinedName = currentCase.clientName;
    const declinedCar = currentCase.vehicleName;
    try {
      workshopAudio.playToolSfx('whoosh');
    } catch {
      // Ignore audio init errors
    }

    setCaseQueue((prev) => {
      const [first, ...rest] = prev;
      // Re-insert 4–7 slots later so the client can return on a future turn!
      const insertAt = Math.min(rest.length, Math.max(2, Math.min(rest.length, 4 + Math.floor(Math.random() * 4))));
      const next = [...rest];
      next.splice(insertAt, 0, first);
      return next;
    });
    const isExtraReject = freeRejectsUsedToday >= FREE_REJECTS_PER_DAY;
    if (isExtraReject) {
      setReputation((r) => Math.max(0, r - EXTRA_REJECT_REP_PENALTY));
    }
    setFreeRejectsUsedToday((n) => n + 1);
    setDeferredCount((n) => n + 1);
    setDeclineToast(
      isExtraReject
        ? `Rechazaste a ${declinedName} (${declinedCar}). Ya usaste tu rechazo gratuito hoy: -${EXTRA_REJECT_REP_PENALTY}% Reputación por hacer esperar la fila.`
        : `Usaste tu rechazo gratuito del día con ${declinedName} (${declinedCar}). Puede volver más adelante; los próximos rechazos hoy costarán -${EXTRA_REJECT_REP_PENALTY}% Reputación.`,
    );
  };

  const handleReceptionParkingDone = ({ symptomNote }) => {
    if (symptomNote) {
      setReceptionDrivingNote(symptomNote);
    }
    setStage('workbench');
  };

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

  const handleProceedAfterVerdict = (resObj) => {
    if (!resObj.isCorrect) {
      completeCurrentCaseAndAdvance();
    } else {
      setStage('parking_out');
    }
  };

  const handleDeliveryParkingDone = ({ tipBonus = 0, stars = 2 }) => {
    if (tipBonus > 0) {
      setCash((c) => c + tipBonus);
      setDayTipsEarned((t) => t + tipBonus);
    }
    if (stars === 3) {
      setReputation((r) => Math.min(100, r + 3));
    }
    completeCurrentCaseAndAdvance();
  };

  const completeCurrentCaseAndAdvance = () => {
    const remaining = caseQueue.slice(1);
    const nextTodayCount = casesAttendedToday + 1;
    setCaseQueue(remaining);
    setReceptionDrivingNote(null);
    setDeclineToast(null);

    if (remaining.length === 0) {
      setCasesAttendedToday(nextTodayCount);
      setStage('finale');
      return;
    }

    if (nextTodayCount >= CASES_PER_DAY) {
      setCasesAttendedToday(nextTodayCount);
      setStage('day_ledger');
    } else {
      setCasesAttendedToday(nextTodayCount);
      setStage('reception');
    }
  };

  const handlePayDailyLedgerAndContinue = () => {
    const rent = currentDailyExpenses;
    const totalDue = rent + pendingChargebacks;
    if (cash < totalDue) {
      setReputation((r) => Math.max(0, r - 15));
    }
    setCash((c) => Math.max(0, c - totalDue));
    setPendingChargebacks(0);
    setDayShiftEarned(0);
    setDayTipsEarned(0);
    setCasesAttendedToday(0);
    setFreeRejectsUsedToday(0);
    setDayNumber((d) => d + 1);
    setReceptionDrivingNote(null);
    workshopAudio.playCashRegister();
    setStage('reception');
  };

  const solvedEntries = Object.values(solvedCases);
  const honestCount = solvedEntries.filter((v) => v === 'honest').length;
  const attendedCount = solvedEntries.length;
  const careerRank = computeCareerRank(reputation, honestCount, attendedCount, safetyIncidents);
  const slotStars = parkingStars[currentCase.parkingChallengeId] || 0;
  const totalTougeStars = Object.values(tougeStars).reduce((sum, s) => sum + (s || 0), 0);
  const todayDone = Boolean(dailyCompletedDates[getTodayDateKey()]);
  const clientPortrait =
    ANIME_CLIENTS[currentCase.clientId] ||
    ANIME_CLIENTS[currentCase.clientFallbackId] ||
    '/media/volvo-perfil.jpg';

  return (
    <div className="anime-game-shell">
      {/* ==================== COMPACT GLOBAL HEADER (HIDDEN COMPLETELY DURING DRIVING!) ==================== */}
      {!isDrivingMode && (
        <header className="ag-HUD-header compact-hud">
          <div className="ag-brand-cluster">
            <button
              type="button"
              className="ag-logo-btn"
              onClick={() => {
                workshopAudio.silenceEngine();
                setStage('title');
              }}
              title="Menú del Taller"
            >
              <span className="ag-logo-mark">PAR MOTOR</span>
              <div className="ag-logo-text">
                <strong>TALLER ANTI-ESTAFAS</strong>
                <small>DÍA {dayNumber} · {attendedCount}/{ALL_CASES.length} ATENDIDOS</small>
              </div>
            </button>

            {/* SINGLE ULTRA-COMPACT INLINE STATS PILL ($300 · 75% · $0) */}
            <div className="ag-stats-inline-pill" title="Caja del Taller · Reputación Anti-Estafas · Estafas Evitadas">
              <span style={{ color: '#4CD98B' }}>${cash.toLocaleString('es-419')}</span>
              <span className="sep">·</span>
              <span
                style={{
                  color: reputation >= 70 ? '#4FD1FF' : reputation >= 45 ? '#F2B824' : '#FF5A45',
                }}
              >
                {reputation}%
              </span>
              <span className="sep">·</span>
              <span style={{ color: '#F2B824' }}>🛡 ${totalSaved.toLocaleString('es-419')}</span>
            </div>
          </div>

          <div className="ag-nav-actions">
            <button
              type="button"
              className="ag-hud-nav-btn market-glow"
              onClick={() => setMarketOpen(true)}
            >
              <ShoppingBag size={13} /> Mercado ({ownedTools.length + ownedUpgrades.length}/{TOOLS_CATALOG.length + WORKSHOP_UPGRADES_CATALOG.length})
            </button>

            <button
              type="button"
              className="ag-hud-nav-btn garage-glow"
              onClick={() => setGarageOpen(true)}
              title="Box Personal: Comprar y preparar tus Autos Proyecto"
            >
              <Flame size={13} /> Garaje ({garageState.ownedCars.length}/{PROJECT_CARS.length})
            </button>

            <button
              type="button"
              className="ag-hud-nav-btn academy-glow"
              onClick={() => {
                workshopAudio.setEnabled(true);
                workshopAudio.silenceEngine();
                setPilotReturnStage(stage === 'pilot_academy' ? 'title' : stage);
                setPilotInitMode('licenses');
                setStage('pilot_academy');
              }}
              title="Academia de Piloto: 8 Pistas con Subidas/Bajadas, Escuela de Derrape, Duelos 1v1 y Reto Diario"
            >
              <Flag size={13} /> Piloto &amp; Touge ({totalTougeStars}/{(TOUGE_TRACKS.length + DRIFT_TRACKS.length) * 3}★)
            </button>

            <button
              type="button"
              className="ag-hud-nav-btn"
              onClick={() => setAcademyModal({ open: true, moduleId: null, initialTab: 'mentor-classes' })}
            >
              <GraduationCap size={14} /> Estudiar ({completedMentorClasses.length}/10)
            </button>

            <button
              type="button"
              className="ag-hud-nav-btn"
              onClick={() => {
                workshopAudio.setEnabled(true);
                workshopAudio.silenceEngine();
                setStage('free_parking');
              }}
            >
              <Car size={13} /> Patio
            </button>

            <RadioTougeWidget />
          </div>
        </header>
      )}

      {/* ==================== STAGE 0: CLEAN GAME-FIRST TITLE SCREEN (NO SPOILER CASE LIST!) ==================== */}
      {stage === 'title' && (
        <main className="ag-title-screen clean-cover">
          <section className="ag-hero-card">
            <img src={ANIME_SCENES.titleHero} alt="Taller Par Motor al anochecer" className="ag-hero-bg" />
            <div className="ag-hero-gradient" />
            <div className="ag-hero-content">
              <span className="anime-kicker-badge">
                <Wrench size={13} /> {ALL_CASES.length} CASOS REALES · 8 PISTAS TOUGE CON PENDIENTES · GARAJE PROYECTO &amp; RETO DIARIO
              </span>
              <h1>
                Encuentra la falla real.<br />
                <span>Domina el Touge.</span>
              </h1>
              <p className="ag-hero-lead">
                Diagnostica 33 vehículos reales sin estafar a ningún cliente, invierte tus ganancias en tu propio Garaje de Autos Proyecto (Mazda 3, Volvo 245 Turbo, Roadster NA y AE86) y entrena en pistas de montaña con subidas, bajadas, caja manual 1ª–6ª, Línea Ideal dinámica y Reto Diario.
              </p>

              <div className="ag-hero-cta-row">
                <button
                  type="button"
                  className="anime-btn-primary"
                  onClick={() => {
                    workshopAudio.setEnabled(true);
                    setDeclineToast(null);
                    setStage('reception');
                  }}
                >
                  <Play size={16} />
                  {attendedCount > 0
                    ? `Continuar Día ${dayNumber} (${caseQueue.length} autos en espera)`
                    : 'Abrir Portón del Taller (Empezar Día 1)'}
                </button>

                <button
                  type="button"
                  className="anime-btn-accent"
                  onClick={() => {
                    workshopAudio.setEnabled(true);
                    setPilotReturnStage('title');
                    setPilotInitMode('licenses');
                    setStage('pilot_academy');
                  }}
                >
                  <Flag size={15} /> Academia de Piloto ({totalTougeStars}/{(TOUGE_TRACKS.length + DRIFT_TRACKS.length) * 3}★)
                </button>

                <button
                  type="button"
                  className="anime-btn-ghost"
                  style={{ borderColor: 'rgba(255, 94, 58, 0.78)', color: '#ffd9cf', background: 'rgba(255, 94, 58, 0.14)' }}
                  onClick={() => {
                    workshopAudio.setEnabled(true);
                    setPilotReturnStage('title');
                    setPilotInitMode('rivals');
                    setStage('pilot_academy');
                  }}
                >
                  <Swords size={15} /> Duelos Touge 1v1 ({defeatedRivals.length}/{TOUGE_RIVALS.length} Jefes)
                </button>

                <button
                  type="button"
                  className="anime-btn-ghost"
                  style={{ borderColor: 'rgba(192, 132, 252, 0.7)', color: '#efd8ff' }}
                  onClick={() => {
                    workshopAudio.setEnabled(true);
                    setPilotReturnStage('title');
                    setPilotInitMode('drift');
                    setStage('pilot_academy');
                  }}
                >
                  <Wind size={15} /> Escuela de Derrape (Freno de Mano)
                </button>

                <button
                  type="button"
                  className="anime-btn-ghost title-daily-btn"
                  onClick={() => {
                    workshopAudio.setEnabled(true);
                    setPilotReturnStage('title');
                    setPilotInitMode('daily');
                    setStage('pilot_academy');
                  }}
                >
                  <Flame size={15} /> {todayDone ? 'Reto Diario ✓' : 'Reto Touge Diario (+$)'}
                </button>

                <button
                  type="button"
                  className="anime-btn-ghost"
                  onClick={() => setGarageOpen(true)}
                >
                  <Wrench size={15} /> Garaje &amp; Sala Dyno ({garageState.ownedCars.length}/{PROJECT_CARS.length})
                </button>

                <button
                  type="button"
                  className="anime-btn-ghost"
                  onClick={() => setAcademyModal({ open: true, moduleId: null, initialTab: 'mentor-classes' })}
                >
                  <GraduationCap size={15} /> Clases con Kenji (10)
                </button>

                <button
                  type="button"
                  className="anime-btn-ghost"
                  onClick={() => setStage('free_parking')}
                >
                  <Car size={15} /> Estacionamiento + Fantasma
                </button>

                {attendedCount > 0 && (
                  <button type="button" className="anime-btn-ghost" onClick={resetFullCareer}>
                    <RotateCcw size={14} /> Nueva Partida
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* COMPACT MENTOR & DIFFICULTY STRIP */}
          <div className="ag-cover-footer-strip">
            <div className="ag-compact-mentor-row">
              <img src={ANIME_MENTOR.point} alt="Maestro Kenji" className="anime-breathe" />
              <div>
                <strong style={{ fontSize: 13.5, color: '#F2B824' }}>Maestro Kenji · Tu Compañero Mentor</strong>
                <p>
                  “Cada cliente trae una historia y un auto distinto. Si no tienes la herramienta o prefieres dejarlo para después, puedes rechazar el ingreso en recepción.”
                </p>
              </div>
            </div>

            <div className="ag-difficulty-pills" role="radiogroup" aria-label="Nivel de ayuda del mentor">
              {[
                { id: 'guided', label: 'Novato Guiado' },
                { id: 'normal', label: 'Mecánico' },
                { id: 'expert', label: 'Maestro Solo' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`ag-diff-pill ${mentorLevel === opt.id ? 'active' : ''}`}
                  onClick={() => setMentorLevel(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ==================== STAGE 1: RECEPTION COUNTER (ACCEPT OR REJECT CLIENT!) ==================== */}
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
                  {currentCase.isSmartClient ? '★ CLIENTE INFORMADO' : 'NUEVO CLIENTE EN PORTÓN'}
                </span>
              </div>

              <div className="ag-reception-ticket">
                {declineToast && (
                  <div
                    style={{
                      marginBottom: 10,
                      padding: '7px 10px',
                      borderRadius: 6,
                      background: '#222b3e',
                      color: '#dbe5f7',
                      fontSize: 12,
                    }}
                  >
                    {declineToast}
                  </div>
                )}

                <div className="ag-ticket-header">
                  <span>
                    DÍA {dayNumber} · TURNO {casesAttendedToday + 1}/{CASES_PER_DAY} · {currentCase.timeOfDay}
                  </span>
                  <strong style={{ color: currentTierInfo.color === '#4CD98B' ? '#157347' : currentTierInfo.color === '#4FD1FF' ? '#0e5d7a' : '#8a5a10' }}>
                    {currentTierInfo.label}
                  </strong>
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
                      Box asignado: {currentSlot.slotName}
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
                      setDeclineToast(null);
                      setStage('parking_in');
                    }}
                  >
                    <Car size={16} /> Aceptar Caso y Estacionar →
                  </button>

                  {(slotStars >= 3 || hasAckermannPerk || hasValetUpgrade) && (
                    <button
                      type="button"
                      className="anime-btn-ghost"
                      style={{ color: '#171920', borderColor: '#8d8574', background: '#e3dbc8' }}
                      onClick={() => {
                        setDeclineToast(null);
                        setReceptionDrivingNote(currentCase.parkingSymptomFeel || null);
                        setStage('workbench');
                      }}
                    >
                      <FastForward size={14} />{' '}
                      {hasValetUpgrade && slotStars < 3 && !hasAckermannPerk
                        ? 'Ingreso Asistente Patio →'
                        : 'Ingreso Rápido 3★ →'}
                    </button>
                  )}

                  <button
                    type="button"
                    className={`ag-decline-btn ${!hasFreeRejectLeft ? 'cost-penalty' : ''}`}
                    onClick={handleDeclineCurrentClient}
                    title={
                      hasFreeRejectLeft
                        ? 'Tienes 1 rechazo gratuito por día; el cliente volverá más adelante'
                        : `Ya usaste tu rechazo gratuito hoy: rechazar otro cliente cuesta -${EXTRA_REJECT_REP_PENALTY}% Reputación`
                    }
                  >
                    <XCircle size={15} />{' '}
                    {hasFreeRejectLeft
                      ? 'Rechazar (1 gratis hoy)'
                      : `Rechazar (-${EXTRA_REJECT_REP_PENALTY}% Rep.)`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ==================== STAGE 2: FULLSCREEN PARKING RECEPTION ==================== */}
      {stage === 'parking_in' && (
        <WorkshopParkingStage
          phase="reception"
          challengeId={currentCase.parkingChallengeId}
          vehicleId={currentCase.vehicleId}
          vehicleName={currentCase.vehicleName}
          slotInfo={currentSlot}
          symptomFeel={{
            text: currentCase.parkingSymptomFeel,
            mod: currentCase.parkingMod !== 'none' ? currentCase.parkingMod : null,
          }}
          clientName={currentCase.clientName}
          mentorSprites={ANIME_MENTOR}
          mentorLevel={mentorLevel}
          hasAckermannPerk={hasAckermannPerk}
          hasValetUpgrade={hasValetUpgrade}
          hasTougeNeon={hasTougeNeon}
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
          dayNumber={dayNumber}
          tierInfo={currentTierInfo}
          toolsCatalog={TOOLS_CATALOG}
          ownedTools={ownedTools}
          ownedUpgrades={ownedUpgrades}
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

      {/* ==================== STAGE 4: FULLSCREEN PARKING DELIVERY / NIGHT TOUGE ==================== */}
      {stage === 'parking_out' && (
        <WorkshopParkingStage
          phase="delivery"
          initialMode={currentCase.isNightTouge ? 'curves' : 'parking'}
          challengeId={currentCase.parkingChallengeId}
          vehicleId={currentCase.vehicleId}
          vehicleName={currentCase.vehicleName}
          slotInfo={currentSlot}
          clientName={currentCase.clientName}
          mentorSprites={ANIME_MENTOR}
          mentorLevel={mentorLevel}
          hasAckermannPerk={hasAckermannPerk}
          hasValetUpgrade={hasValetUpgrade}
          hasTougeNeon={hasTougeNeon}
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
              CIERRE CONTABLE DEL TALLER · FIN DEL DÍA {dayNumber}
            </span>
            <h2>Balance de Jornada ({casesAttendedToday} Vehículos Atendidos)</h2>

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
                <span>Gastos Fijos del Taller · Día {dayNumber} (Alquiler, luz trifásica e insumos)</span>
                <strong style={{ color: '#c02a1b' }}>-${currentDailyExpenses}</strong>
              </div>
              {pendingChargebacks > 0 && (
                <div className="ag-ledger-row">
                  <span>⚠ Contra-Cargos y Devoluciones por Sobre-Reparación</span>
                  <strong style={{ color: '#c02a1b' }}>-${pendingChargebacks}</strong>
                </div>
              )}
              {cash < currentDailyExpenses + pendingChargebacks && (
                <div className="ag-ledger-row" style={{ color: '#c02a1b', fontWeight: 700 }}>
                  <span>⚠ Mora por falta de fondos para cubrir el alquiler</span>
                  <strong>-15% Reputación</strong>
                </div>
              )}
              <div className="ag-ledger-row total">
                <span>Caja Disponible para Mañana (próximo alquiler: ${getDailyExpensesForDay(dayNumber + 1)})</span>
                <strong>
                  ${Math.max(0, cash - currentDailyExpenses - pendingChargebacks).toLocaleString('es-419')}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="anime-btn-accent" onClick={() => setMarketOpen(true)}>
                <ShoppingBag size={15} /> Herramientas Pro
              </button>
              <button
                type="button"
                className="anime-btn-ghost"
                style={{ color: '#171920', borderColor: '#8d8574', background: '#e3dbc8' }}
                onClick={() => setGarageOpen(true)}
              >
                <Flame size={15} /> Garaje &amp; Sala Dyno
              </button>
              <button
                type="button"
                className="anime-btn-ghost"
                style={{ color: '#ffe5dc', borderColor: '#c2410c', background: '#1e1624' }}
                onClick={() => {
                  workshopAudio.setEnabled(true);
                  setPilotReturnStage('day_ledger');
                  setPilotInitMode('rivals');
                  setStage('pilot_academy');
                }}
              >
                <Moon size={15} /> Salir al Touge Nocturno 1v1 ({defeatedRivals.length}/{TOUGE_RIVALS.length})
              </button>
              <button
                type="button"
                className="anime-btn-primary"
                style={{ flex: 1, minWidth: 220 }}
                onClick={handlePayDailyLedgerAndContinue}
              >
                Pagar Gastos y Abrir Día {dayNumber + 1} →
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
            <span className="anime-kicker-badge">CERTIFICADO FINAL · {ALL_CASES.length} VEHÍCULOS COMPLETADOS</span>
            <h2 style={{ fontSize: 36, margin: '6px 0', color: careerRank.color }}>
              RANGO {careerRank.grade} — {careerRank.title}
            </h2>
            <p style={{ fontSize: 14.5, color: '#dbe3f2', maxWidth: 560, margin: '0 auto 18px' }}>
              {careerRank.quote}
            </p>

            <div className="debrief-deltas-strip" style={{ marginBottom: 18, textAlign: 'left' }}>
              <div className="delta-box">
                <small>Diagnósticos Honestos</small>
                <strong style={{ color: '#4CD98B' }}>
                  {honestCount} / {attendedCount}
                </strong>
              </div>
              <div className="delta-box">
                <small>Estafas Evitadas</small>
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
                <RotateCcw size={15} /> Abrir Nueva Temporada (Orden Aleatorio)
              </button>
              <button
                type="button"
                className="anime-btn-accent"
                onClick={() => setAcademyModal({ open: true, moduleId: null })}
              >
                <Award size={15} /> Academia &amp; Certificaciones
              </button>
              <button type="button" className="anime-btn-ghost" onClick={() => setStage('title')}>
                Volver al Garaje
              </button>
            </div>
          </div>
        </main>
      )}

      {/* ==================== FULLSCREEN FREE PRACTICE PARKING & TOUGE ==================== */}
      {stage === 'free_parking' && (
        <WorkshopParkingStage
          phase="practice"
          challengeId={currentCase.parkingChallengeId}
          vehicleId={currentCase.vehicleId}
          garageState={garageState}
          mentorSprites={ANIME_MENTOR}
          mentorLevel={mentorLevel}
          hasAckermannPerk={hasAckermannPerk}
          hasValetUpgrade={hasValetUpgrade}
          hasTougeNeon={hasTougeNeon}
          parkingStars={parkingStars}
          curveStars={curveStars}
          onUpdateParkingStar={handleUpdateParkingStar}
          onUpdateCurveStar={handleUpdateCurveStar}
          onOpenPilotAcademy={() => {
            setPilotReturnStage('title');
            setPilotInitMode('licenses');
            setStage('pilot_academy');
          }}
          onBack={() => setStage('title')}
        />
      )}

      {/* ==================== FULLSCREEN PILOT ACADEMY, 1V1 NIGHT TOUGE & DAILY TOUGE ==================== */}
      {stage === 'pilot_academy' && (
        <PilotAcademyStage
          initialSubMode={pilotInitMode}
          garageState={garageState}
          tougeStars={tougeStars}
          dailyCompletedDates={dailyCompletedDates}
          defeatedRivals={defeatedRivals}
          mentorSprites={ANIME_MENTOR}
          clientSprites={ANIME_CLIENTS}
          onEarnTrackReward={handleEarnTrackReward}
          onUpdateTougeStar={handleUpdateTougeStar}
          onMarkDailyCompleted={handleMarkDailyCompleted}
          onRivalDefeated={handleRivalDefeated}
          onOpenGarage={() => setGarageOpen(true)}
          onBack={() => setStage(pilotReturnStage || 'title')}
        />
      )}

      {/* ==================== GLOBAL MODALS: TOOL MARKET, PROJECT GARAGE & STUDY ACADEMY ==================== */}
      <ProjectGarageModal
        isOpen={garageOpen}
        onClose={() => setGarageOpen(false)}
        cash={cash}
        garageState={garageState}
        defeatedRivals={defeatedRivals}
        mentorSprites={ANIME_MENTOR}
        animeBays={ANIME_BAYS}
        onBuyCar={handleBuyProjectCar}
        onSelectActiveCar={handleSelectActiveCar}
        onBuyOrEquipUpgrade={handleBuyOrEquipUpgrade}
        onBuyOrEquipCharacter={handleBuyOrEquipCharacter}
        onUpdateSetup={handleUpdateCarSetup}
        onBuyOrEquipVisual={handleBuyOrEquipVisual}
        onLaunchPilotTrack={() => {
          setGarageOpen(false);
          if (stage !== 'pilot_academy') {
            setPilotReturnStage(stage === 'day_ledger' ? 'day_ledger' : 'title');
            setPilotInitMode('licenses');
            setStage('pilot_academy');
          }
        }}
      />
      <ToolMarketModal
        isOpen={marketOpen}
        onClose={() => setMarketOpen(false)}
        toolsCatalog={TOOLS_CATALOG}
        ownedTools={ownedTools}
        upgradesCatalog={WORKSHOP_UPGRADES_CATALOG}
        ownedUpgrades={ownedUpgrades}
        toolSprites={ANIME_TOOLS}
        mentorSprites={ANIME_MENTOR}
        cash={cash}
        unlockedPerks={unlockedPerks}
        onBuyTool={handleBuyTool}
        onBuyUpgrade={handleBuyUpgrade}
      />

      <StudyAcademyModal
        isOpen={academyModal.open}
        onClose={() => setAcademyModal({ open: false, moduleId: null, initialTab: null })}
        initialModuleId={academyModal.moduleId}
        initialTab={academyModal.initialTab}
        studyModules={STUDY_MODULES}
        completedModules={completedModules}
        onCompleteModule={handleCompleteStudyModule}
        completedMentorClasses={completedMentorClasses}
        onCompleteMentorClass={(clsId) => {
          setCompletedMentorClasses((prev) => (prev.includes(clsId) ? prev : [...prev, clsId]));
        }}
        mentorSprites={ANIME_MENTOR}
        onOpenPracticeParking={() => setStage('free_parking')}
      />
    </div>
  );
}
