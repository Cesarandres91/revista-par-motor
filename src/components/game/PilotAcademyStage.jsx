import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Disc3,
  Eye,
  EyeOff,
  Flame,
  Gamepad2,
  Gauge,
  Ghost,
  Moon,
  Mountain,
  Play,
  RotateCcw,
  Share2,
  Shield,
  SkipForward,
  Swords,
  Trophy,
  Wind,
  Wrench,
} from 'lucide-react';
import RadioTougeWidget from './RadioTougeWidget';
import TelemetryBlackboardModal from './TelemetryBlackboardModal';
import {
  bodyCenterToRearAxle,
  normalizeAngle,
  rearAxleToBodyCenter,
} from '../../data/parkingChallenges';
import {
  drawRealisticGhostCar,
  drawRealisticTopDownCar,
} from '../../utils/carBodyRenderer';
import {
  PROJECT_CARS,
  computeEffectiveCarSpec,
  evaluateTorqueShapeAtRpm,
} from '../../data/projectGarageData';
import { TOUGE_RIVALS } from '../../data/tougeRivalsData';
import {
  DRIFT_TRACKS,
  LICENSE_TIERS,
  TOUGE_TRACKS,
  buildKenjiGhostForTrack,
  computeDynamicIdealProfile,
  evaluateTougePosition,
  sampleTougeGhostFrame,
} from '../../data/tougeTracksData';
import {
  decodeGhostShareCode,
  encodeGhostShareCode,
  getDailyTougeChallenge,
  getTodayDateKey,
} from '../../utils/tougeGhostCodec';
import { workshopAudio } from '../../utils/workshopAudio';

const TOUGE_RECORDS_KEY = 'par_motor_touge_records_v1';
const DRIVER_NAME_KEY = 'par_motor_driver_callsign_v1';
const G = 9.81;

const SCHOOL_DRIFT_AE86_PRESET = {
  upgrades: { tires: 1, brakes: 1, suspension: 2, power: 1, drivetrain: 2 },
  setup: { balance: 'rotate', finalDrive: 'short' },
};

function loadTougeRecords() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(TOUGE_RECORDS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function pickRivalGear(speedKmh, carSpec) {
  const maxArr = carSpec.gearMaxKmh || [46, 80, 116, 152, 190];
  const labels = carSpec.gears || ['1', '2', '3', '4', '5'];
  for (let i = 0; i < maxArr.length; i++) {
    if (speedKmh <= maxArr[i] * 0.89) return labels[i];
  }
  return labels[labels.length - 1];
}

function sampleIdealLineAtDist(track, sDist, latOffsetM = 0) {
  const pts = track.idealLine;
  const spine = track.spine;
  const n = pts.length;
  if (n === 0) return { idx: 0, x: 0, y: 0, angle: 0, curvature: 0, signedLat: 0 };

  if (sDist <= 0) {
    const sp0 = spine[0];
    const maxLat = track.roadWidth * 0.5 - 1.35;
    return {
      idx: 0,
      x: pts[0].x + sp0.nx * latOffsetM,
      y: pts[0].y + sp0.ny * latOffsetM,
      angle: pts[0].angle,
      curvature: pts[0].curvature || 0,
      signedLat: (pts[0].latNorm || 0) * maxLat + latOffsetM,
    };
  }

  const last = pts[n - 1];
  if (sDist >= last.dist) {
    const spL = spine[n - 1];
    const maxLat = track.roadWidth * 0.5 - 1.35;
    return {
      idx: n - 1,
      x: last.x + spL.nx * latOffsetM,
      y: last.y + spL.ny * latOffsetM,
      angle: last.angle,
      curvature: last.curvature || 0,
      signedLat: (last.latNorm || 0) * maxLat + latOffsetM,
    };
  }

  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].dist <= sDist) lo = mid;
    else hi = mid;
  }

  const a = pts[lo];
  const b = pts[hi];
  const span = Math.max(1e-4, b.dist - a.dist);
  const t = Math.max(0, Math.min(1, (sDist - a.dist) / span));

  let dAng = b.angle - a.angle;
  while (dAng > Math.PI) dAng -= Math.PI * 2;
  while (dAng < -Math.PI) dAng += Math.PI * 2;

  const sp = spine[lo];
  const baseX = a.x + (b.x - a.x) * t;
  const baseY = a.y + (b.y - a.y) * t;
  const maxLat = track.roadWidth * 0.5 - 1.35;
  const idealLat = ((a.latNorm || 0) + ((b.latNorm || 0) - (a.latNorm || 0)) * t) * maxLat;

  return {
    idx: lo,
    x: baseX + sp.nx * latOffsetM,
    y: baseY + sp.ny * latOffsetM,
    angle: a.angle + dAng * t,
    curvature: (a.curvature || 0) + ((b.curvature || 0) - (a.curvature || 0)) * t,
    signedLat: idealLat + latOffsetM,
  };
}

export default function PilotAcademyStage({
  initialSubMode = 'licenses', // 'licenses' | 'drift' | 'daily' | 'rivals'
  initialTrackId = null,
  garageState,
  tougeStars = {},
  dailyCompletedDates = {},
  defeatedRivals = [],
  mentorSprites = {},
  clientSprites = {},
  onEarnTrackReward,
  onUpdateTougeStar,
  onMarkDailyCompleted,
  onRivalDefeated,
  onOpenGarage,
  onBack,
}) {
  const audioState = useSyncExternalStore(workshopAudio.subscribe, workshopAudio.getState);

  const [subMode, setSubMode] = useState(initialSubMode); // 'licenses' | 'drift' | 'daily' | 'rivals'
  const [licenseFilter, setLicenseFilter] = useState('ALL'); // 'ALL' | 'B' | 'A' | 'S'
  const [trackIdx, setTrackIdx] = useState(() => {
    if (initialTrackId) {
      const idx = TOUGE_TRACKS.findIndex((t) => t.id === initialTrackId);
      if (idx >= 0) return idx;
    }
    return 0;
  });
  const [driftIdx, setDriftIdx] = useState(0);
  const [useLoanerDriftCar, setUseLoanerDriftCar] = useState(true);

  // #1 Night Touge 1v1 Boss Ladder state
  const [rivalIdx, setRivalIdx] = useState(() => {
    const firstUnbeaten = TOUGE_RIVALS.findIndex((r) => !defeatedRivals.includes(r.id));
    return firstUnbeaten >= 0 ? firstUnbeaten : 0;
  });
  const [duelRole, setDuelRole] = useState('chaser'); // 'chaser' (Atacar) | 'leader' (Defender)
  const [duelIntroOpen, setDuelIntroOpen] = useState(() => initialSubMode === 'rivals');

  const [transmissionMode, setTransmissionMode] = useState('MT'); // 'MT' | 'AT'
  const [lineAssistMode, setLineAssistMode] = useState('dynamic'); // 'dynamic' | 'apex_only' | 'off'
  const [ghostMode, setGhostMode] = useState('kenji'); // 'kenji' | 'personal' | 'rival' | 'off'

  const [ghostDrawerOpen, setGhostDrawerOpen] = useState(false);
  const [driverName, setDriverName] = useState(() => {
    if (typeof window === 'undefined') return 'PILOTO';
    return window.localStorage.getItem(DRIVER_NAME_KEY) || 'PILOTO';
  });
  const [rivalCodeInput, setRivalCodeInput] = useState('');
  const [rivalGhost, setRivalGhost] = useState(null);
  const [rivalStatusMsg, setRivalStatusMsg] = useState(null);
  const [personalCopied, setPersonalCopied] = useState(false);

  const [tougeRecords, setTougeRecords] = useState(() => loadTougeRecords());
  const [steerUiMode, setSteerUiMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 760 ? 'arrows' : 'wheel',
  );
  const [mentorOpen, setMentorOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 820 : false,
  );
  const [sectorToast, setSectorToast] = useState(null);
  const [lastShareCode, setLastShareCode] = useState('');

  const todayKey = useMemo(() => getTodayDateKey(), []);
  const dailyChallenge = useMemo(
    () => getDailyTougeChallenge(todayKey, TOUGE_TRACKS, PROJECT_CARS),
    [todayKey],
  );

  const isDaily = subMode === 'daily';
  const isDrift = subMode === 'drift';
  const isRivalDuel = subMode === 'rivals';

  const activeRival = TOUGE_RIVALS[rivalIdx] || TOUGE_RIVALS[0];

  const rivalNightTrack = useMemo(() => {
    const base = TOUGE_TRACKS.find((t) => t.id === activeRival.trackId) || TOUGE_TRACKS[0];
    return {
      ...base,
      environment: base.environment === 'night_wet_touge' ? 'night_wet_touge' : 'night_touge',
    };
  }, [activeRival]);

  const track = isRivalDuel
    ? rivalNightTrack
    : isDaily
      ? dailyChallenge.track
      : isDrift
        ? DRIFT_TRACKS[driftIdx] || DRIFT_TRACKS[0]
        : TOUGE_TRACKS[trackIdx] || TOUGE_TRACKS[0];

  const garageCarSpec = useMemo(() => {
    const carId = garageState?.activeCarId || 'mazda3-bp';
    return computeEffectiveCarSpec(carId, garageState);
  }, [garageState]);

  const schoolAe86Spec = useMemo(
    () => computeEffectiveCarSpec('ae86-trueno', null, SCHOOL_DRIFT_AE86_PRESET),
    [],
  );

  const activeCarSpec = useMemo(() => {
    if (isDaily) return dailyChallenge.specCar;
    if (isDrift && useLoanerDriftCar && garageCarSpec.drivetrain !== 'rwd') {
      return schoolAe86Spec;
    }
    if (isDrift && useLoanerDriftCar && garageCarSpec.id === 'mazda3-bp') {
      return schoolAe86Spec;
    }
    return garageCarSpec;
  }, [isDaily, isDrift, useLoanerDriftCar, dailyChallenge, garageCarSpec, schoolAe86Spec]);

  const hasTurboSound = Boolean(
    activeCarSpec.hasTurboWhistle ||
      activeCarSpec.id === 'volvo-245-turbo' ||
      (activeCarSpec.upgrades?.power || 0) >= 2,
  );

  const surfaceMuMul = isDaily ? dailyChallenge.condition.muMul : 1.0;

  // Dynamic Radio Touge FM scene per mode & atmosphere
  const musicSceneKey = useMemo(() => {
    if (isRivalDuel) return activeRival.order >= 4 ? 'verdict' : 'touge_night';
    if (isDrift) return 'drift';
    if (track.environment === 'night_touge' || track.environment === 'night_wet_touge') return 'touge_night';
    if (track.environment === 'sunset_mountain') return 'touge_mountain';
    return 'touge_day';
  }, [isRivalDuel, activeRival.order, isDrift, track.environment]);

  useEffect(() => {
    workshopAudio.setSceneMusic(musicSceneKey);
  }, [musicSceneKey]);

  const idealProfile = useMemo(
    () => computeDynamicIdealProfile(track, activeCarSpec, surfaceMuMul),
    [track, activeCarSpec, surfaceMuMul],
  );

  const rivalProfile = useMemo(
    () => computeDynamicIdealProfile(track, activeRival.carSpec, 1.0),
    [track, activeRival],
  );

  const kenjiGhost = useMemo(() => {
    if (isRivalDuel) return null;
    if (isDaily) return dailyChallenge.kenjiGhost;
    return buildKenjiGhostForTrack(track, activeCarSpec, surfaceMuMul, isDrift ? 0.88 : 0.95);
  }, [isRivalDuel, isDaily, isDrift, dailyChallenge, track, activeCarSpec, surfaceMuMul]);

  const recordKey = isDaily ? `daily_${todayKey}` : track.id;
  const savedRecord = tougeRecords[recordKey] || null;

  const activeGhostTraj = useMemo(() => {
    if (ghostMode === 'off' || isDrift || isRivalDuel) return null;
    if (ghostMode === 'rival' && rivalGhost && rivalGhost.trackId === track.id) {
      return rivalGhost;
    }
    if (ghostMode === 'personal' && savedRecord?.frames?.length) {
      return {
        driverName: 'MI RÉCORD',
        totalDuration: savedRecord.elapsed,
        sectorTimes: savedRecord.sectorTimes || {},
        frames: savedRecord.frames,
      };
    }
    return kenjiGhost;
  }, [ghostMode, isDrift, isRivalDuel, rivalGhost, track.id, savedRecord, kenjiGhost]);

  const activeGhostCarSpec = useMemo(() => {
    if (ghostMode === 'rival' && rivalGhost?.carId) {
      return computeEffectiveCarSpec(rivalGhost.carId, garageState);
    }
    if (ghostMode === 'personal' && savedRecord?.carId) {
      return computeEffectiveCarSpec(savedRecord.carId, garageState);
    }
    return activeCarSpec;
  }, [ghostMode, rivalGhost, savedRecord, garageState, activeCarSpec]);

  // Live UI HUD state
  const [gearIdxUI, setGearIdxUI] = useState(0);
  const [steerDegUI, setSteerDegUI] = useState(0);
  const [pedalVisual, setPedalVisual] = useState({
    gas: false,
    brake: false,
    ebrake: false,
    left: false,
    right: false,
  });
  const [hud, setHud] = useState({
    speedKmh: 0,
    rpm: 850,
    gearLabel: '1',
    gradePct: 0,
    elevM: 0,
    progressPct: 0,
    brakeTempC: 65,
    brakeFade: false,
    engineBraking: false,
    handbrakeActive: false,
    lugging: false,
    shiftAlert: false,
    turboSpoolPct: 0,
    slipstreamActive: false,
    gripPct: 100,
    driftDeg: 0,
    driftPts: 0,
    activeSlidePts: 0,
    driveState: 'clean',
    apexDone: 0,
    apexTotal: track.apexes.length,
    elapsed: 0,
    ghostDelta: null,
    duelGapM: 0,
    duelGapSec: 0,
    duelPlayerAhead: false,
    dirtyHits: 0,
    duelOutcome: null,
    coach: track.hint,
    mentorMood: 'point',
    won: null,
  });

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const wheelRef = useRef(null);
  const wheelDragRef = useRef({ active: false, pointerId: null, lastAngle: 0, cx: 0, cy: 0 });
  const activeHoldPointersRef = useRef({
    gasBtn: new Set(),
    brakeBtn: new Set(),
    ebrakeBtn: new Set(),
    steerLeftBtn: new Set(),
    steerRightBtn: new Set(),
  });
  const skidMarksRef = useRef([]);
  const smokeParticlesRef = useRef([]);
  const telemetrySamplesRef = useRef([]);
  const ghostRecordingRef = useRef({ lastAt: -1, frames: [] });

  const inputRef = useRef({
    gasKey: false,
    brakeKey: false,
    ebrakeKey: false,
    leftKey: false,
    rightKey: false,
    gasBtn: false,
    brakeBtn: false,
    ebrakeBtn: false,
    steerLeftBtn: false,
    steerRightBtn: false,
  });

  const rivalRef = useRef({
    active: false,
    sDist: 0,
    spineIdx: 0,
    v: 0,
    latOffsetM: 0,
    rx: 0,
    ry: 0,
    cx: 0,
    cy: 0,
    theta: 0,
    steerDeg: 0,
    gear: '1',
    braking: false,
    signedLat: 0,
  });

  const simRef = useRef({
    rx: 0,
    ry: 0,
    theta: 0,
    velTheta: 0,
    yawRate: 0,
    v: 0,
    steerDeg: 0,
    turboSpool: 0,
    backfireTimer: 0,
    slipstreamActive: false,
    dirtyHits: 0,
    lastCarBumpAt: 0,
    duelOutcome: null,
    driftAngleRad: 0,
    driftPts: 0,
    activeSlidePts: 0,
    maxDriftDeg: 0,
    handbrakeUsed: false,
    prevEbrake: false,
    prevGas: false,
    lastPopAt: 0,
    lastWallHitAt: 0,
    smokeCarry: 0,
    gearIdx: 0,
    rpm: 850,
    brakeTempC: 65,
    maxBrakeTempC: 65,
    shiftCooldown: 0,
    autoShiftCooldown: 0,
    moneyShiftFlash: 0,
    camX: 20,
    camY: 20,
    spineIdx: 0,
    maxProgress: 0,
    elapsed: 0,
    startedDriving: false,
    offRoadSec: 0,
    understeerSec: 0,
    oversteerSec: 0,
    luggingSec: 0,
    throttleSec: 0,
    torqueZoneSec: 0,
    lateBrakeCount: 0,
    inLateBrakeZone: false,
    idealErrSum: 0,
    idealSamples: 0,
    apexHits: {},
    sectorRecorded: {},
    sectorSplitsList: [],
    lastTelemetryDist: -5,
    won: null,
  });

  const releaseAllTouchControls = useCallback(() => {
    Object.values(activeHoldPointersRef.current).forEach((s) => s.clear());
    inputRef.current.gasBtn = false;
    inputRef.current.brakeBtn = false;
    inputRef.current.ebrakeBtn = false;
    inputRef.current.steerLeftBtn = false;
    inputRef.current.steerRightBtn = false;
    setPedalVisual({ gas: false, brake: false, ebrake: false, left: false, right: false });
  }, []);

  const resetRun = useCallback(() => {
    releaseAllTouchControls();
    skidMarksRef.current = [];
    smokeParticlesRef.current = [];
    telemetrySamplesRef.current = [];
    ghostRecordingRef.current = { lastAt: -1, frames: [] };
    setSectorToast(null);
    setLastShareCode('');

    const chaserIdx = Math.min(track.spine.length - 1, 4);
    const leaderIdx = Math.min(track.spine.length - 12, 16);

    let playerStartCx = track.start.cx;
    let playerStartCy = track.start.cy;
    let playerStartTheta = track.start.theta;
    let playerStartSpineIdx = chaserIdx;

    if (isRivalDuel) {
      const pIdx = duelRole === 'leader' ? leaderIdx : chaserIdx;
      const rIdx = duelRole === 'leader' ? chaserIdx : leaderIdx;
      const pIdeal = track.idealLine[pIdx] || track.spine[pIdx];
      playerStartCx = pIdeal.x;
      playerStartCy = pIdeal.y;
      playerStartTheta = pIdeal.angle;
      playerStartSpineIdx = pIdx;

      const rSample = sampleIdealLineAtDist(track, track.idealLine[rIdx]?.dist || 0, 0);
      const rAxle = bodyCenterToRearAxle(rSample.x, rSample.y, rSample.angle, activeRival.carSpec);
      rivalRef.current = {
        active: true,
        sDist: track.idealLine[rIdx]?.dist || 0,
        spineIdx: rIdx,
        v: 0,
        latOffsetM: 0,
        rx: rAxle.rx,
        ry: rAxle.ry,
        cx: rSample.x,
        cy: rSample.y,
        theta: rSample.angle,
        steerDeg: 0,
        gear: '1',
        braking: false,
        signedLat: rSample.signedLat,
      };
    } else {
      rivalRef.current = { active: false, sDist: 0, spineIdx: 0, v: 0, latOffsetM: 0 };
    }

    const startAxle = bodyCenterToRearAxle(playerStartCx, playerStartCy, playerStartTheta, activeCarSpec);
    const initGapM = isRivalDuel
      ? (track.spine[playerStartSpineIdx]?.dist || 0) - (track.spine[rivalRef.current.spineIdx]?.dist || 0)
      : 0;

    simRef.current = {
      rx: startAxle.rx,
      ry: startAxle.ry,
      theta: playerStartTheta,
      velTheta: playerStartTheta,
      yawRate: 0,
      v: 0,
      steerDeg: 0,
      turboSpool: 0,
      backfireTimer: 0,
      slipstreamActive: false,
      dirtyHits: 0,
      lastCarBumpAt: 0,
      duelOutcome: null,
      driftAngleRad: 0,
      driftPts: 0,
      activeSlidePts: 0,
      maxDriftDeg: 0,
      handbrakeUsed: false,
      prevEbrake: false,
      prevGas: false,
      lastPopAt: 0,
      lastWallHitAt: 0,
      smokeCarry: 0,
      gearIdx: 0,
      rpm: activeCarSpec.idleRpm,
      brakeTempC: 65,
      maxBrakeTempC: 65,
      shiftCooldown: 0,
      autoShiftCooldown: 0,
      moneyShiftFlash: 0,
      camX: playerStartCx,
      camY: playerStartCy,
      spineIdx: playerStartSpineIdx,
      maxProgress: 0,
      elapsed: 0,
      startedDriving: false,
      offRoadSec: 0,
      understeerSec: 0,
      oversteerSec: 0,
      luggingSec: 0,
      throttleSec: 0,
      torqueZoneSec: 0,
      lateBrakeCount: 0,
      inLateBrakeZone: false,
      idealErrSum: 0,
      idealSamples: 0,
      apexHits: {},
      sectorRecorded: {},
      sectorSplitsList: [],
      lastTelemetryDist: -5,
      won: null,
    };
    setGearIdxUI(0);
    setSteerDegUI(0);
    setHud({
      speedKmh: 0,
      rpm: activeCarSpec.idleRpm,
      gearLabel: activeCarSpec.gears[0] || '1',
      gradePct: track.spine[playerStartSpineIdx]?.gradePct || 0,
      elevM: Math.round(track.spine[playerStartSpineIdx]?.elevM || 0),
      progressPct: 0,
      brakeTempC: 65,
      brakeFade: false,
      engineBraking: false,
      handbrakeActive: false,
      lugging: false,
      shiftAlert: false,
      turboSpoolPct: 0,
      slipstreamActive: false,
      gripPct: 100,
      driftDeg: 0,
      driftPts: 0,
      activeSlidePts: 0,
      driveState: 'clean',
      apexDone: 0,
      apexTotal: track.apexes.length,
      elapsed: 0,
      ghostDelta: null,
      duelGapM: Number(initGapM.toFixed(1)),
      duelGapSec: Number((initGapM / 12).toFixed(2)),
      duelPlayerAhead: initGapM > 0,
      dirtyHits: 0,
      duelOutcome: null,
      coach: isRivalDuel
        ? duelRole === 'chaser'
          ? `¡Duelo Cat & Mouse vs ${activeRival.carSpec.shortName}! Aprovecha su REBUFO y adelántalo limpio antes de la meta.`
          : `¡Sales en PUNTA! Defiende la trazada sin dejar que ${activeRival.carSpec.shortName} te supere antes de la meta.`
        : isDaily
          ? `${dailyChallenge.condition.desc} (${track.hint})`
          : track.hint,
      mentorMood: 'point',
      won: null,
    });
  }, [
    track,
    activeCarSpec,
    isRivalDuel,
    duelRole,
    activeRival,
    isDaily,
    dailyChallenge,
    releaseAllTouchControls,
  ]);

  useEffect(() => {
    resetRun();
    return () => {
      workshopAudio.silenceEngine();
    };
  }, [resetRun]);

  // Manual Sequential Gear Shift with blow-off / rev-match acoustics & downshift backfire flame!
  const shiftGear = useCallback(
    (delta) => {
      const s = simRef.current;
      if (s.won || s.duelOutcome) return;
      workshopAudio.ensureDrivingMusic(musicSceneKey);
      const maxIdx = activeCarSpec.gears.length - 1;
      const nextIdx = Math.max(0, Math.min(maxIdx, s.gearIdx + delta));
      if (nextIdx === s.gearIdx) return;

      if (delta < 0) {
        const speedKmh = Math.abs(s.v) * 3.6;
        const targetMax = activeCarSpec.gearMaxKmh[nextIdx] || 50;
        if (speedKmh > targetMax * 1.04) {
          s.moneyShiftFlash = 0.7;
          workshopAudio.playParkBeep(true);
          return;
        }
      }

      const prevRpm = s.rpm;
      s.gearIdx = nextIdx;
      s.shiftCooldown = 0.09;
      if (
        delta < 0 &&
        prevRpm > activeCarSpec.redlineRpm * 0.62 &&
        (activeCarSpec.visuals?.exhaustAeroId !== 'oem' || activeCarSpec.engineCharacterId !== 'balanced_oem')
      ) {
        s.backfireTimer = 0.24;
      }
      setGearIdxUI(nextIdx);
      workshopAudio.playGearShift({ dir: delta, rpm: prevRpm, hasTurbo: hasTurboSound });
    },
    [activeCarSpec, hasTurboSound, musicSceneKey],
  );

  const setSteerImmediate = useCallback(
    (deg) => {
      const clamped = Math.max(-activeCarSpec.maxSteerDeg, Math.min(activeCarSpec.maxSteerDeg, deg));
      simRef.current.steerDeg = clamped;
      setSteerDegUI(Math.round(clamped));
    },
    [activeCarSpec.maxSteerDeg],
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();

      if (isRivalDuel && duelIntroOpen && (k === 'enter' || k === ' ')) {
        e.preventDefault();
        workshopAudio.playToolSfx('ignition_on');
        workshopAudio.ensureDrivingMusic(musicSceneKey);
        setDuelIntroOpen(false);
        return;
      }

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'w', 'a', 's', 'd'].includes(k)) {
        e.preventDefault();
        workshopAudio.ensureDrivingMusic(musicSceneKey);
      }
      if (k === 'arrowup' || k === 'w') inputRef.current.gasKey = true;
      if (k === 'arrowdown' || k === 's') inputRef.current.brakeKey = true;
      if (k === ' ' || k === 'b' || k === 'h') {
        inputRef.current.ebrakeKey = true;
        setPedalVisual((p) => (p.ebrake ? p : { ...p, ebrake: true }));
      }
      if (k === 'arrowleft' || k === 'a') inputRef.current.leftKey = true;
      if (k === 'arrowright' || k === 'd') inputRef.current.rightKey = true;

      if (!e.repeat) {
        if (k === 'e' || k === 'shift' || k === '.' || k === '+') {
          if (transmissionMode !== 'MT') setTransmissionMode('MT');
          shiftGear(1);
        } else if (k === 'q' || k === 'control' || k === ',' || k === '-') {
          if (transmissionMode !== 'MT') setTransmissionMode('MT');
          shiftGear(-1);
        } else if (k === 'm') {
          setTransmissionMode((prev) => (prev === 'MT' ? 'AT' : 'MT'));
        } else if (k === 'n') {
          if (!workshopAudio.isEnabled()) workshopAudio.setEnabled(true);
          workshopAudio.nextTrack();
        } else if (k === 'c') {
          setSteerImmediate(0);
        } else if (k === 'x') {
          resetRun();
        }
      }
    };

    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') inputRef.current.gasKey = false;
      if (k === 'arrowdown' || k === 's') inputRef.current.brakeKey = false;
      if (k === ' ' || k === 'b' || k === 'h') {
        inputRef.current.ebrakeKey = false;
        setPedalVisual((p) => ({ ...p, ebrake: Boolean(inputRef.current.ebrakeBtn) }));
      }
      if (k === 'arrowleft' || k === 'a') inputRef.current.leftKey = false;
      if (k === 'arrowright' || k === 'd') inputRef.current.rightKey = false;
    };

    const onBlur = () => {
      inputRef.current.gasKey = false;
      inputRef.current.brakeKey = false;
      inputRef.current.ebrakeKey = false;
      inputRef.current.leftKey = false;
      inputRef.current.rightKey = false;
      releaseAllTouchControls();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [
    isRivalDuel,
    duelIntroOpen,
    shiftGear,
    transmissionMode,
    setSteerImmediate,
    resetRun,
    releaseAllTouchControls,
    musicSceneKey,
  ]);

  const handleWheelPointerDown = (e) => {
    e.preventDefault();
    workshopAudio.ensureDrivingMusic(musicSceneKey);
    const rect = wheelRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const ang = Math.atan2(e.clientY - cy, e.clientX - cx);
    wheelDragRef.current = { active: true, pointerId: e.pointerId, lastAngle: ang, cx, cy };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleWheelPointerMove = (e) => {
    const d = wheelDragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const ang = Math.atan2(e.clientY - d.cy, e.clientX - d.cx);
    let delta = ang - d.lastAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    d.lastAngle = ang;
    const wheelDegDelta = (delta * 180) / Math.PI;
    const roadDegDelta = wheelDegDelta / (activeCarSpec.steerRatio * 0.62);
    setSteerImmediate(simRef.current.steerDeg + roadDegDelta);
  };

  const handleWheelPointerUp = (e) => {
    if (wheelDragRef.current.pointerId === e.pointerId) {
      wheelDragRef.current.active = false;
      wheelDragRef.current.pointerId = null;
    }
  };

  const pedalHoldProps = (inputKey, visualKey) => ({
    onContextMenu: (e) => e.preventDefault(),
    onPointerDown: (e) => {
      e.preventDefault();
      workshopAudio.ensureDrivingMusic(musicSceneKey);
      activeHoldPointersRef.current[inputKey].add(e.pointerId);
      inputRef.current[inputKey] = true;
      setPedalVisual((p) => ({ ...p, [visualKey]: true }));
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    },
    onPointerUp: (e) => {
      activeHoldPointersRef.current[inputKey].delete(e.pointerId);
      const active = activeHoldPointersRef.current[inputKey].size > 0;
      inputRef.current[inputKey] = active;
      setPedalVisual((p) => ({ ...p, [visualKey]: active }));
    },
    onPointerCancel: (e) => {
      activeHoldPointersRef.current[inputKey].delete(e.pointerId);
      const active = activeHoldPointersRef.current[inputKey].size > 0;
      inputRef.current[inputKey] = active;
      setPedalVisual((p) => ({ ...p, [visualKey]: active }));
    },
    onLostPointerCapture: (e) => {
      activeHoldPointersRef.current[inputKey].delete(e.pointerId);
      const active = activeHoldPointersRef.current[inputKey].size > 0;
      inputRef.current[inputKey] = active;
      setPedalVisual((p) => ({ ...p, [visualKey]: active }));
    },
  });

  // ==================== MAIN 60FPS SIM-CADE MOMENTUM, DYNO TORQUE, DRIFT & 1V1 DUEL LOOP ====================
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();
    let uiAcc = 0;

    const tick = (now) => {
      const dt = Math.min(0.045, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const s = simRef.current;
      const rv = rivalRef.current;
      const inp = inputRef.current;
      const raceLocked = Boolean(s.won || s.duelOutcome || (isRivalDuel && duelIntroOpen));

      const gasPressed = !raceLocked && (inp.gasKey || inp.gasBtn);
      const brakePressed = !raceLocked && (inp.brakeKey || inp.brakeBtn);
      const ebrakePressed = !raceLocked && (inp.ebrakeKey || inp.ebrakeBtn);
      const leftPressed = !raceLocked && (inp.leftKey || inp.steerLeftBtn);
      const rightPressed = !raceLocked && (inp.rightKey || inp.steerRightBtn);

      if (s.backfireTimer > 0) s.backfireTimer = Math.max(0, s.backfireTimer - dt);

      if (!raceLocked) {
        if (ebrakePressed && !s.prevEbrake) {
          s.handbrakeUsed = true;
          workshopAudio.playHandbrake(true);
        } else if (!ebrakePressed && s.prevEbrake) {
          workshopAudio.playHandbrake(false);
        }
        s.prevEbrake = ebrakePressed;

        if (
          s.prevGas &&
          !gasPressed &&
          s.rpm > activeCarSpec.redlineRpm * 0.77 &&
          now - s.lastPopAt > 620
        ) {
          s.lastPopAt = now;
          workshopAudio.playExhaustPop();
          if (
            activeCarSpec.visuals?.exhaustAeroId !== 'oem' ||
            activeCarSpec.engineCharacterId !== 'balanced_oem'
          ) {
            s.backfireTimer = 0.25;
          }
        }
        s.prevGas = gasPressed;
      }

      if (s.shiftCooldown > 0) s.shiftCooldown = Math.max(0, s.shiftCooldown - dt);
      if (s.autoShiftCooldown > 0) s.autoShiftCooldown = Math.max(0, s.autoShiftCooldown - dt);
      if (s.moneyShiftFlash > 0) s.moneyShiftFlash = Math.max(0, s.moneyShiftFlash - dt);

      // 1. Progressive Speed-Sensitive Steering + Realistic Caster Self-Aligning Counter-Steer
      const speedKmhNow = s.v * 3.6;
      const highSpeedDamp = Math.max(0.58, 1 - (speedKmhNow / 210) * 0.42);
      const baseSteerRate = (74 + activeCarSpec.turnResponse * 5.6) * highSpeedDamp;
      const currentBeta = s.v > 1.8 ? normalizeAngle(s.theta - s.velTheta) : 0;

      if (!raceLocked) {
        if (leftPressed || rightPressed) {
          const dir = leftPressed ? -1 : 1;
          const isCounterSteer = Math.abs(currentBeta) > 0.14 && Math.sign(dir) === -Math.sign(currentBeta);
          const nearCenterMul = Math.abs(s.steerDeg) < 6 && !isCounterSteer ? 0.78 : isCounterSteer ? 1.38 : 1.05;
          const dynamicMaxSteer =
            activeCarSpec.maxSteerDeg * (speedKmhNow > 95 && Math.abs(currentBeta) < 0.15 ? 0.76 : 1.0);
          s.steerDeg = Math.max(
            -dynamicMaxSteer,
            Math.min(dynamicMaxSteer, s.steerDeg + dir * baseSteerRate * nearCenterMul * dt),
          );
        } else if (!wheelDragRef.current.active && s.v > 0.7) {
          const casterTargetDeg =
            Math.abs(currentBeta) > 0.1
              ? Math.max(
                  -activeCarSpec.maxSteerDeg * 0.82,
                  Math.min(activeCarSpec.maxSteerDeg * 0.82, ((-currentBeta * 180) / Math.PI) * 0.75),
                )
              : 0;
          const diff = casterTargetDeg - s.steerDeg;
          const alignRate = (38 + s.v * 3.8) * dt;
          if (Math.abs(diff) <= alignRate) s.steerDeg = casterTargetDeg;
          else s.steerDeg += Math.sign(diff) * alignRate;
        }
      }

      // 2. Track Position & Topography
      const { cx: prevCx, cy: prevCy } = rearAxleToBodyCenter(s.rx, s.ry, s.theta, activeCarSpec);
      const posEval = evaluateTougePosition(prevCx, prevCy, track, s.spineIdx);
      s.spineIdx = posEval.spineIdx;
      const sp = posEval.spinePt;
      const gradePct = sp.gradePct || 0;
      const gradeRad = Math.atan(gradePct / 100);
      const camberRad = ((sp.camberDeg || 0) * Math.PI) / 180;

      // 3. Automatic Transmission Assist ('AT')
      const gearMaxArr = activeCarSpec.gearMaxKmh;
      const curGearMaxKmh = gearMaxArr[s.gearIdx] || 50;

      if (!raceLocked && transmissionMode === 'AT' && s.autoShiftCooldown <= 0) {
        const rpmEst = Math.max(
          activeCarSpec.idleRpm,
          (speedKmhNow / Math.max(10, curGearMaxKmh)) * activeCarSpec.redlineRpm,
        );
        const upshiftThresh = Math.abs(currentBeta) > 0.22 ? 0.96 : 0.91;
        if (rpmEst >= activeCarSpec.redlineRpm * upshiftThresh && s.gearIdx < gearMaxArr.length - 1) {
          s.gearIdx += 1;
          s.autoShiftCooldown = 0.3;
          setGearIdxUI(s.gearIdx);
          workshopAudio.playGearShift({ dir: 1, rpm: rpmEst, hasTurbo: hasTurboSound });
        } else if (s.gearIdx > 0) {
          const lowerMax = gearMaxArr[s.gearIdx - 1];
          const downshiftThresh = brakePressed && gradePct < -4 ? lowerMax * 0.84 : lowerMax * 0.72;
          if (speedKmhNow < downshiftThresh) {
            s.gearIdx -= 1;
            s.autoShiftCooldown = 0.3;
            setGearIdxUI(s.gearIdx);
            workshopAudio.playGearShift({ dir: -1, rpm: rpmEst, hasTurbo: hasTurboSound });
          }
        }
      }

      // 4. Shared Dyno Torque Curve + Real Turbo Lag Spool + Aerodynamic Slipstream!
      const activeGearMaxKmh = gearMaxArr[s.gearIdx] || 50;
      const rawRpm = ((s.v * 3.6) / Math.max(12, activeGearMaxKmh)) * activeCarSpec.redlineRpm;
      const driftWheelspinRpm =
        activeCarSpec.drivetrain === 'rwd' && gasPressed && Math.abs(currentBeta) > 0.18 ? 850 : 0;
      const clutchSlipRpm = s.gearIdx === 0 && gasPressed ? Math.max(2400, rawRpm) : rawRpm + driftWheelspinRpm;
      s.rpm = Math.max(activeCarSpec.idleRpm, Math.min(activeCarSpec.redlineRpm * 1.03, clutchSlipRpm));

      const inTorqueBand = s.rpm >= activeCarSpec.torquePeakLow && s.rpm <= activeCarSpec.redlineRpm * 0.985;
      const isLugging = gasPressed && s.gearIdx >= 1 && s.rpm < activeCarSpec.torquePeakLow * 0.85;
      const hitRevLimiter = gasPressed && s.rpm >= activeCarSpec.redlineRpm * 0.992;

      if (hitRevLimiter && activeCarSpec.visuals?.exhaustAeroId !== 'oem') {
        s.backfireTimer = Math.max(s.backfireTimer, 0.14);
      }

      // Real Turbo Lag Spool State (0..1)
      const lagSec = activeCarSpec.turboLagSec || 0;
      if (lagSec > 0.05) {
        if (gasPressed && !hitRevLimiter) {
          const exhaustFlow = s.rpm >= 3300 ? 1.0 : 0.36 + 0.64 * Math.max(0, (s.rpm - 1400) / 1900);
          const spoolCap = s.rpm >= 3200 ? 1.0 : 0.45 + 0.55 * Math.max(0, (s.rpm - 1400) / 1800);
          s.turboSpool = Math.min(spoolCap, s.turboSpool + (exhaustFlow / lagSec) * dt);
        } else {
          s.turboSpool = Math.max(0, s.turboSpool - dt * 2.35);
        }
      } else {
        s.turboSpool = gasPressed ? 1 : 0;
      }

      const peakCharRef = Math.max(
        0.92,
        activeCarSpec.engineCharacter?.highPowerMul || 1.0,
        activeCarSpec.engineCharacter?.midTorqueMul || 1.0,
      );
      const dynoTorqueShape = evaluateTorqueShapeAtRpm(s.rpm, activeCarSpec) / peakCharRef;
      const turboSpoolFactor = lagSec > 0.1 ? 0.75 + 0.28 * s.turboSpool : 1.0;
      const torqueCurveMul = hitRevLimiter ? 0.05 : dynoTorqueShape * turboSpoolFactor;

      // Check Slipstream (Rebufo) behind Rival Boss in 1v1 Duel!
      let slipstreamNow = false;
      if (isRivalDuel && rv.active && s.startedDriving && !raceLocked) {
        const gapBehindRivalM = (track.spine[rv.spineIdx]?.dist || 0) - posEval.spinePt.dist;
        const latAlignment = Math.abs(posEval.signedLat - (rv.signedLat || 0));
        if (gapBehindRivalM >= 3.8 && gapBehindRivalM <= 20.0 && latAlignment <= 2.25 && s.v > 12.0) {
          slipstreamNow = true;
        }
      }
      s.slipstreamActive = slipstreamNow;

      const firstGearMax = gearMaxArr[0] || 44;
      const gearLeverage = Math.pow(firstGearMax / activeGearMaxKmh, 0.62);

      let axCommand = 0;
      let engineBrakingActive = false;
      const brakeFadeActive = s.brakeTempC > activeCarSpec.fadeTempC;
      const fadeEfficiency = brakeFadeActive
        ? Math.max(0.6, 1 - (s.brakeTempC - activeCarSpec.fadeTempC) / 230)
        : 1.0;

      if (!raceLocked) {
        const gravLong = -G * Math.sin(gradeRad);
        const slideScrubDrag =
          Math.abs(Math.sin(currentBeta)) * (gasPressed && activeCarSpec.drivetrain === 'rwd' ? 1.55 : 3.1);
        const aeroDragCoeff = slipstreamNow ? 0.0003 : 0.00046;
        const aeroRollingDrag = 0.22 + aeroDragCoeff * s.v * s.v + (posEval.offRoad ? 2.0 : 0) + slideScrubDrag;

        if (brakePressed) {
          const brakeForce = activeCarSpec.brakeDecel * fadeEfficiency + (ebrakePressed ? 2.2 : 0);
          axCommand = -brakeForce + gravLong - aeroRollingDrag;
          if (s.v > 2.5) {
            const heatRate =
              (25 + s.v * 1.6 + (gradePct < -3 ? Math.abs(gradePct) * 2.0 : 0)) / activeCarSpec.coolingMul;
            s.brakeTempC = Math.min(460, s.brakeTempC + heatRate * dt);
          }
        } else if (ebrakePressed) {
          axCommand = -4.2 + gravLong - aeroRollingDrag;
          const coolRate = (12 + s.v * 0.8) * activeCarSpec.coolingMul;
          s.brakeTempC = Math.max(60, s.brakeTempC - coolRate * dt);
        } else if (gasPressed) {
          const slipstreamBoost = slipstreamNow ? 1.09 : 1.0;
          const driveAcc =
            activeCarSpec.peakAccelMs2 *
            Math.min(1.34, gearLeverage * 1.16) *
            torqueCurveMul *
            slipstreamBoost *
            Math.max(0.55, Math.cos(currentBeta * 0.7));
          axCommand = driveAcc + gravLong - aeroRollingDrag;
          const coolRate = (11 + s.v * 0.72) * activeCarSpec.coolingMul;
          s.brakeTempC = Math.max(60, s.brakeTempC - coolRate * dt);
        } else {
          const rpmAboveIdle = Math.max(0, s.rpm - (activeCarSpec.idleRpm + 750));
          const rpmNorm = rpmAboveIdle / Math.max(1000, activeCarSpec.redlineRpm - activeCarSpec.idleRpm);
          const engBrakeDecel =
            s.v > 2.0 ? rpmNorm * gearLeverage * 2.45 * activeCarSpec.engineBrakeFactor : 0.35;
          engineBrakingActive = s.v > 4.0 && rpmNorm > 0.28;
          axCommand = -engBrakeDecel + gravLong - aeroRollingDrag;
          const coolRate = (14 + s.v * 0.95) * activeCarSpec.coolingMul;
          s.brakeTempC = Math.max(60, s.brakeTempC - coolRate * dt);
        }

        s.v = Math.max(0, s.v + axCommand * dt);
        if (s.brakeTempC > s.maxBrakeTempC) s.maxBrakeTempC = s.brakeTempC;
      } else {
        s.v *= Math.max(0, 1 - 2.6 * dt);
      }

      if ((s.v > 0.35 || (isRivalDuel && gasPressed)) && !s.startedDriving && !raceLocked) {
        s.startedDriving = true;
        if (typeof window !== 'undefined' && window.innerWidth < 820) {
          setMentorOpen(false);
        }
      }
      if (s.startedDriving && !raceLocked) s.elapsed += dt;

      // ==================== 5. 2D MOMENTUM, FINE-TUNE BRAKE BIAS & DRIFT PHYSICS ====================
      const trackMu = (track.surfaceMuMul || 1.0) * surfaceMuMul;
      const muLocal = posEval.offRoad ? 0.48 : activeCarSpec.mu * trackMu;
      const crestFactor =
        sp.vertCurv < -0.004
          ? Math.max(0.76, 1 + sp.vertCurv * 14 * (1 - activeCarSpec.crestStability * 0.5))
          : 1.0;
      const camberGripBonus = Math.sin(camberRad) * 0.82;
      const maxLatAccel = Math.max(3.2, (muLocal + camberGripBonus) * G * crestFactor);

      const steerRad = (s.steerDeg * Math.PI) / 180;
      const brakeRotBonus = activeCarSpec.brakeRotationBoost || 0;
      const trailBrakeBite =
        brakePressed && !ebrakePressed && s.v > 4 ? 1.12 + Math.max(-0.08, brakeRotBonus * 0.65) : 1.0;
      const ackYawRate = (s.v / activeCarSpec.wheelbase) * Math.tan(steerRad) * trailBrakeBite;
      const desiredAy = Math.abs(s.v * ackYawRate);

      const rearWeightBias = Math.max(-0.22, Math.min(0.26, axCommand * 0.024 + Math.sin(gradeRad) * 0.42));
      const frontDemand = Math.hypot(
        (activeCarSpec.drivetrain === 'fwd' && gasPressed ? Math.max(0, axCommand) * 0.78 : 0) +
          (brakePressed ? Math.abs(axCommand) * 0.58 : 0),
        desiredAy * (1 + rearWeightBias * 0.5),
      );
      const frontRatio = frontDemand / maxLatAccel;

      let driveState = posEval.offRoad ? 'offroad' : 'clean';
      let tireScrub = 0;
      let driftSlipAudio = 0;

      if (s.v < 1.6) {
        s.velTheta = s.theta;
        s.yawRate = ackYawRate;
        s.driftAngleRad = 0;
      } else if (!raceLocked) {
        const beta = normalizeAngle(s.theta - s.velTheta);
        const absBeta = Math.abs(beta);
        const isRwd = activeCarSpec.drivetrain === 'rwd';

        const rwdPowerOver =
          isRwd &&
          gasPressed &&
          !posEval.offRoad &&
          ((absBeta > 0.12 && s.gearIdx <= 3) ||
            (Math.abs(s.steerDeg) > activeCarSpec.maxSteerDeg * 0.58 &&
              s.gearIdx <= 1 &&
              s.rpm > activeCarSpec.torquePeakLow));

        // Rearward brake bias (<58%) lets aggressive trail-braking initiate rotation on corner entry!
        const rearBiasTrailRotate =
          brakePressed &&
          !ebrakePressed &&
          brakeRotBonus > 0.05 &&
          Math.abs(s.steerDeg) > activeCarSpec.maxSteerDeg * 0.42 &&
          s.v > 8.5;

        if (ebrakePressed && s.v > 3.0) {
          const swingDir =
            Math.abs(s.steerDeg) > 2.5 ? Math.sign(s.steerDeg) : absBeta > 0.05 ? Math.sign(beta) : 1;
          const ebrakeKick =
            swingDir * Math.min(1.65, 0.55 + (Math.abs(s.steerDeg) / activeCarSpec.maxSteerDeg) * 1.15);
          const targetYaw = ackYawRate * 1.25 + ebrakeKick - beta * 1.15;
          s.yawRate += (targetYaw - s.yawRate) * Math.min(1, dt * 11);
          s.velTheta = normalizeAngle(
            s.velTheta + normalizeAngle(s.theta - s.velTheta) * Math.min(1, 1.25 * dt),
          );
          driveState = posEval.offRoad ? 'offroad' : 'oversteer';
          driftSlipAudio = Math.min(1, 0.65 + absBeta * 0.6);
        } else if (absBeta > 0.15 || rwdPowerOver || rearBiasTrailRotate) {
          const rwdThrottlePush =
            isRwd && gasPressed
              ? (0.42 + activeCarSpec.oversteerBias * 0.55) * Math.sign(beta || s.steerDeg || 1)
              : rearBiasTrailRotate
                ? brakeRotBonus * 1.45 * Math.sign(s.steerDeg)
                : 0;
          const restoringTorque = -beta * (isRwd && gasPressed ? 1.75 : 2.85);
          const targetYaw = ackYawRate * 1.08 + rwdThrottlePush + restoringTorque;
          s.yawRate += (targetYaw - s.yawRate) * Math.min(1, dt * 10.5);

          const velAlignRate =
            isRwd && gasPressed
              ? 1.95 * muLocal
              : !isRwd && gasPressed
                ? 4.5 * muLocal
                : 3.3 * muLocal;
          s.velTheta = normalizeAngle(
            s.velTheta + normalizeAngle(s.theta - s.velTheta) * Math.min(1, velAlignRate * dt),
          );

          const postBeta = normalizeAngle(s.theta - s.velTheta);
          if (Math.abs(postBeta) > 1.12) {
            s.velTheta = normalizeAngle(s.theta - Math.sign(postBeta) * 1.12);
            s.v *= Math.max(0.7, 1 - 1.4 * dt);
          }

          driveState = posEval.offRoad ? 'offroad' : 'oversteer';
          driftSlipAudio = Math.min(1, absBeta / 0.68);
        } else {
          let targetYaw = ackYawRate;
          if (frontRatio > 1.0 && s.v > 4.2) {
            driveState = posEval.offRoad ? 'offroad' : 'understeer';
            const availLat = maxLatAccel / Math.max(1.02, frontRatio * 0.95);
            const maxYaw = availLat / Math.max(2.0, s.v);
            targetYaw = Math.sign(ackYawRate) * Math.min(Math.abs(ackYawRate), maxYaw * 0.92);
            tireScrub = Math.min(1, (frontRatio - 0.95) * 1.45);
          } else {
            tireScrub = frontRatio > 0.84 ? (frontRatio - 0.84) * 1.6 : 0;
          }

          s.yawRate += (targetYaw - s.yawRate) * Math.min(1, dt * 14);
          const gripAlignRate = (driveState === 'understeer' ? 4.2 : 8.8) * muLocal;
          s.velTheta = normalizeAngle(
            s.velTheta + normalizeAngle(s.theta - s.velTheta) * Math.min(1, gripAlignRate * dt),
          );
        }
      }

      // Integrate player chassis rotation & world velocity vector
      if (s.v > 0.01 && !raceLocked) {
        const nextTheta = normalizeAngle(s.theta + s.yawRate * dt);
        const moveTheta = s.v > 1.6 ? s.velTheta : nextTheta;
        const nextRx = s.rx + s.v * Math.cos(moveTheta) * dt;
        const nextRy = s.ry + s.v * Math.sin(moveTheta) * dt;

        if (nextRx > 2 && nextRx < track.worldW - 2 && nextRy > 2 && nextRy < track.worldH - 2) {
          s.rx = nextRx;
          s.ry = nextRy;
          s.theta = nextTheta;
        } else {
          s.v *= 0.35;
          s.velTheta = nextTheta;
          if (now - s.lastWallHitAt > 500) {
            s.lastWallHitAt = now;
            workshopAudio.playCollisionThud(0.7);
          }
        }

        s.driftAngleRad = s.v > 2.2 ? normalizeAngle(s.theta - s.velTheta) : 0;
        const driftDegAbs = Math.round((Math.abs(s.driftAngleRad) * 180) / Math.PI);
        if (driftDegAbs > s.maxDriftDeg && !posEval.offRoad) {
          s.maxDriftDeg = driftDegAbs;
        }

        const isSliding = driftDegAbs >= 13 || (ebrakePressed && s.v > 3.5) || driveState === 'understeer';
        if (isSliding && s.v > 3.8) {
          const cos = Math.cos(s.theta);
          const sin = Math.sin(s.theta);
          const isRearSlide = driftDegAbs >= 13 || ebrakePressed;
          const axleX = isRearSlide ? s.rx : s.rx + activeCarSpec.wheelbase * cos;
          const axleY = isRearSlide ? s.ry : s.ry + activeCarSpec.wheelbase * sin;
          const ht = activeCarSpec.track / 2;
          const lx = axleX + ht * sin;
          const ly = axleY - ht * cos;
          const rxPt = axleX - ht * sin;
          const ryPt = axleY + ht * cos;

          skidMarksRef.current.push(
            { x: lx, y: ly, kind: isRearSlide ? 'oversteer' : 'understeer' },
            { x: rxPt, y: ryPt, kind: isRearSlide ? 'oversteer' : 'understeer' },
          );
          if (skidMarksRef.current.length > 440) skidMarksRef.current.splice(0, 2);

          if (isRearSlide && !posEval.offRoad) {
            s.smokeCarry += dt * (18 + Math.min(28, driftDegAbs * 0.6));
            while (s.smokeCarry >= 1) {
              s.smokeCarry -= 1;
              const sideX = Math.random() < 0.5 ? lx : rxPt;
              const sideY = sideX === lx ? ly : ryPt;
              smokeParticlesRef.current.push({
                x: sideX + (Math.random() - 0.5) * 0.45,
                y: sideY + (Math.random() - 0.5) * 0.45,
                vx: -Math.cos(s.velTheta) * 1.1 + (Math.random() - 0.5) * 0.9,
                vy: -Math.sin(s.velTheta) * 1.1 + (Math.random() - 0.5) * 0.9,
                r: 0.42 + Math.random() * 0.35,
                alpha: Math.min(0.56, 0.22 + (driftDegAbs / 55) * 0.34),
              });
            }
            if (smokeParticlesRef.current.length > 110) {
              smokeParticlesRef.current.splice(0, smokeParticlesRef.current.length - 110);
            }
          }
        }
      }

      for (let i = smokeParticlesRef.current.length - 1; i >= 0; i--) {
        const pt = smokeParticlesRef.current[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.r += 1.35 * dt;
        pt.alpha -= 0.58 * dt;
        if (pt.alpha <= 0.02) smokeParticlesRef.current.splice(i, 1);
      }

      // ==================== 5b. LIVE 1V1 NIGHT TOUGE RIVAL AI, OVERTAKE AVOIDANCE & COLLISION ====================
      let { cx, cy } = rearAxleToBodyCenter(s.rx, s.ry, s.theta, activeCarSpec);
      let trackEval = evaluateTougePosition(cx, cy, track, s.spineIdx);
      s.spineIdx = trackEval.spineIdx;

      if (isRivalDuel && rv.active) {
        const totalIdealDist = track.idealLine[track.idealLine.length - 1]?.dist || 200;

        if (s.startedDriving && !raceLocked) {
          const curSample = sampleIdealLineAtDist(track, rv.sDist, rv.latOffsetM);
          const lookIdx = Math.min(track.idealLine.length - 1, curSample.idx + 5);
          const vTarget = (rivalProfile.maxSpeedMs[lookIdx] || 22) * activeRival.aiPaceFactor;
          const rGradeRad = Math.atan((track.spine[curSample.idx]?.gradePct || 0) / 100);

          if (rv.v < vTarget - 0.25) {
            const speedFrac = Math.min(0.9, rv.v / 54);
            const rAcc = Math.max(
              0.85,
              activeRival.carSpec.peakAccelMs2 * activeRival.aiPaceFactor * (1 - speedFrac * 0.48) -
                G * Math.sin(rGradeRad),
            );
            rv.v = Math.min(vTarget, rv.v + rAcc * dt);
            rv.braking = false;
          } else if (rv.v > vTarget + 0.35) {
            const rDec = activeRival.carSpec.brakeDecel * 0.92 + G * Math.sin(rGradeRad);
            rv.v = Math.max(3.5, rv.v - Math.max(2.0, rDec) * dt);
            rv.braking = true;
          } else {
            rv.braking = false;
          }

          // Side-by-side clean racing room: rival leaves a lane when player overlaps longitudinally!
          const rSpineDist = track.spine[curSample.idx]?.dist || 0;
          const longDiff = trackEval.spinePt.dist - rSpineDist;
          const maxRoadLat = track.roadWidth * 0.5 - 1.25;
          const baseIdealLat = curSample.signedLat - rv.latOffsetM;

          let desiredOffset = 0;
          if (Math.abs(longDiff) < 7.8) {
            const latSep = trackEval.signedLat - curSample.signedLat;
            if (Math.abs(latSep) < 2.15) {
              const pushDir = latSep >= 0 ? -1 : 1;
              desiredOffset = Math.max(
                -maxRoadLat - baseIdealLat,
                Math.min(maxRoadLat - baseIdealLat, pushDir * 1.45),
              );
            } else {
              desiredOffset = rv.latOffsetM;
            }
          }
          rv.latOffsetM += (desiredOffset - rv.latOffsetM) * Math.min(1, dt * 2.8);
          rv.sDist = Math.min(totalIdealDist, rv.sDist + rv.v * dt);
        } else if (raceLocked) {
          rv.v *= Math.max(0, 1 - 2.6 * dt);
          rv.braking = false;
        }

        const nextSample = sampleIdealLineAtDist(track, rv.sDist, rv.latOffsetM);
        rv.spineIdx = nextSample.idx;
        rv.cx = nextSample.x;
        rv.cy = nextSample.y;
        rv.theta = nextSample.angle;
        rv.signedLat = nextSample.signedLat;
        const steerR = Math.atan((nextSample.curvature || 0) * activeRival.carSpec.wheelbase);
        rv.steerDeg = Math.max(-35, Math.min(35, (steerR * 180) / Math.PI));
        rv.gear = pickRivalGear(rv.v * 3.6, activeRival.carSpec);
        const rAxle = bodyCenterToRearAxle(rv.cx, rv.cy, rv.theta, activeRival.carSpec);
        rv.rx = rAxle.rx;
        rv.ry = rAxle.ry;

        // Real Car-to-Car OBB Collision & Dirty-Ram Penalty!
        if (!raceLocked) {
          const dx = cx - rv.cx;
          const dy = cy - rv.cy;
          const cosR = Math.cos(rv.theta);
          const sinR = Math.sin(rv.theta);
          const dLong = dx * cosR + dy * sinR;
          const dLat = -dx * sinR + dy * cosR;
          const minLong = (activeCarSpec.length + activeRival.carSpec.length) * 0.46;
          const minLat = (activeCarSpec.width + activeRival.carSpec.width) * 0.48;

          if (Math.abs(dLong) < minLong && Math.abs(dLat) < minLat) {
            const penLong = minLong - Math.abs(dLong);
            const penLat = minLat - Math.abs(dLat);
            const relSpeed = Math.abs(s.v - rv.v);

            if (penLong < penLat) {
              const signL = dLong >= 0 ? 1 : -1;
              s.rx += cosR * signL * penLong * 0.82;
              s.ry += sinR * signL * penLong * 0.82;
              if (signL < 0 && s.v > rv.v) {
                s.v = Math.max(2.0, rv.v * 0.9);
                rv.v = Math.min(rv.v + 1.3, rv.v * 1.08 + 0.8);
              }
            } else {
              const signSide = dLat >= 0 ? 1 : -1;
              s.rx += -sinR * signSide * penLat * 0.72;
              s.ry += cosR * signSide * penLat * 0.72;
              rv.latOffsetM -= signSide * penLat * 0.28;
              s.v *= 0.95;
            }

            if (now - s.lastCarBumpAt > 420) {
              s.lastCarBumpAt = now;
              workshopAudio.playCollisionThud(Math.min(1, 0.45 + relSpeed * 0.11));
              if (relSpeed > 3.6) {
                s.dirtyHits += 1;
                setSectorToast({
                  id: `⚠️ CONTACTO FUERTE (${s.dirtyHits}/3)`,
                  time: Number(s.elapsed.toFixed(2)),
                  delta: null,
                  customWarn: s.dirtyHits >= 3 ? '¡DESCALIFICADO POR CHOQUE SUCIO!' : 'Adelanta limpio sin embestir',
                  until: now + 2600,
                });
              }
            }

            ({ cx, cy } = rearAxleToBodyCenter(s.rx, s.ry, s.theta, activeCarSpec));
            trackEval = evaluateTougePosition(cx, cy, track, s.spineIdx);
            s.spineIdx = trackEval.spineIdx;
          }
        }
      }

      const driftDegNow = Math.round((Math.abs(s.driftAngleRad) * 180) / Math.PI);
      const gripPct = Math.max(
        10,
        Math.min(100, Math.round(100 - Math.max(frontRatio * 65, driftSlipAudio * 68))),
      );

      if (s.startedDriving && !raceLocked) {
        if (driftDegNow >= 14 && s.v > 4.2 && !trackEval.offRoad) {
          let clipBonus = 1.0;
          for (let i = 0; i < track.apexes.length; i++) {
            if (Math.hypot(cx - track.apexes[i].x, cy - track.apexes[i].y) <= track.apexes[i].radius + 3.2) {
              clipBonus = 1.65;
              break;
            }
          }
          const sweetAngleMul = driftDegNow >= 22 && driftDegNow <= 48 ? 1.35 : 1.0;
          const ptsGain = driftDegNow * (s.v * 0.52) * clipBonus * sweetAngleMul * dt;
          s.activeSlidePts += ptsGain;
          s.driftPts += ptsGain;
        } else if (trackEval.offRoad && s.activeSlidePts > 0) {
          s.activeSlidePts = 0;
        } else {
          s.activeSlidePts = Math.max(0, s.activeSlidePts - 280 * dt);
        }
      }

      const lookIdx = Math.min(track.idealLine.length - 1, trackEval.spineIdx + 6);
      const vIdealLim = idealProfile.maxSpeedMs[lookIdx] || 20;
      const isOverspeed = !track.isDriftTrack && s.v > vIdealLim * 1.07;

      if (s.startedDriving && !raceLocked) {
        if (trackEval.offRoad) s.offRoadSec += dt;
        if (driveState === 'understeer') s.understeerSec += dt;
        if (driveState === 'oversteer' || driftDegNow >= 14) s.oversteerSec += dt;
        if (isLugging) s.luggingSec += dt;
        if (gasPressed) {
          s.throttleSec += dt;
          if (inTorqueBand) s.torqueZoneSec += dt;
        }
        if (isOverspeed && !s.inLateBrakeZone) {
          s.inLateBrakeZone = true;
          s.lateBrakeCount += 1;
        } else if (!isOverspeed && s.v <= vIdealLim * 0.98) {
          s.inLateBrakeZone = false;
        }

        s.idealErrSum += trackEval.idealErrM;
        s.idealSamples += 1;
        if (trackEval.progress > s.maxProgress) s.maxProgress = trackEval.progress;

        const curDist = trackEval.spinePt.dist;
        if (curDist - s.lastTelemetryDist >= 2.2) {
          s.lastTelemetryDist = curDist;
          telemetrySamplesRef.current.push({
            x: Number(cx.toFixed(2)),
            y: Number(cy.toFixed(2)),
            state: trackEval.offRoad
              ? 'offroad'
              : driftDegNow >= 14
                ? 'oversteer'
                : driveState === 'understeer'
                  ? 'understeer'
                  : isOverspeed
                    ? 'late_brake'
                    : 'clean',
            errM: Number(trackEval.idealErrM.toFixed(2)),
          });
        }

        const rec = ghostRecordingRef.current;
        if (s.elapsed - rec.lastAt >= 0.12 && rec.frames.length < 650) {
          rec.lastAt = s.elapsed;
          rec.frames.push({
            t: Number(s.elapsed.toFixed(2)),
            rx: Number(s.rx.toFixed(2)),
            ry: Number(s.ry.toFixed(2)),
            theta: Number(s.theta.toFixed(3)),
            steerDeg: Math.round(s.steerDeg),
            gear: activeCarSpec.gears[s.gearIdx] || '1',
            speed: Number(s.v.toFixed(2)),
          });
        }
      }

      // Check Apex Gates
      for (let i = 0; i < track.apexes.length; i++) {
        const ap = track.apexes[i];
        if (!s.apexHits[ap.id] && Math.hypot(cx - ap.x, cy - ap.y) <= ap.radius + 0.95) {
          s.apexHits[ap.id] = true;
          workshopAudio.playToolSfx('torque');
        }
      }

      // Check Sector Split Gates
      for (let i = 0; i < track.sectors.length; i++) {
        const sec = track.sectors[i];
        if (!s.sectorRecorded[sec.id] && trackEval.spineIdx >= sec.spineIdx && s.startedDriving) {
          s.sectorRecorded[sec.id] = true;
          const mySecTime = Number(s.elapsed.toFixed(2));
          const refSecTime = activeGhostTraj?.sectorTimes?.[sec.id] ?? kenjiGhost?.sectorTimes?.[sec.id] ?? null;
          const delta =
            !track.isDriftTrack && !isRivalDuel && refSecTime != null
              ? Number((mySecTime - refSecTime).toFixed(2))
              : null;
          s.sectorSplitsList.push({ id: sec.id, time: mySecTime, delta });
          workshopAudio.playToolSfx('multimeter');
          if (!isRivalDuel) {
            setSectorToast({
              id: sec.id,
              time: mySecTime,
              delta,
              driftPts: track.isDriftTrack ? Math.round(s.driftPts) : null,
              until: now + 2600,
            });
          }
        }
      }

      // Live Ghost Frame (Licenses / Daily only)
      let ghostFrame = null;
      let liveGhostDelta = null;
      if (activeGhostTraj?.frames?.length) {
        ghostFrame = sampleTougeGhostFrame(activeGhostTraj, s.startedDriving ? s.elapsed : 0);
        if (s.startedDriving && !raceLocked && ghostFrame) {
          const gCenter = rearAxleToBodyCenter(ghostFrame.rx, ghostFrame.ry, ghostFrame.theta, activeGhostCarSpec);
          const gEval = evaluateTougePosition(gCenter.cx, gCenter.cy, track);
          const distDiff = trackEval.spinePt.dist - gEval.spinePt.dist;
          const refSpeed = Math.max(6, s.v, ghostFrame.speed || 10);
          liveGhostDelta = Number((-distDiff / refSpeed).toFixed(2));
        }
      }

      // ==================== 6b. 1V1 CAT & MOUSE GAP & VICTORY / DEFEAT RESOLUTION ====================
      let liveDuelGapM = 0;
      let liveDuelGapSec = 0;
      if (isRivalDuel && rv.active) {
        const rDist = track.spine[rv.spineIdx]?.dist || 0;
        liveDuelGapM = Number((trackEval.spinePt.dist - rDist).toFixed(1));
        const avgV = Math.max(8, (s.v + rv.v) * 0.5);
        liveDuelGapSec = Number((liveDuelGapM / avgV).toFixed(2));

        const distFinish = Math.hypot(cx - track.finish.x, cy - track.finish.y);
        const playerFinished =
          s.maxProgress > 0.72 &&
          (trackEval.progress >= 0.965 ||
            (trackEval.spineIdx >= track.finish.spineIdx - 4 && distFinish <= track.finish.halfW * 1.1));
        const rivalFinished = rv.spineIdx >= track.finish.spineIdx;

        // Early Sudden-Death KO Escape (+58m / -68m after 60% of the mountain pass) or Dirty Disqualification
        const dirtyDisqualified = s.dirtyHits >= 3;
        const playerEscapeKO = trackEval.progress >= 0.6 && liveDuelGapM >= 58 && !dirtyDisqualified;
        const rivalEscapeKO = (rv.spineIdx / Math.max(1, track.spine.length - 1)) >= 0.6 && liveDuelGapM <= -68;

        if (!s.duelOutcome && (dirtyDisqualified || playerEscapeKO || rivalEscapeKO || playerFinished || rivalFinished)) {
          let playerWon = false;
          let verdictReason = '';

          if (dirtyDisqualified) {
            playerWon = false;
            verdictReason = 'DESCALIFICADO POR 3 EMBESTIDAS SUCIAS';
          } else if (playerEscapeKO) {
            playerWon = true;
            verdictReason = '¡K.O. TÉCNICO! ESCAPE DECISIVO EN LA NIEBLA (+58 m)';
          } else if (rivalEscapeKO) {
            playerWon = false;
            verdictReason = 'EL JEFE SE ESCAPÓ FUERA DE ALCANCE VISUAL';
          } else if (duelRole === 'chaser') {
            if (liveDuelGapM >= 0.2) {
              playerWon = true;
              verdictReason = '¡ADELANTAMIENTO LIMPIO EN PLENO TOUGE!';
            } else if (liveDuelGapM >= -3.6) {
              playerWon = true;
              verdictReason = '¡VICTORIA CAT & MOUSE POR PRESIÓN AL PARACHOQUES!';
            } else {
              playerWon = false;
              verdictReason = 'EL LÍDER DEFENDIÓ LA PUNTA HASTA LA META';
            }
          } else {
            // Leader role: started ~16m ahead, must hold the lead (> +2.0m) without getting passed!
            if (liveDuelGapM >= 2.0) {
              playerWon = true;
              verdictReason = '¡DEFENSA IMPENETRABLE DE LA PUNTA!';
            } else {
              playerWon = false;
              verdictReason = 'EL PERSEGUIDOR RECORTÓ TU VENTAJA EN LA META';
            }
          }

          const alreadyBeaten = defeatedRivals.includes(activeRival.id);
          const isManual = transmissionMode === 'MT';
          let cashEarned = 0;
          if (playerWon) {
            const basePurse = alreadyBeaten ? Math.round(activeRival.cashPrize * 0.25) : activeRival.cashPrize;
            const cleanBonus = s.dirtyHits === 0 ? 35 : 0;
            cashEarned = Math.round((basePurse + cleanBonus) * (isManual ? 1.15 : 1));
            onEarnTrackReward?.(cashEarned);
            onRivalDefeated?.(activeRival);
            workshopAudio.playStamp('honest');
            workshopAudio.playCashRegister();
          } else {
            workshopAudio.playStamp('wrong');
          }

          workshopAudio.silenceEngine();
          s.duelOutcome = {
            victory: playerWon,
            reason: verdictReason,
            gapSec: liveDuelGapSec,
            gapM: liveDuelGapM,
            elapsed: Number(s.elapsed.toFixed(2)),
            dirtyHits: s.dirtyHits,
            cashEarned,
            firstTimeDefeat: playerWon && !alreadyBeaten,
            isManual,
          };
        }
      }

      // Standard Finish Line (Licenses / Drift Dojo / Daily)
      const distFinish = Math.hypot(cx - track.finish.x, cy - track.finish.y);
      if (
        !isRivalDuel &&
        !s.won &&
        s.maxProgress > 0.75 &&
        (trackEval.progress >= 0.965 ||
          (trackEval.spineIdx >= track.finish.spineIdx - 4 && distFinish <= track.finish.halfW * 1.1))
      ) {
        const finalElapsed = Number(s.elapsed.toFixed(2));
        const totalDriftPts = Math.round(s.driftPts);
        const apexDone = Object.keys(s.apexHits).length;
        const avgErrM = Number((s.idealSamples > 0 ? s.idealErrSum / s.idealSamples : 1.5).toFixed(2));
        const torqueZonePct = s.throttleSec > 0.4 ? Math.round((s.torqueZoneSec / s.throttleSec) * 100) : 80;
        const targets = isDaily ? dailyChallenge.targets : track.targetTimesSec;

        let stars = 1;
        if (track.isDriftTrack && track.targetDriftPts) {
          if (totalDriftPts >= track.targetDriftPts.gold && s.offRoadSec < 2.0) stars = 3;
          else if (totalDriftPts >= track.targetDriftPts.silver) stars = 2;
        } else if (
          finalElapsed <= targets.gold &&
          s.offRoadSec < 0.8 &&
          apexDone >= Math.max(1, track.apexes.length - 1)
        ) {
          stars = 3;
        } else if (finalElapsed <= targets.silver && s.offRoadSec < 2.2) {
          stars = 2;
        }

        const isManual = transmissionMode === 'MT';
        const prevRec = tougeRecords[recordKey];
        const isNewBest = track.isDriftTrack
          ? !prevRec || totalDriftPts > (prevRec.driftPts || 0)
          : !prevRec || finalElapsed < prevRec.elapsed;

        let cashEarned = 0;
        let prizeReason = '';
        if (isDaily) {
          const alreadyClaimedToday = Boolean(dailyCompletedDates?.[todayKey]);
          if (!alreadyClaimedToday) {
            const medalMul = stars === 3 ? 1.0 : stars === 2 ? 0.75 : 0.5;
            cashEarned = Math.round(dailyChallenge.cashPrize * medalMul * (isManual ? 1.15 : 1));
            prizeReason = `BOLSA RETO DIARIO (${stars}★${isManual ? ' + BONO MT' : ''})`;
            onMarkDailyCompleted?.(todayKey, stars, finalElapsed);
          } else if (isNewBest) {
            cashEarned = isManual ? 35 : 25;
            prizeReason = 'MEJORA DE TIEMPO DIARIO';
          }
        } else {
          const prevStars = tougeStars?.[track.id] || 0;
          if (stars > prevStars) {
            const starDiff = stars - prevStars;
            cashEarned = Math.round(
              (track.cashReward * (starDiff / 3) + (stars === 3 ? 40 : 0)) * (isManual ? 1.15 : 1),
            );
            prizeReason = `NUEVAS ESTRELLAS ${track.number} (${stars}★${isManual ? ' + BONO MT' : ''})`;
          } else if (isNewBest) {
            cashEarned = Math.round(30 * (isManual ? 1.15 : 1));
            prizeReason = track.isDriftTrack ? 'NUEVO RÉCORD DE DERRAPE' : 'BONO NUEVO RÉCORD PERSONAL';
          } else {
            cashEarned = isManual ? 18 : 12;
            prizeReason = 'SESIÓN DE PILOTO COMPLETADA';
          }
          onUpdateTougeStar?.(track.id, stars);
        }

        if (cashEarned > 0) {
          onEarnTrackReward?.(cashEarned);
        }

        const refTotal = activeGhostTraj?.totalDuration ?? kenjiGhost?.totalDuration ?? null;
        const finalSplits = [
          ...s.sectorSplitsList,
          {
            id: 'META',
            time: finalElapsed,
            delta: !track.isDriftTrack && refTotal != null ? Number((finalElapsed - refTotal).toFixed(2)) : null,
          },
        ];

        const finalFrames = [
          ...ghostRecordingRef.current.frames,
          {
            t: finalElapsed,
            rx: Number(s.rx.toFixed(2)),
            ry: Number(s.ry.toFixed(2)),
            theta: Number(s.theta.toFixed(3)),
            steerDeg: 0,
            gear: activeCarSpec.gears[s.gearIdx] || '2',
            speed: Number(s.v.toFixed(2)),
          },
        ];

        const generatedCode = encodeGhostShareCode({
          trackId: track.id,
          carId: activeCarSpec.id,
          elapsed: finalElapsed,
          driverName,
          isManual,
          frames: finalFrames,
        });
        setLastShareCode(generatedCode);

        if (isNewBest && finalFrames.length >= 4) {
          const secMap = {};
          s.sectorSplitsList.forEach((spItem) => {
            secMap[spItem.id] = spItem.time;
          });
          setTougeRecords((prev) => {
            const next = {
              ...prev,
              [recordKey]: {
                trackId: track.id,
                carId: activeCarSpec.id,
                stars: Math.max(stars, prev[recordKey]?.stars || 0),
                elapsed: finalElapsed,
                driftPts: totalDriftPts,
                isManual,
                sectorTimes: secMap,
                shareCode: generatedCode,
                frames: finalFrames,
              },
            };
            try {
              window.localStorage.setItem(TOUGE_RECORDS_KEY, JSON.stringify(next));
            } catch {
              // ignore
            }
            return next;
          });
        }

        s.won = {
          stars,
          elapsed: finalElapsed,
          driftPts: totalDriftPts,
          maxDriftDeg: s.maxDriftDeg,
          handbrakeUsed: s.handbrakeUsed,
          goldTargetSec: targets.gold,
          isNewBest,
          isManual,
          cashEarned,
          prizeReason,
          apexDone,
          apexTotal: track.apexes.length,
          apexHitsMap: { ...s.apexHits },
          offRoadSec: Number(s.offRoadSec.toFixed(1)),
          understeerSec: Number(s.understeerSec.toFixed(1)),
          oversteerSec: Number(s.oversteerSec.toFixed(1)),
          luggingSec: Number(s.luggingSec.toFixed(1)),
          torqueZonePct,
          maxBrakeTempC: Math.round(s.maxBrakeTempC),
          lateBrakeCount: s.lateBrakeCount,
          avgErrM,
          exitKmh: Math.round(s.v * 3.6),
          sectorSplits: finalSplits,
          telemetrySamples: [...telemetrySamplesRef.current],
        };

        workshopAudio.silenceEngine();
        workshopAudio.playCashRegister();
      }

      // Live Kenji Radio Coaching
      let coachMsg = track.hint;
      let mentorMood = 'point';
      if (isRivalDuel) {
        if (s.dirtyHits > 0 && now - s.lastCarBumpAt < 2500) {
          mentorMood = 'warn';
          coachMsg = `¡Cuidado con el parachoques (${s.dirtyHits}/3 toques)! En el Touge se adelanta por trazada, no empujando.`;
        } else if (slipstreamNow) {
          mentorMood = 'proud';
          coachMsg = '¡Estás en su REBUFO (+9% empuje)! Asómate por la cuerda interna en la próxima frenada.';
        } else if (liveDuelGapM > 2) {
          mentorMood = 'proud';
          coachMsg = `¡Vas LÍDER (+${Math.abs(liveDuelGapSec).toFixed(2)}s)! Cuida tus frenos y cierra los ápices sin salirte.`;
        } else {
          coachMsg = `${activeRival.aiStyleTag}. Estudia dónde frena su ${activeRival.carSpec.shortName} y ataca la salida.`;
        }
      } else if (track.isDriftTrack) {
        const inEbrakeZone = (track.driftZones || []).some(
          (dz) => dz.kind === 'ebrake' && trackEval.progress >= dz.uStart && trackEval.progress <= dz.uEnd,
        );
        if (trackEval.offRoad) {
          mentorMood = 'warn';
          coachMsg = 'Saliste al pasto (corta el combo): suelta gas suave y retoma el asfalto.';
        } else if (driftDegNow >= 20 && driftDegNow <= 50) {
          mentorMood = 'proud';
          coachMsg = `¡DERRAPE PERFECTO A ${driftDegNow}°! Sostén ese contravolante y dosifica GAS en ${activeCarSpec.gears[s.gearIdx]}ª.`;
        } else if (driftDegNow > 50) {
          mentorMood = 'warn';
          coachMsg = `¡Ángulo muy cruzado (${driftDegNow}°)! Mete más CONTRAVOLANTE y alivia un pelo el gas para no trompear.`;
        } else if (inEbrakeZone) {
          mentorMood = 'point';
          coachMsg = '¡AHORA! Gira hacia el vértice y da un toque corto a ESPACIO / MANO para soltar la cola.';
        }
      } else if (s.moneyShiftFlash > 0.05) {
        mentorMood = 'warn';
        coachMsg = '¡Protección de sincronizador! Frena un poco más antes de meter una marcha tan corta.';
      } else if (brakeFadeActive) {
        mentorMood = 'warn';
        coachMsg = `¡Frenos hirviendo (${Math.round(s.brakeTempC)} °C)! Rebaja con M- (Q) para enfriar usando FRENO MOTOR.`;
      } else if (driftDegNow >= 18) {
        mentorMood = 'proud';
        coachMsg = `¡Rotación limpia a ${driftDegNow}°! Acompaña con contravolante y apunta a la salida.`;
      } else if (driveState === 'understeer') {
        mentorMood = 'warn';
        coachMsg = '¡Subviraje delantero! Alivia gas o ajusta el reparto de frenos hacia atrás en el Garaje.';
      } else if (trackEval.offRoad) {
        mentorMood = 'warn';
        coachMsg = 'Mordiste el pasto exterior: sin volantazos bruscos, vuelve suave al asfalto.';
      } else if (isLugging && gradePct >= 4) {
        mentorMood = 'warn';
        coachMsg = `¡Se ahoga en subida (+${Math.round(gradePct)}%)! Baja marcha (M- / Q) para entrar en banda de par.`;
      } else if (engineBrakingActive && gradePct <= -4) {
        mentorMood = 'proud';
        coachMsg = `¡Excelente descenso (${Math.round(gradePct)}%)! Reteniendo con freno motor y discos frescos.`;
      } else if (isOverspeed) {
        mentorMood = 'warn';
        coachMsg = '¡Línea ROJA! Frena firme en recta antes de meter volante.';
      }

      const camHeading = s.v > 2.5 ? s.velTheta : s.theta;
      const lookAhead = Math.min(13.5, 2.2 + s.v * 0.42);
      const targetCamX = cx + Math.cos(camHeading) * lookAhead;
      const targetCamY = cy + Math.sin(camHeading) * lookAhead;
      const camLerp = 1 - Math.exp(-6.8 * dt);
      s.camX += (targetCamX - s.camX) * camLerp;
      s.camY += (targetCamY - s.camY) * camLerp;

      if (!raceLocked) {
        workshopAudio.updateEngine({
          rpm: s.rpm,
          throttle: gasPressed ? 0.78 : engineBrakingActive ? 0.2 : 0.06,
          ignitionState: 'RUN',
          faultEffect: 'normal',
          tireScrub,
          driftSlip: driftSlipAudio,
          handbrake: ebrakePressed && s.v > 2.5,
          offRoad: trackEval.offRoad && s.v > 1.5,
          turboBoost: hasTurboSound
            ? lagSec > 0.05
              ? s.turboSpool
              : Math.min(1, s.rpm / activeCarSpec.redlineRpm)
            : 0,
          engineBrake: engineBrakingActive,
          revCut: hitRevLimiter,
          lateralLoad: Math.min(1, Math.abs(s.steerDeg) / activeCarSpec.maxSteerDeg),
        });
      }

      renderTougeCanvas({
        canvas: canvasRef.current,
        stageEl: stageRef.current,
        track,
        carSpec: activeCarSpec,
        sim: s,
        braking: brakePressed,
        handbrake: ebrakePressed,
        driftDeg: driftDegNow,
        idealProfile,
        lineAssistMode: track.isDriftTrack && lineAssistMode === 'dynamic' ? 'apex_only' : lineAssistMode,
        ghostFrame,
        ghostCarSpec: activeGhostCarSpec,
        ghostLabel:
          ghostMode === 'rival' && rivalGhost
            ? rivalGhost.driverName
            : ghostMode === 'personal'
              ? 'MI RÉCORD'
              : 'KENJI PRO',
        ghostIsRival: ghostMode === 'rival',
        liveRival: isRivalDuel && rv.active ? { ...rv, spec: activeRival.carSpec, bossName: activeRival.name.split(' ')[0] } : null,
        skidMarks: skidMarksRef.current,
        smokeParticles: smokeParticlesRef.current,
        now,
      });

      uiAcc += dt;
      if (uiAcc >= 0.075 || s.won || s.duelOutcome) {
        uiAcc = 0;
        setSteerDegUI(Math.round(s.steerDeg));
        setHud({
          speedKmh: Math.round(s.v * 3.6),
          rpm: Math.round(s.rpm),
          gearLabel: activeCarSpec.gears[s.gearIdx] || '1',
          gradePct: sp.gradePct || 0,
          elevM: Math.round(sp.elevM || 0),
          progressPct: Math.round(trackEval.progress * 100),
          brakeTempC: Math.round(s.brakeTempC),
          brakeFade: brakeFadeActive,
          engineBraking: engineBrakingActive,
          handbrakeActive: ebrakePressed,
          lugging: isLugging,
          shiftAlert: s.rpm >= activeCarSpec.redlineRpm * 0.92,
          turboSpoolPct: Math.round(s.turboSpool * 100),
          slipstreamActive: slipstreamNow,
          gripPct,
          driftDeg: driftDegNow,
          driftPts: Math.round(s.driftPts),
          activeSlidePts: Math.round(s.activeSlidePts),
          driveState,
          apexDone: Object.keys(s.apexHits).length,
          apexTotal: track.apexes.length,
          elapsed: Number(s.elapsed.toFixed(1)),
          ghostDelta: liveGhostDelta,
          duelGapM: liveDuelGapM,
          duelGapSec: liveDuelGapSec,
          duelPlayerAhead: liveDuelGapM >= 0,
          dirtyHits: s.dirtyHits,
          duelOutcome: s.duelOutcome,
          coach: coachMsg,
          mentorMood,
          won: s.won,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    track,
    activeCarSpec,
    activeGhostCarSpec,
    hasTurboSound,
    idealProfile,
    rivalProfile,
    isRivalDuel,
    activeRival,
    duelRole,
    duelIntroOpen,
    defeatedRivals,
    lineAssistMode,
    transmissionMode,
    surfaceMuMul,
    activeGhostTraj,
    kenjiGhost,
    ghostMode,
    rivalGhost,
    isDaily,
    dailyChallenge,
    todayKey,
    dailyCompletedDates,
    tougeRecords,
    recordKey,
    tougeStars,
    driverName,
    onEarnTrackReward,
    onMarkDailyCompleted,
    onUpdateTougeStar,
    onRivalDefeated,
  ]);

  const filteredTracks = useMemo(() => {
    if (licenseFilter === 'ALL') return TOUGE_TRACKS;
    return TOUGE_TRACKS.filter((t) => t.license === licenseFilter);
  }, [licenseFilter]);

  const handleLoadRivalCode = () => {
    const res = decodeGhostShareCode(rivalCodeInput);
    if (!res.ok) {
      setRivalStatusMsg({ ok: false, text: res.error });
      return;
    }
    const gData = res.data;
    setRivalGhost(gData);
    setGhostMode('rival');
    const matchIdx = TOUGE_TRACKS.findIndex((t) => t.id === gData.trackId);
    if (matchIdx >= 0) {
      setSubMode('licenses');
      setTrackIdx(matchIdx);
      setRivalStatusMsg({
        ok: true,
        text: `¡Fantasma de ${gData.driverName} (${gData.elapsed.toFixed(2)}s) listo en la línea de salida!`,
      });
    } else {
      setRivalStatusMsg({
        ok: true,
        text: `¡Fantasma de ${gData.driverName} cargado!`,
      });
      resetRun();
    }
  };

  const handleCopySavedRecordCode = async () => {
    const code = savedRecord?.shareCode;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // ignore
    }
    setPersonalCopied(true);
    setTimeout(() => setPersonalCopied(false), 2400);
  };

  const steeringWheelDeg = Math.round(steerDegUI * activeCarSpec.steerRatio);
  const rpmPct = Math.min(100, Math.round((hud.rpm / activeCarSpec.redlineRpm) * 100));
  const sweetStartPct = Math.round((activeCarSpec.torquePeakLow / activeCarSpec.redlineRpm) * 100);
  const mentorAvatar = mentorSprites[hud.mentorMood] || mentorSprites.point || '/media/volvo-perfil.jpg';
  const rivalPortrait =
    clientSprites[activeRival.portraitKey] || mentorSprites.warn || '/media/volvo-perfil.jpg';
  const currentSong = audioState.track;

  return (
    <div className="ws-parking-stage-root fullscreen-drive pilot-academy-root">
      {/* ==================== TOP SLIM BAR ==================== */}
      <header className="ws-parking-topbar slim-drive-bar pilot-topbar">
        <div className="pilot-topbar-left">
          <button type="button" className="game-icon-btn slim-icon-btn" onClick={onBack} title="Volver al Taller">
            <ArrowLeft size={15} /> <span>Taller</span>
          </button>

          {/* 4-MODE SWITCH: LICENSES | DRIFT DOJO | NIGHT 1V1 DUELS | DAILY TOUGE */}
          <div className="pilot-mode-switch" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={subMode === 'licenses'}
              className={subMode === 'licenses' ? 'active' : ''}
              onClick={() => setSubMode('licenses')}
            >
              <Trophy size={12} /> Licencias (8)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isDrift}
              className={`drift-tab ${isDrift ? 'active' : ''}`}
              onClick={() => setSubMode('drift')}
            >
              <Wind size={12} /> Escuela Derrape
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRivalDuel}
              className={`rivals-tab ${isRivalDuel ? 'active' : ''}`}
              onClick={() => {
                setSubMode('rivals');
                setDuelIntroOpen(true);
              }}
            >
              <Moon size={12} /> Duelos 1v1 ({defeatedRivals.length}/{TOUGE_RIVALS.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isDaily}
              className={`daily-tab ${isDaily ? 'active' : ''}`}
              onClick={() => setSubMode('daily')}
            >
              <Flame size={12} /> Diario {dailyCompletedDates?.[todayKey] ? '✓' : `+$${dailyChallenge.cashPrize}`}
            </button>
          </div>
        </div>

        {/* RIGHT CONTROLS: CAR / DYNO GARAGE, MT/AT, LINE, GHOST & LIVE RADIO TOUGE FM */}
        <div className="pilot-topbar-right">
          {isDrift && garageCarSpec.id === 'mazda3-bp' ? (
            <button
              type="button"
              className="pilot-car-pill-btn drift-loaner"
              onClick={() => setUseLoanerDriftCar((v) => !v)}
              title="Alternar entre el AE86 RWD de Escuela prestado por Kenji y tu auto del Garaje"
            >
              <Wind size={12} />
              <span>
                {useLoanerDriftCar ? 'AE86 Escuela RWD (Gratis)' : `${garageCarSpec.shortName} (FWD)`}
              </span>
            </button>
          ) : !isDaily ? (
            <button
              type="button"
              className="pilot-car-pill-btn"
              onClick={onOpenGarage}
              title="Abrir Garaje Proyecto, Sala Dyno y Estética"
            >
              <Wrench size={12} />
              <span>
                {activeCarSpec.shortName} · <em>{activeCarSpec.powerHp} CV</em>
              </span>
            </button>
          ) : (
            <span className="pilot-daily-spec-pill">
              🔒 {activeCarSpec.shortName} ({dailyChallenge.buildLabel})
            </span>
          )}

          <button
            type="button"
            className={`pilot-assist-pill ${transmissionMode === 'MT' ? 'mt-active' : 'at-active'}`}
            onClick={() => setTransmissionMode((m) => (m === 'MT' ? 'AT' : 'MT'))}
            title="Alternar Caja Manual Secuencial (+15% Bono $) vs. Automática Asistida (Tecla M)"
          >
            <Gauge size={12} />
            {transmissionMode === 'MT' ? 'MT (+15%)' : 'AT Auto'}
          </button>

          {!isDrift && (
            <button
              type="button"
              className={`pilot-assist-pill ${lineAssistMode === 'dynamic' ? 'line-on' : ''}`}
              onClick={() =>
                setLineAssistMode((m) => (m === 'dynamic' ? 'apex_only' : m === 'apex_only' ? 'off' : 'dynamic'))
              }
              title="Alternar Línea Ideal Dinámica Tricolor"
            >
              {lineAssistMode === 'off' ? <EyeOff size={12} /> : <Eye size={12} />}
              {lineAssistMode === 'dynamic' ? 'Línea 3C' : lineAssistMode === 'apex_only' ? 'Ápices' : 'Pura'}
            </button>
          )}

          {!isDrift && !isRivalDuel && (
            <>
              <button
                type="button"
                className={`pilot-assist-pill ${ghostMode !== 'off' ? 'ghost-on' : ''}`}
                onClick={() =>
                  setGhostMode((g) =>
                    g === 'kenji'
                      ? savedRecord
                        ? 'personal'
                        : rivalGhost
                          ? 'rival'
                          : 'off'
                      : g === 'personal'
                        ? rivalGhost
                          ? 'rival'
                          : 'off'
                        : g === 'rival'
                          ? 'off'
                          : 'kenji',
                  )
                }
              >
                <Ghost size={12} />
                {ghostMode === 'kenji'
                  ? 'Kenji'
                  : ghostMode === 'personal'
                    ? 'Mi Récord'
                    : ghostMode === 'rival'
                      ? 'Rival'
                      : 'Off'}
              </button>

              <button
                type="button"
                className={`pilot-assist-pill ${ghostDrawerOpen ? 'line-on' : ''}`}
                onClick={() => setGhostDrawerOpen((v) => !v)}
                title="Importar o compartir Código Fantasma (PM1-...)"
              >
                <Share2 size={12} /> Rival
              </button>
            </>
          )}

          <button type="button" className="game-icon-btn slim-icon-btn" onClick={resetRun} title="Reiniciar (X)">
            <RotateCcw size={14} />
          </button>

          <button
            type="button"
            className={`pilot-radio-live-pill ${audioState.enabled && !audioState.musicPaused ? 'playing' : ''}`}
            onClick={() => {
              if (!audioState.enabled) workshopAudio.setEnabled(true);
              workshopAudio.nextTrack();
            }}
            title="Cambiar canción de Radio Touge FM mientras corres (Tecla N)"
          >
            <Disc3 size={13} className={audioState.enabled && !audioState.musicPaused ? 'spin-disc' : ''} />
            <span className="radio-song-name">{audioState.enabled ? currentSong?.title : 'Activar Música'}</span>
            <SkipForward size={11} />
          </button>

          <RadioTougeWidget iconOnly />
        </div>
      </header>

      {/* ==================== TRACK / BOSS STRIP ==================== */}
      {subMode === 'licenses' && (
        <div className="pilot-track-strip-bar">
          <div className="pilot-license-filters">
            {['ALL', 'B', 'A', 'S'].map((lic) => {
              const tierMeta = LICENSE_TIERS.find((t) => t.id === lic);
              return (
                <button
                  key={lic}
                  type="button"
                  className={`pilot-lic-filter ${licenseFilter === lic ? 'active' : ''} lic-${lic}`}
                  onClick={() => setLicenseFilter(lic)}
                  title={tierMeta ? `${tierMeta.code}: ${tierMeta.desc}` : 'Ver los 8 circuitos'}
                >
                  {lic === 'ALL' ? 'Todas (8)' : `Lic. ${lic}`}
                </button>
              );
            })}
          </div>

          <div className="game-level-strip">
            {filteredTracks.map((tr) => {
              const realIdx = TOUGE_TRACKS.findIndex((t) => t.id === tr.id);
              const stars = tougeStars?.[tr.id] || 0;
              const rec = tougeRecords[tr.id];
              return (
                <button
                  key={tr.id}
                  type="button"
                  className={`game-lvl-pill pilot-track-pill ${realIdx === trackIdx ? 'active' : ''} ${stars > 0 ? 'done' : ''}`}
                  onClick={() => setTrackIdx(realIdx)}
                >
                  <span className={`lic-tag lic-${tr.license}`}>{tr.number}</span>
                  <span>{tr.shortTitle}</span>
                  <small className="slope-tag">{tr.slopeSummary}</small>
                  {stars > 0 && <em>{'★'.repeat(stars)}</em>}
                  {rec?.elapsed && <small className="best-sec">{rec.elapsed.toFixed(1)}s</small>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isDrift && (
        <div className="pilot-track-strip-bar drift-strip-bar">
          <span className="drift-school-badge">
            <Wind size={12} /> DOJO DRIFT · ESPACIO = FRENO DE MANO
          </span>
          <div className="game-level-strip">
            {DRIFT_TRACKS.map((tr, idx) => {
              const stars = tougeStars?.[tr.id] || 0;
              const rec = tougeRecords[tr.id];
              return (
                <button
                  key={tr.id}
                  type="button"
                  className={`game-lvl-pill pilot-track-pill ${idx === driftIdx ? 'active' : ''} ${stars > 0 ? 'done' : ''}`}
                  onClick={() => setDriftIdx(idx)}
                >
                  <span className="lic-tag lic-D">{tr.number}</span>
                  <span>{tr.shortTitle}</span>
                  <small className="slope-tag">Oro ≥ {tr.targetDriftPts.gold} pts</small>
                  {stars > 0 && <em>{'★'.repeat(stars)}</em>}
                  {rec?.driftPts > 0 && <small className="best-sec">{rec.driftPts} pts</small>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isRivalDuel && (
        <div className="pilot-track-strip-bar rivals-strip-bar">
          <span className="rivals-night-badge">
            <Swords size={12} /> TOUGE NOCTURNO 1v1 · CAT &amp; MOUSE
          </span>
          <div className="game-level-strip">
            {TOUGE_RIVALS.map((rv, idx) => {
              const beaten = defeatedRivals.includes(rv.id);
              return (
                <button
                  key={rv.id}
                  type="button"
                  className={`game-lvl-pill pilot-track-pill rival-boss-pill ${idx === rivalIdx ? 'active' : ''} ${beaten ? 'done' : ''}`}
                  onClick={() => {
                    setRivalIdx(idx);
                    setDuelIntroOpen(true);
                    workshopAudio.playVoiceBlip('client');
                  }}
                >
                  <span className={`lic-tag ${rv.order === 5 ? 'lic-S' : 'lic-A'}`}>#{rv.order}</span>
                  <span>{rv.name.split(' ')[0]}</span>
                  <small className="slope-tag">{rv.carSpec.shortName}</small>
                  {beaten ? <em>✓ VENCIDO</em> : <small className="best-sec">+${rv.cashPrize}</small>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isDaily && (
        <div className="pilot-daily-banner">
          <div className="daily-banner-left">
            <span className="daily-seed-badge">
              <Flame size={12} /> {dailyChallenge.seedCode}
            </span>
            <strong>
              {dailyChallenge.track.number} · {dailyChallenge.track.shortTitle} ({dailyChallenge.track.slopeSummary})
            </strong>
            <span className="daily-cond-pill">{dailyChallenge.condition.badge}</span>
          </div>
          <div className="daily-banner-targets">
            <span>🥉 ≤ {dailyChallenge.targets.bronze}s</span>
            <span>🥈 ≤ {dailyChallenge.targets.silver}s</span>
            <span className="gold">🥇 Oro ≤ {dailyChallenge.targets.gold}s</span>
            {savedRecord && <strong className="my-daily-best">Tu mejor hoy: {savedRecord.elapsed.toFixed(2)}s</strong>}
          </div>
        </div>
      )}

      {/* ==================== RIVAL GHOST CODE DRAWER ==================== */}
      {ghostDrawerOpen && !isDrift && !isRivalDuel && (
        <section className="pilot-ghost-code-drawer" aria-label="Códigos de Fantasma Compartibles">
          <div className="gcd-row">
            <label className="gcd-callsign">
              <span>Tu Apodo:</span>
              <input
                type="text"
                maxLength={12}
                value={driverName}
                onChange={(e) => {
                  const val = e.target.value.toUpperCase();
                  setDriverName(val);
                  try {
                    window.localStorage.setItem(DRIVER_NAME_KEY, val);
                  } catch {
                    // ignore
                  }
                }}
              />
            </label>

            <div className="gcd-import-group">
              <input
                type="text"
                placeholder="Pega aquí el código PM1-... de tu amigo para retar a su Fantasma"
                value={rivalCodeInput}
                onChange={(e) => setRivalCodeInput(e.target.value)}
              />
              <button type="button" className="anime-btn-accent gcd-btn" onClick={handleLoadRivalCode}>
                <Ghost size={13} /> Cargar Sombra Rival
              </button>
            </div>

            {savedRecord?.shareCode && (
              <button type="button" className="gcd-copy-own-btn" onClick={handleCopySavedRecordCode}>
                {personalCopied ? <Check size={12} /> : <Copy size={12} />}
                {personalCopied ? '¡Copiado!' : `Copiar mi récord (${savedRecord.elapsed.toFixed(2)}s)`}
              </button>
            )}
          </div>
          {rivalStatusMsg && (
            <p className={`gcd-status ${rivalStatusMsg.ok ? 'ok' : 'err'}`}>{rivalStatusMsg.text}</p>
          )}
        </section>
      )}

      {/* ==================== MAIN CANVAS VIEWPORT ==================== */}
      <div ref={stageRef} className="game-viewport">
        <canvas ref={canvasRef} className="game-canvas" />

        {/* TOP HUD: KENJI RADIO + 1V1 GAP PILL + TACHOMETER/BOOST + DRIFT SCORE */}
        <div className="game-hud-top pilot-hud-top">
          <div className={`kenji-parking-card mood-${hud.mentorMood} ${mentorOpen ? 'open' : 'collapsed'}`}>
            <button
              type="button"
              className="kenji-avatar-btn"
              onClick={() => {
                setMentorOpen((v) => !v);
                workshopAudio.playVoiceBlip('mentor');
              }}
            >
              <img src={mentorAvatar} alt="Maestro Kenji" className="kenji-mini-portrait" />
              <span className="kenji-badge">KENJI</span>
            </button>
            {mentorOpen ? (
              <div className="kenji-speech-body">
                <div className="kenji-speech-top">
                  <strong>
                    {isRivalDuel
                      ? `Duelo Jefe #${activeRival.order}`
                      : track.isDriftTrack
                        ? 'Dojo de Derrape'
                        : 'Radio Pista'}{' '}
                    · {track.number} ({activeCarSpec.shortName})
                  </strong>
                  <button type="button" onClick={() => setMentorOpen(false)} aria-label="Minimizar">
                    ▾
                  </button>
                </div>
                <p>{hud.coach}</p>
              </div>
            ) : (
              <button type="button" className="kenji-expand-chip" onClick={() => setMentorOpen(true)}>
                Radio Kenji ▸
              </button>
            )}
          </div>

          <div className="pilot-telemetry-cluster">
            {/* LIVE 1V1 CAT & MOUSE GAP & SLIPSTREAM HUD */}
            {isRivalDuel && (
              <div className={`pilot-duel-gap-box ${hud.duelPlayerAhead ? 'leading' : 'chasing'}`}>
                <small>
                  <Swords size={10} /> {hud.duelPlayerAhead ? 'VAS EN PUNTA' : 'PERSIGUIENDO'}
                </small>
                <strong>
                  {hud.duelGapM >= 0 ? `+${hud.duelGapM.toFixed(1)} m` : `${hud.duelGapM.toFixed(1)} m`}
                </strong>
                <em>
                  {hud.slipstreamActive
                    ? '💨 REBUFO +9%'
                    : `${hud.duelGapSec >= 0 ? `+${hud.duelGapSec.toFixed(2)}` : hud.duelGapSec.toFixed(2)}s`}
                </em>
              </div>
            )}

            {(isDrift || hud.driftDeg >= 14 || hud.driftPts > 40) && (
              <div className={`pilot-drift-score-box ${hud.driftDeg >= 15 ? 'sliding' : ''}`}>
                <small>
                  <Wind size={10} /> DERRAPE {hud.driftDeg >= 14 ? `${hud.driftDeg}°` : ''}
                </small>
                <strong>{hud.driftPts.toLocaleString('es-419')} pts</strong>
                {hud.activeSlidePts >= 15 && <em>+{hud.activeSlidePts}</em>}
              </div>
            )}

            {/* Giant Gear + RPM + Turbo Boost Bar */}
            <div className={`pilot-tach-box ${hud.shiftAlert ? 'shift-flash' : ''} ${hud.lugging ? 'lug-warn' : ''}`}>
              <div className={`pilot-gear-digit ${hud.shiftAlert ? 'redline' : ''}`}>
                <small>{transmissionMode}</small>
                <strong>{hud.gearLabel}</strong>
              </div>
              <div className="pilot-tach-right">
                <div className="pilot-tach-numbers">
                  <strong>
                    {hud.speedKmh} <small>km/h</small>
                  </strong>
                  <span className="rpm-num">{hud.rpm} RPM</span>
                </div>
                <div className="pilot-rpm-bar-track">
                  <div
                    className="pilot-rpm-sweet-zone"
                    style={{ left: `${sweetStartPct}%`, width: `${95 - sweetStartPct}%` }}
                  />
                  <div
                    className={`pilot-rpm-bar-fill ${hud.shiftAlert ? 'red' : rpmPct >= sweetStartPct ? 'sweet' : 'low'}`}
                    style={{ width: `${rpmPct}%` }}
                  />
                </div>
                <div className="pilot-micro-flags">
                  {hud.slipstreamActive ? (
                    <span className="flag-pill ebrake">💨 REBUFO ACTIVO</span>
                  ) : hud.handbrakeActive ? (
                    <span className="flag-pill ebrake-lock">¡FRENO DE MANO!</span>
                  ) : hud.shiftAlert ? (
                    <span className="flag-pill shift">¡SUBE M+!</span>
                  ) : hud.lugging ? (
                    <span className="flag-pill lug">BAJA M- (PAR)</span>
                  ) : activeCarSpec.turboLagSec > 0.1 ? (
                    <span className="flag-pill neutral">
                      BOOST {hud.turboSpoolPct}%
                    </span>
                  ) : hud.engineBraking ? (
                    <span className="flag-pill ebrake">FRENO MOTOR</span>
                  ) : (
                    <span className="flag-pill neutral">
                      {hud.driftDeg >= 14
                        ? `DRIFT ${hud.driftDeg}°`
                        : hud.driveState === 'understeer'
                          ? 'SUBVIRAJE'
                          : `GRIP ${hud.gripPct}%`}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Slope + Brake Temp + Clock */}
            <div className="pilot-env-chips">
              <div
                className={`game-stat-chip slope-chip ${hud.gradePct >= 3.5 ? 'uphill' : hud.gradePct <= -3.5 ? 'downhill' : ''}`}
              >
                <small>
                  <Mountain size={10} /> {hud.elevM}m
                </small>
                <strong>
                  {hud.gradePct >= 1.5
                    ? `▲ +${hud.gradePct}%`
                    : hud.gradePct <= -1.5
                      ? `▼ ${hud.gradePct}%`
                      : '0% PLANO'}
                </strong>
              </div>

              {!isDrift && (
                <div className={`game-stat-chip ${hud.brakeFade ? 'fade-danger' : ''}`}>
                  <small>FRENOS</small>
                  <strong
                    style={{
                      color: hud.brakeFade
                        ? '#FF4D3D'
                        : hud.brakeTempC > activeCarSpec.fadeTempC * 0.82
                          ? '#F2B824'
                          : '#9EE8FF',
                    }}
                  >
                    {hud.brakeTempC}°C
                  </strong>
                </div>
              )}

              <div className="game-stat-chip">
                <small>
                  {isRivalDuel
                    ? `TOQUES ${hud.dirtyHits}/3`
                    : `${isDrift ? 'CLIPS' : 'CRONO'} ${hud.apexDone}/${hud.apexTotal}🎯`}
                </small>
                <strong>
                  {hud.elapsed.toFixed(1)}s
                  {hud.ghostDelta != null && (
                    <em className={`live-delta ${hud.ghostDelta <= 0 ? 'ahead' : 'behind'}`}>
                      {hud.ghostDelta <= 0 ? hud.ghostDelta.toFixed(2) : `+${hud.ghostDelta.toFixed(2)}`}
                    </em>
                  )}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* SECTOR / COLLISION TOAST */}
        {sectorToast && performance.now() < sectorToast.until && !hud.won && !hud.duelOutcome && (
          <div className="pilot-sector-toast" role="status">
            <strong>
              {sectorToast.id} · {sectorToast.time.toFixed(2)}s
            </strong>
            {sectorToast.customWarn ? (
              <span className="behind">{sectorToast.customWarn}</span>
            ) : sectorToast.driftPts != null ? (
              <span className="ahead">{sectorToast.driftPts} PTS DRIFT</span>
            ) : (
              sectorToast.delta != null && (
                <span className={sectorToast.delta <= 0 ? 'ahead' : 'behind'}>
                  {sectorToast.delta <= 0 ? `${sectorToast.delta.toFixed(2)}s ▲` : `+${sectorToast.delta.toFixed(2)}s ▼`}
                </span>
              )
            )}
          </div>
        )}

        {/* ==================== PRE-DUEL ANIME BOSS BRIEFING OVERLAY ==================== */}
        {isRivalDuel && duelIntroOpen && !hud.duelOutcome && (
          <div className="touge-duel-overlay-backdrop" role="dialog" aria-modal="true">
            <div className="touge-duel-card">
              <div className="touge-duel-header">
                <span className="touge-duel-kicker">
                  <Moon size={13} /> DESAFÍO NOCTURNO #{activeRival.order}/5 · {track.number} {track.shortTitle} ({track.slopeSummary})
                </span>
                {defeatedRivals.includes(activeRival.id) && (
                  <span className="touge-duel-beaten-pill">
                    <CheckCircle2 size={12} /> JEFE YA DERROTADO
                  </span>
                )}
              </div>

              <div className="touge-duel-boss-row">
                <img src={rivalPortrait} alt={activeRival.name} className="touge-duel-portrait" />
                <div className="touge-duel-copy">
                  <h3>{activeRival.name}</h3>
                  <span className="touge-duel-team">
                    {activeRival.team} · <strong>{activeRival.carSpec.name}</strong>
                  </span>
                  <blockquote className="touge-duel-quote">{activeRival.introQuote}</blockquote>
                  <div className="touge-duel-intel">
                    <span>🔍 <strong>Estilo IA:</strong> {activeRival.aiStyleTag}</span>
                    <span>
                      🏆 <strong>Bolsa &amp; Trofeo:</strong> +${activeRival.cashPrize} &amp;{' '}
                      <em>{activeRival.unlockVisual.label}</em>
                    </span>
                  </div>
                </div>
              </div>

              <div className="touge-duel-role-picker">
                <span>Elige tu posición en la largada en fila india (Cat &amp; Mouse):</span>
                <div className="touge-role-btns">
                  <button
                    type="button"
                    className={duelRole === 'chaser' ? 'active' : ''}
                    onClick={() => setDuelRole('chaser')}
                  >
                    <Swords size={14} />
                    <div>
                      <strong>Perseguidor (Atacar)</strong>
                      <small>Sales detrás: usa su rebufo y adelántalo o pégate a su parachoques</small>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={duelRole === 'leader' ? 'active' : ''}
                    onClick={() => setDuelRole('leader')}
                  >
                    <Shield size={14} />
                    <div>
                      <strong>Líder (Defender Punta)</strong>
                      <small>Sales 16 m delante: traza fino y resiste su presión hasta la meta</small>
                    </div>
                  </button>
                </div>
              </div>

              <div className="touge-duel-actions">
                <button type="button" className="anime-btn-accent" onClick={onOpenGarage}>
                  <Wrench size={14} /> Ajustar Auto / Dyno ({activeCarSpec.shortName} · {activeCarSpec.powerHp} CV)
                </button>
                <button
                  type="button"
                  className="anime-btn-primary"
                  onClick={() => {
                    workshopAudio.playToolSfx('ignition_on');
                    workshopAudio.ensureDrivingMusic(musicSceneKey);
                    setDuelIntroOpen(false);
                  }}
                >
                  <Play size={15} /> ¡Lanzarse al Duelo Nocturno!
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== POST-DUEL 1V1 VERDICT OVERLAY ==================== */}
        {isRivalDuel && hud.duelOutcome && (
          <div className="touge-duel-overlay-backdrop" role="dialog" aria-modal="true">
            <div className={`touge-duel-card verdict ${hud.duelOutcome.victory ? 'win' : 'lose'}`}>
              <div className="touge-duel-header">
                <span className={`touge-verdict-stamp ${hud.duelOutcome.victory ? 'win' : 'lose'}`}>
                  {hud.duelOutcome.victory ? '🏆 ¡VICTORIA EN EL TOUGE!' : '⚠️ DERROTA EN EL PASO'}
                </span>
                <span className="touge-duel-kicker">{hud.duelOutcome.reason}</span>
              </div>

              <div className="touge-duel-boss-row">
                <img src={rivalPortrait} alt={activeRival.name} className="touge-duel-portrait" />
                <div className="touge-duel-copy">
                  <h3>{activeRival.name}</h3>
                  <blockquote className="touge-duel-quote">
                    {hud.duelOutcome.victory ? activeRival.winQuote : activeRival.loseQuote}
                  </blockquote>

                  <div className="touge-verdict-stats">
                    <div>
                      <small>BRECHA EN META</small>
                      <strong style={{ color: hud.duelOutcome.gapM >= 0 ? '#4CD98B' : '#FF6B4A' }}>
                        {hud.duelOutcome.gapM >= 0 ? `+${hud.duelOutcome.gapM} m` : `${hud.duelOutcome.gapM} m`} (
                        {hud.duelOutcome.gapSec >= 0
                          ? `+${hud.duelOutcome.gapSec.toFixed(2)}s`
                          : `${hud.duelOutcome.gapSec.toFixed(2)}s`}
                        )
                      </strong>
                    </div>
                    <div>
                      <small>ÉTICA DE PISTA</small>
                      <strong>
                        {hud.duelOutcome.dirtyHits === 0
                          ? '100% Limpio (+Bono)'
                          : `${hud.duelOutcome.dirtyHits} Toque(s)`}
                      </strong>
                    </div>
                    <div>
                      <small>BOLSA GANADA</small>
                      <strong style={{ color: '#F2B824' }}>+${hud.duelOutcome.cashEarned}</strong>
                    </div>
                  </div>

                  {hud.duelOutcome.victory && (
                    <div className="touge-trophy-unlock-banner">
                      <Award size={16} />
                      <span>
                        <strong>Trofeo Desbloqueado en tu Garaje ($0):</strong>{' '}
                        {activeRival.unlockVisual.label}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="touge-duel-actions">
                <button
                  type="button"
                  className="anime-btn-accent"
                  onClick={() => {
                    resetRun();
                  }}
                >
                  <RotateCcw size={14} /> Revancha Inmediata
                </button>
                <button type="button" className="anime-btn-accent" onClick={onOpenGarage}>
                  <Wrench size={14} /> Ir al Garaje / Sala Dyno
                </button>
                {hud.duelOutcome.victory && rivalIdx < TOUGE_RIVALS.length - 1 && (
                  <button
                    type="button"
                    className="anime-btn-primary"
                    onClick={() => {
                      setRivalIdx((i) => Math.min(TOUGE_RIVALS.length - 1, i + 1));
                      setDuelIntroOpen(true);
                    }}
                  >
                    <Swords size={14} /> Siguiente Jefe (#{activeRival.order + 1}) →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* POST-LAP TELEMETRY BLACKBOARD (LICENSES / DRIFT / DAILY) */}
        {hud.won && !isRivalDuel && (
          <TelemetryBlackboardModal
            result={hud.won}
            track={track}
            carSpec={activeCarSpec}
            mentorSprites={mentorSprites}
            isDailyMode={isDaily}
            dailyChallenge={dailyChallenge}
            shareCode={lastShareCode}
            driverName={driverName}
            onRepeat={resetRun}
            onOpenGarage={!isDaily ? onOpenGarage : null}
            onNextTrack={
              !isDaily
                ? () => {
                    if (isDrift) {
                      setDriftIdx((i) => (i + 1) % DRIFT_TRACKS.length);
                    } else {
                      setTrackIdx((i) => (i + 1) % TOUGE_TRACKS.length);
                    }
                  }
                : null
            }
          />
        )}

        {/* ==================== TOUCH & DESKTOP CONTROLS ==================== */}
        <div className="game-controls-overlay">
          <div className="game-left-pad">
            <div className="game-pad-mini-row">
              <button
                type="button"
                className="game-pad-chip"
                onClick={() => {
                  releaseAllTouchControls();
                  setSteerUiMode((m) => (m === 'wheel' ? 'arrows' : 'wheel'));
                }}
              >
                <Gamepad2 size={12} /> {steerUiMode === 'wheel' ? 'Flechas' : 'Volante'}
              </button>
              <button
                type="button"
                className="game-pad-chip center"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setSteerImmediate(0);
                }}
                onClick={() => setSteerImmediate(0)}
              >
                <Compass size={12} /> 0°
              </button>
            </div>

            {steerUiMode === 'wheel' ? (
              <div className="game-wheel-dock">
                <div
                  ref={wheelRef}
                  data-touch-hold="true"
                  className="game-rotary-wheel"
                  onContextMenu={(e) => e.preventDefault()}
                  onPointerDown={handleWheelPointerDown}
                  onPointerMove={handleWheelPointerMove}
                  onPointerUp={handleWheelPointerUp}
                  onPointerCancel={handleWheelPointerUp}
                  onLostPointerCapture={handleWheelPointerUp}
                  role="slider"
                  aria-label="Volante táctil"
                  aria-valuenow={steeringWheelDeg}
                  tabIndex={0}
                >
                  <svg
                    viewBox="0 0 120 120"
                    className="game-wheel-svg"
                    style={{ transform: `rotate(${steeringWheelDeg}deg)` }}
                  >
                    <circle cx="60" cy="60" r="50" fill="rgba(16,18,24,0.82)" stroke="#DCE1EA" strokeWidth="10" />
                    <path d="M 52 10 A 50 50 0 0 1 68 10" fill="none" stroke="#F04E32" strokeWidth="11" strokeLinecap="round" />
                    <line x1="15" y1="60" x2="105" y2="60" stroke="#9FA6B2" strokeWidth="8.5" strokeLinecap="round" />
                    <line x1="60" y1="60" x2="60" y2="107" stroke="#9FA6B2" strokeWidth="9" strokeLinecap="round" />
                    <circle cx="60" cy="60" r="17" fill="#1E232D" stroke="#F2B824" strokeWidth="2.5" />
                    <text x="60" y="63" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="800" fill="#F2B824">
                      {activeCarSpec.accentBadge || 'PM'}
                    </text>
                  </svg>
                </div>
                <span className="game-wheel-readout">
                  {steeringWheelDeg > 0 ? `+${steeringWheelDeg}°` : `${steeringWheelDeg}°`}
                </span>
              </div>
            ) : (
              <div className="game-arrow-dock">
                <button
                  type="button"
                  className={`game-steer-arrow ${pedalVisual.left ? 'pressed' : ''}`}
                  {...pedalHoldProps('steerLeftBtn', 'left')}
                  aria-label="Girar izquierda"
                >
                  ◀<small>IZQ</small>
                </button>
                <button
                  type="button"
                  className={`game-steer-arrow ${pedalVisual.right ? 'pressed' : ''}`}
                  {...pedalHoldProps('steerRightBtn', 'right')}
                  aria-label="Girar derecha"
                >
                  ▶<small>DER</small>
                </button>
              </div>
            )}
          </div>

          <div className="game-desktop-kbd-hint">
            <span>
              <strong>W/S · Flechas</strong> Gas / Freno
            </span>
            <span>
              <strong>ESPACIO</strong> Freno de Mano (Drift)
            </span>
            <span>
              <strong>E / Q</strong> Marchas M+/M-
            </span>
            <span>
              <strong>N</strong> Música · <strong>X</strong> Reiniciar
            </span>
          </div>

          <div className="game-right-pad">
            <div className="game-shifter sequential-paddles" role="group" aria-label="Levas secuenciales de marcha">
              <button
                type="button"
                data-touch-hold="true"
                className={`game-shift-btn paddle-up ${hud.shiftAlert ? 'pulse-shift' : ''}`}
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  if (transmissionMode !== 'MT') setTransmissionMode('MT');
                  shiftGear(1);
                }}
                title="Subir marcha (E / Shift)"
              >
                M+
              </button>
              <button
                type="button"
                data-touch-hold="true"
                className={`game-shift-btn paddle-down ${hud.lugging ? 'pulse-down' : ''}`}
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  if (transmissionMode !== 'MT') setTransmissionMode('MT');
                  shiftGear(-1);
                }}
                title="Bajar marcha / Freno motor (Q / Ctrl)"
              >
                M-
              </button>
            </div>

            <button
              type="button"
              className={`game-pedal ebrake-pedal ${pedalVisual.ebrake ? 'pressed' : ''}`}
              {...pedalHoldProps('ebrakeBtn', 'ebrake')}
              aria-label="Freno de mano para iniciar derrape"
              title="Freno de Mano: bloquea el eje trasero para iniciar derrape (Tecla Espacio)"
            >
              <span className="ebrake-grip" aria-hidden="true" />
              <strong>MANO</strong>
              <small>DRIFT</small>
            </button>

            <button
              type="button"
              className={`game-pedal brake-pedal ${pedalVisual.brake ? 'pressed' : ''}`}
              {...pedalHoldProps('brakeBtn', 'brake')}
              aria-label="Pedal de freno de pie"
            >
              <span className="pedal-grooves" aria-hidden="true" />
              <strong>FRENO</strong>
            </button>

            <button
              type="button"
              className={`game-pedal gas-pedal ${pedalVisual.gas ? 'pressed' : ''}`}
              {...pedalHoldProps('gasBtn', 'gas')}
              aria-label="Pedal de acelerador"
            >
              <span className="pedal-grooves" aria-hidden="true" />
              <strong>GAS ({activeCarSpec.gears[gearIdxUI] || '1'})</strong>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 2.5D MOUNTAIN TOUGE, DRIFT ZONES & 1V1 BOSS RENDERER ==================== */

function renderTougeCanvas({
  canvas,
  stageEl,
  track,
  carSpec,
  sim,
  braking,
  handbrake,
  driftDeg,
  idealProfile,
  lineAssistMode,
  ghostFrame,
  ghostCarSpec,
  ghostLabel,
  ghostIsRival,
  liveRival,
  skidMarks,
  smokeParticles,
  now,
}) {
  if (!canvas || !stageEl) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rect = stageEl.getBoundingClientRect();
  const cssW = Math.max(320, Math.round(rect.width));
  const cssH = Math.max(320, Math.round(rect.height));
  const dpr = Math.min(2, window.devicePixelRatio || 1);

  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  const env = track.environment;
  ctx.fillStyle =
    env === 'night_wet_touge'
      ? '#0A121C'
      : env === 'night_touge'
        ? '#0B1118'
        : env === 'sunset_mountain'
          ? '#1A171C'
          : '#121C19';
  ctx.fillRect(0, 0, cssW, cssH);

  const hudTopPad = 76;
  const hudBottomPad = cssW < 720 ? 116 : 94;
  const usableH = Math.max(180, cssH - hudTopPad - hudBottomPad);

  const baseScale = Math.max(13, Math.min(22, Math.min(cssW, usableH) / 22));
  const speedZoom = Math.max(0.75, 1 - (sim.v / 58) * 0.22);
  const scale = baseScale * speedZoom;

  const offsetX = cssW / 2 - sim.camX * scale;
  const offsetY = hudTopPad + usableH / 2 - sim.camY * scale;
  const toX = (mx) => offsetX + mx * scale;
  const toY = (my) => offsetY + my * scale;

  // 1. Topographic Mountain Grid
  ctx.strokeStyle =
    env === 'sunset_mountain' ? 'rgba(242, 184, 36, 0.055)' : 'rgba(110, 190, 235, 0.05)';
  ctx.lineWidth = 1;
  const gridStep = 16;
  const startGX = Math.floor((sim.camX - cssW / scale) / gridStep) * gridStep;
  const endGX = Math.ceil((sim.camX + cssW / scale) / gridStep) * gridStep;
  const startGY = Math.floor((sim.camY - cssH / scale) / gridStep) * gridStep;
  const endGY = Math.ceil((sim.camY + cssH / scale) / gridStep) * gridStep;

  for (let gx = startGX; gx <= endGX; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(toX(gx), 0);
    ctx.lineTo(toX(gx), cssH);
    ctx.stroke();
  }
  for (let gy = startGY; gy <= endGY; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, toY(gy));
    ctx.lineTo(cssW, toY(gy));
    ctx.stroke();
  }

  // 2. 2.5D Cliff Drop-Shadow
  ctx.save();
  ctx.beginPath();
  track.leftEdge.forEach((p, idx) => {
    const hShift = Math.min(18, (track.spine[idx]?.elevM || 0) * 0.35);
    if (idx === 0) ctx.moveTo(toX(p.x) + hShift, toY(p.y) + hShift + 4);
    else ctx.lineTo(toX(p.x) + hShift, toY(p.y) + hShift + 4);
  });
  for (let i = track.rightEdge.length - 1; i >= 0; i--) {
    const hShift = Math.min(18, (track.spine[i]?.elevM || 0) * 0.35);
    ctx.lineTo(toX(track.rightEdge[i].x) + hShift, toY(track.rightEdge[i].y) + hShift + 4);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(4, 7, 12, 0.62)';
  ctx.fill();
  ctx.restore();

  // 3. Main Asphalt Ribbon
  ctx.beginPath();
  track.leftEdge.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
  for (let i = track.rightEdge.length - 1; i >= 0; i--) {
    ctx.lineTo(toX(track.rightEdge[i].x), toY(track.rightEdge[i].y));
  }
  ctx.closePath();
  ctx.fillStyle = env === 'night_wet_touge' ? '#1E2838' : env === 'night_touge' ? '#1D2430' : '#232A36';
  ctx.fill();

  // 3b. Drift Dojo Painted Training Zones
  if (track.driftZones?.length) {
    track.driftZones.forEach((dz) => {
      const i0 = Math.max(0, Math.floor(dz.uStart * (track.spine.length - 1)));
      const i1 = Math.min(track.spine.length - 1, Math.ceil(dz.uEnd * (track.spine.length - 1)));
      if (i1 <= i0) return;

      ctx.save();
      ctx.beginPath();
      for (let i = i0; i <= i1; i++) {
        const p = track.leftEdge[i];
        if (i === i0) ctx.moveTo(toX(p.x), toY(p.y));
        else ctx.lineTo(toX(p.x), toY(p.y));
      }
      for (let i = i1; i >= i0; i--) {
        const p = track.rightEdge[i];
        ctx.lineTo(toX(p.x), toY(p.y));
      }
      ctx.closePath();
      const isEbrake = dz.kind === 'ebrake';
      ctx.fillStyle = isEbrake ? 'rgba(195, 92, 255, 0.22)' : 'rgba(242, 184, 36, 0.14)';
      ctx.fill();
      ctx.strokeStyle = isEbrake ? 'rgba(217, 130, 255, 0.7)' : 'rgba(242, 184, 36, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      const mid = track.spine[Math.floor((i0 + i1) / 2)];
      if (mid && scale >= 10) {
        ctx.fillStyle = isEbrake ? '#F0C8FF' : '#FFE08A';
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(dz.label, toX(mid.x), toY(mid.y));
      }
      ctx.restore();
    });
  }

  // 4. Uphill / Downhill Asphalt Slope Chevrons
  ctx.save();
  for (let i = 8; i < track.spine.length - 8; i += 9) {
    const sp = track.spine[i];
    if (Math.abs(sp.gradePct) < 2.8) continue;
    const isUp = sp.gradePct > 0;
    const px = toX(sp.x);
    const py = toY(sp.y);
    if (px < -40 || px > cssW + 40 || py < -40 || py > cssH + 40) continue;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(sp.angle);
    const intensity = Math.min(0.42, 0.14 + (Math.abs(sp.gradePct) / 14) * 0.28);
    ctx.strokeStyle = isUp
      ? `rgba(255, 190, 64, ${intensity})`
      : `rgba(92, 214, 255, ${intensity})`;
    ctx.lineWidth = 2.4;
    const chevW = scale * (track.roadWidth * 0.26);
    const chevL = scale * 1.15;
    [-0.7, 0.7].forEach((offsetM) => {
      const ox = offsetM * scale;
      ctx.beginPath();
      ctx.moveTo(ox - chevL, -chevW);
      ctx.lineTo(ox + chevL * 0.4, 0);
      ctx.lineTo(ox - chevL, chevW);
      ctx.stroke();
    });
    ctx.restore();

    if (i % 27 === 0 && scale >= 10) {
      const signX = toX(sp.x - sp.nx * (track.roadWidth * 0.66));
      const signY = toY(sp.y - sp.ny * (track.roadWidth * 0.66));
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.fillStyle = isUp ? '#FFD166' : '#80E5FF';
      ctx.textAlign = 'center';
      ctx.fillText(isUp ? `▲+${Math.round(sp.gradePct)}%` : `▼${Math.round(sp.gradePct)}%`, signX, signY);
    }
  }
  ctx.restore();

  // 5. Curbs & Guardrails
  [track.leftEdge, track.rightEdge].forEach((edge) => {
    ctx.strokeStyle = '#EAE4D8';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    edge.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
    ctx.stroke();

    ctx.strokeStyle = track.isDriftTrack ? '#A855F7' : '#E6482E';
    ctx.lineWidth = 3.6;
    ctx.setLineDash([11, 11]);
    ctx.beginPath();
    edge.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
    ctx.stroke();
    ctx.setLineDash([]);
  });

  ctx.strokeStyle = 'rgba(242, 184, 36, 0.24)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([10, 14]);
  ctx.beginPath();
  track.spine.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
  ctx.stroke();
  ctx.setLineDash([]);

  // 6. Dynamic 3-Color Ideal Racing Line
  if (lineAssistMode === 'dynamic' && idealProfile?.maxSpeedMs) {
    ctx.save();
    ctx.lineCap = 'round';
    const playerCompareV = Math.max(sim.v, 3.0);

    for (let i = 0; i < track.idealLine.length - 1; i++) {
      const a = track.idealLine[i];
      const b = track.idealLine[i + 1];
      const axPx = toX(a.x);
      const ayPx = toY(a.y);
      if (axPx < -60 || axPx > cssW + 60 || ayPx < -60 || ayPx > cssH + 60) continue;

      const isBehind = i < sim.spineIdx - 4;
      const vLim = idealProfile.maxSpeedMs[i + 1] || 20;
      const ratio = playerCompareV / Math.max(3, vLim);

      let col = '#35F08E';
      let width = 3.6;
      if (ratio > 1.02) {
        col = '#FF382E';
        width = 5.2;
      } else if (ratio > 0.88) {
        col = '#FFD23F';
        width = 4.3;
      }

      ctx.globalAlpha = isBehind ? 0.2 : 0.9;
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(axPx, ayPx);
      ctx.lineTo(toX(b.x), toY(b.y));
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. Sector Arches
  (track.sectors || []).forEach((sec) => {
    const passed = Boolean(sim.sectorRecorded[sec.id]);
    ctx.save();
    ctx.strokeStyle = passed ? 'rgba(76, 217, 139, 0.7)' : 'rgba(242, 184, 36, 0.72)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(toX(sec.x - sec.nx * sec.halfW), toY(sec.y - sec.ny * sec.halfW));
    ctx.lineTo(toX(sec.x + sec.nx * sec.halfW), toY(sec.y + sec.ny * sec.halfW));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = passed ? '#4CD98B' : '#F2B824';
    ctx.font = '800 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(sec.id, toX(sec.x), toY(sec.y) - 6);
    ctx.restore();
  });

  // 8. Apex / Clipping Point Gates
  if (lineAssistMode !== 'off') {
    track.apexes.forEach((ap) => {
      const hit = Boolean(sim.apexHits[ap.id]);
      ctx.fillStyle = hit
        ? 'rgba(76, 217, 139, 0.28)'
        : track.isDriftTrack
          ? 'rgba(217, 123, 255, 0.26)'
          : 'rgba(79, 209, 255, 0.22)';
      ctx.strokeStyle = hit ? '#4CD98B' : track.isDriftTrack ? '#D97BFF' : '#4FD1FF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(toX(ap.x), toY(ap.y), ap.radius * scale * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hit ? '#4CD98B' : '#F2F6FF';
      ctx.font = '800 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(hit ? '✓ CLIP!' : ap.label, toX(ap.x), toY(ap.y) + 3);
    });
  }

  // 9. Checkered Finish Gate
  const fin = track.finish;
  ctx.save();
  ctx.translate(toX(fin.x), toY(fin.y));
  ctx.rotate(fin.angle + Math.PI / 2);
  const gateW = fin.halfW * 2 * scale;
  const sq = 9;
  const cols = Math.max(4, Math.floor(gateW / sq));
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < 2; r++) {
      ctx.fillStyle = (c + r) % 2 === 0 ? '#FFFDF9' : '#111318';
      ctx.fillRect(-gateW / 2 + c * sq, -sq + r * sq, sq, sq);
    }
  }
  ctx.restore();

  // 10. Rubber Skid Marks
  if (skidMarks.length > 0) {
    for (let i = 0; i < skidMarks.length; i++) {
      const mk = skidMarks[i];
      ctx.fillStyle = mk.kind === 'oversteer' ? 'rgba(14, 16, 22, 0.68)' : 'rgba(10, 12, 16, 0.54)';
      ctx.fillRect(toX(mk.x) - 2.2, toY(mk.y) - 2.2, 4.4, 4.4);
    }
  }

  // 11. Billowing Tire Smoke Particles
  if (smokeParticles.length > 0) {
    ctx.save();
    for (let i = 0; i < smokeParticles.length; i++) {
      const pt = smokeParticles[i];
      ctx.fillStyle = `rgba(226, 234, 246, ${pt.alpha})`;
      ctx.beginPath();
      ctx.arc(toX(pt.x), toY(pt.y), Math.max(3, pt.r * scale), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 12. Ghost Car (Licenses / Daily)
  if (ghostFrame && ghostCarSpec) {
    drawTougeGhostCar(ctx, ghostFrame, ghostCarSpec, ghostLabel, ghostIsRival, toX, toY, scale);
  }

  // 12b. Live Solid Physical Rival Boss Car in 1v1 Night Touge!
  if (liveRival) {
    drawRealisticTopDownCar(ctx, {
      sim: {
        rx: liveRival.rx,
        ry: liveRival.ry,
        theta: liveRival.theta,
        steerDeg: liveRival.steerDeg,
        gear: liveRival.gear,
      },
      vehicle: liveRival.spec,
      braking: liveRival.braking,
      toX,
      toY,
      scale,
      visTheta: liveRival.theta,
      showHeadlights: true,
      headlightRangeM: 5.4,
      showPivotDot: false,
    });

    // Floating Rival Boss Nameplate Pill
    const rbx = toX(liveRival.cx);
    const rby = toY(liveRival.cy) - liveRival.spec.width * scale - 16;
    const rTag = `🔥 ${liveRival.bossName.toUpperCase()} · ${liveRival.gear}ª`;
    ctx.save();
    ctx.font = '800 9.5px "JetBrains Mono", monospace';
    const rtw = ctx.measureText(rTag).width + 14;
    ctx.fillStyle = 'rgba(20, 10, 16, 0.9)';
    ctx.strokeStyle = '#FF5E3A';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(rbx - rtw / 2, rby - 9, rtw, 18, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFE4DC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rTag, rbx, rby + 0.5);
    ctx.restore();
  }

  // 13. Player Project Car (with custom paint, rims, yellow JDM fogs, aero, backfire & slipstream!)
  drawProjectCarOnTrack(ctx, sim, carSpec, braking || handbrake, toX, toY, scale);

  // Floating Live Drift Angle Badge
  if (driftDeg >= 15 && !sim.won && !sim.duelOutcome) {
    const bc = rearAxleToBodyCenter(sim.rx, sim.ry, sim.theta, carSpec);
    const bx = toX(bc.cx);
    const by = toY(bc.cy) - carSpec.width * scale - 18;
    const txt = `💨 ${driftDeg}°`;
    ctx.save();
    ctx.font = '900 10px "JetBrains Mono", monospace';
    const tw = ctx.measureText(txt).width + 12;
    ctx.fillStyle = 'rgba(18, 12, 28, 0.88)';
    ctx.strokeStyle = driftDeg <= 48 ? '#D97BFF' : '#FF5A45';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx - tw / 2, by - 9, tw, 18, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F7E8FF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, bx, by + 0.5);
    ctx.restore();
  }

  // 14. Live Mountain Altimetry Mini-HUD
  if (track.elevGainM >= 3 && cssW >= 520) {
    drawElevationMiniProfile(ctx, track, sim, liveRival, cssW, hudTopPad);
  }

  void now;
  ctx.restore();
}

function drawElevationMiniProfile(ctx, track, sim, liveRival, cssW, hudTopPad) {
  const boxW = 168;
  const boxH = 44;
  const bx = Math.round(cssW / 2 - boxW / 2);
  const by = hudTopPad + 8;

  ctx.save();
  ctx.fillStyle = 'rgba(10, 15, 24, 0.84)';
  ctx.strokeStyle = 'rgba(126, 227, 255, 0.34)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  const padX = 10;
  const topY = by + 15;
  const botY = by + boxH - 6;
  const plotW = boxW - padX * 2;
  const plotH = Math.max(12, botY - topY);
  const minE = track.minElevM;
  const spanE = Math.max(5, track.maxElevM - minE);

  const spine = track.spine;
  const n = spine.length;
  const ptX = (i) => bx + padX + (i / Math.max(1, n - 1)) * plotW;
  const ptY = (i) => botY - ((spine[i].elevM - minE) / spanE) * plotH;

  ctx.beginPath();
  ctx.moveTo(ptX(0), botY);
  for (let i = 0; i < n; i += 3) {
    ctx.lineTo(ptX(i), ptY(i));
  }
  ctx.lineTo(ptX(n - 1), ptY(n - 1));
  ctx.lineTo(ptX(n - 1), botY);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, topY, 0, botY);
  grad.addColorStop(0, 'rgba(242, 184, 36, 0.42)');
  grad.addColorStop(1, 'rgba(79, 209, 255, 0.08)');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = '#7EE3FF';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < n; i += 3) {
    if (i === 0) ctx.moveTo(ptX(i), ptY(i));
    else ctx.lineTo(ptX(i), ptY(i));
  }
  ctx.stroke();

  // Rival dot on elevation profile in 1v1 duels!
  if (liveRival) {
    const rIdx = Math.max(0, Math.min(n - 1, liveRival.spineIdx || 0));
    ctx.fillStyle = '#FF5E3A';
    ctx.beginPath();
    ctx.arc(ptX(rIdx), ptY(rIdx), 3.3, 0, Math.PI * 2);
    ctx.fill();
  }

  const curIdx = Math.max(0, Math.min(n - 1, sim.spineIdx || 0));
  const cx = ptX(curIdx);
  const cy = ptY(curIdx);
  const curGrade = spine[curIdx]?.gradePct || 0;
  ctx.fillStyle = curGrade >= 3 ? '#FFD166' : curGrade <= -3 ? '#4FD1FF' : '#4CD98B';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#CFD9EC';
  ctx.font = '800 8.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`PERFIL ${track.minElevM}→${track.maxElevM}m`, bx + 8, by + 10);
  ctx.textAlign = 'right';
  ctx.fillStyle = curGrade >= 2 ? '#FFD166' : curGrade <= -2 ? '#7EE3FF' : '#9FB0C9';
  ctx.fillText(curGrade > 0 ? `+${curGrade}%` : `${curGrade}%`, bx + boxW - 8, by + 10);
  ctx.restore();
}

function drawTougeGhostCar(ctx, frame, carSpec, label, isRival, toX, toY, scale) {
  drawRealisticGhostCar(ctx, {
    frame,
    vehicle: carSpec,
    routeMode: isRival ? 'rival' : label === 'MI RÉCORD' ? 'personal' : 'perfect',
    badgeText: `${label} · ${frame.gear || '3'}ª`,
    toX,
    toY,
    scale,
  });
}

function drawProjectCarOnTrack(ctx, sim, carSpec, braking, toX, toY, scale) {
  const discHeatAlpha = sim.brakeTempC > 200 ? Math.min(0.85, (sim.brakeTempC - 200) / 180) : 0;
  const backfireAlpha = sim.backfireTimer > 0 ? Math.min(1, sim.backfireTimer / 0.2) : 0;

  drawRealisticTopDownCar(ctx, {
    sim,
    vehicle: carSpec,
    braking,
    toX,
    toY,
    scale,
    visTheta: sim.theta,
    showHeadlights: true,
    headlightRangeM: 5.4,
    showPivotDot: false,
    discHeatAlpha,
    backfireAlpha,
    slipstreamActive: Boolean(sim.slipstreamActive),
  });
}
