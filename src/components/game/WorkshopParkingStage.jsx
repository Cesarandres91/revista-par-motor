import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Car,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  FastForward,
  Flag,
  Gamepad2,
  Ghost,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import RadioTougeWidget from './RadioTougeWidget';
import {
  PARKING_CHALLENGES,
  PARKING_VEHICLES,
  bodyCenterToRearAxle,
  buildPersonalGhostTrajectory,
  computeAckermann,
  computeGhostComparison,
  computeIdealTrajectory,
  evaluateParking,
  getCarCorners,
  getRectCorners,
  minDistancePolys,
  normalizeAngle,
  polysIntersect,
  rearAxleToBodyCenter,
  sampleGhostFrame,
} from '../../data/parkingChallenges';
import { CORNERING_TRACKS, evaluateTrackPosition } from '../../data/corneringTracks';
import { workshopAudio } from '../../utils/workshopAudio';

const PERSONAL_GHOSTS_KEY = 'par_motor_personal_ghosts_v1';

function loadPersonalGhosts() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PERSONAL_GHOSTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Patio del Taller & Maniobras Reales 1:1 (Recepción, Entrega, Práctica y Pista Touge)
 * Recicla toda la geometría Ackermann + SAT 1:1 y añade:
 * - Síntomas mecánicos reales perceptibles al volante durante la Recepción
 * - Mentor Kenji en vivo con expresiones anime 2D y consejos reales de calle
 * - Entrega Rápida asistida cuando ya dominaste un tipo de cajón (3★) o tienes certificación Ackermann
 */
export default function WorkshopParkingStage({
  phase = 'reception', // 'reception' | 'delivery' | 'practice'
  initialMode = 'parking', // 'parking' | 'curves'
  challengeId = 'paralelo',
  vehicleId: initialVehicleId = 'mazda3-sedan',
  slotInfo = null,
  symptomFeel = null, // { text, mod: 'idleJitter' | 'softBrake' | 'slowStart' | 'bearingHum' }
  clientName = '',
  mentorSprites = null,
  mentorLevel = 'guided', // 'guided' | 'normal' | 'expert'
  hasAckermannPerk = false,
  hasValetUpgrade = false,
  hasTougeNeon = false,
  parkingStars = {},
  curveStars = {},
  onUpdateParkingStar,
  onUpdateCurveStar,
  onComplete,
  onBack,
}) {
  const isPractice = phase === 'practice';
  const isReception = phase === 'reception';
  const isDelivery = phase === 'delivery';

  const [mode, setMode] = useState(initialMode); // 'parking' | 'curves'
  const [practiceIdx, setPracticeIdx] = useState(() => {
    const found = PARKING_CHALLENGES.findIndex((c) => c.id === challengeId);
    return found >= 0 ? found : 0;
  });
  const [curveIdx, setCurveIdx] = useState(0);
  const [selectedVehicleId, setSelectedVehicleId] = useState(initialVehicleId);

  const [steerUiMode, setSteerUiMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 760 ? 'arrows' : 'wheel',
  );
  const [camFollow, setCamFollow] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 760 : false));
  const [showGuides, setShowGuides] = useState(mentorLevel !== 'expert');
  // Ghost Track / Ruta Fantasma: 'off' | 'perfect' | 'easy' | 'personal'
  const [ghostRouteMode, setGhostRouteMode] = useState(() =>
    mentorLevel === 'guided' || hasAckermannPerk ? 'easy' : isPractice ? 'perfect' : 'off',
  );
  // 3 Interactive Learning Modes: 'demo' (watch/scrub) | 'follow' (step-by-step coach) | 'shadow' (Forza live race)
  const [ghostCoachMode, setGhostCoachMode] = useState('demo');
  const [ghostPlaying, setGhostPlaying] = useState(() =>
    mentorLevel === 'guided' || hasAckermannPerk || isPractice,
  );
  const [ghostSpeed, setGhostSpeed] = useState(1);
  const [personalGhosts, setPersonalGhosts] = useState(() => loadPersonalGhosts());
  const [ghostStepToast, setGhostStepToast] = useState(null);
  const [ghostHud, setGhostHud] = useState({
    t: 0,
    total: 0,
    tag: '',
    coachTip: '',
    gear: '1',
    steerDeg: 0,
    stepIdx: 0,
    stepTotal: 1,
    isPause: false,
    syncPct: 100,
    followDistM: 0,
  });
  const ghostRef = useRef({
    time: 0,
    playing: true,
    speed: 1,
    holdEnd: 0,
    followStepIdx: 0,
    syncSum: 0,
    syncCount: 0,
  });
  const playerTrailRef = useRef([]);
  const playerRecordingRef = useRef({ lastSampleAt: -1, frames: [] });
  const showIdealLine = ghostRouteMode !== 'off';
  // Start Kenji collapsed on phones so the parking map is 100% unobstructed from frame 1!
  const [mentorAskOpen, setMentorAskOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 760 && mentorLevel !== 'expert' : false,
  );
  const [symptomPillVisible, setSymptomPillVisible] = useState(false);

  const [gearUI, setGearUI] = useState('R');
  const [steerDegUI, setSteerDegUI] = useState(0);
  const [pedalVisual, setPedalVisual] = useState({ gas: false, brake: false, left: false, right: false });
  const [symptomLogged, setSymptomLogged] = useState(false);

  const activeChallenge = useMemo(() => {
    if (!isPractice) {
      return PARKING_CHALLENGES.find((c) => c.id === challengeId) || PARKING_CHALLENGES[0];
    }
    return PARKING_CHALLENGES[practiceIdx] || PARKING_CHALLENGES[0];
  }, [isPractice, challengeId, practiceIdx]);

  const activeVehicle = useMemo(() => {
    const targetId = isPractice ? selectedVehicleId : initialVehicleId;
    return PARKING_VEHICLES.find((v) => v.id === targetId) || PARKING_VEHICLES[0];
  }, [isPractice, selectedVehicleId, initialVehicleId]);

  const track = CORNERING_TRACKS[curveIdx] || CORNERING_TRACKS[0];

  const masteredStars = parkingStars[activeChallenge.id] || 0;
  const canFastDeliver = isDelivery && (masteredStars >= 3 || hasAckermannPerk || hasValetUpgrade);

  const [hud, setHud] = useState({
    speedKmh: 0,
    minDistCm: 150,
    bumps: 0,
    shifts: 0,
    insideCount: 0,
    angleErrDeg: 0,
    gripPct: 100,
    understeer: false,
    offRoad: false,
    apexDone: 0,
    apexTotal: 1,
    elapsed: 0,
    coach: '',
    mentorMood: 'idle',
    won: null,
  });

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const wheelRef = useRef(null);
  const controlsOverlayRef = useRef(null);
  const wheelDragRef = useRef({ active: false, pointerId: null, lastAngle: 0, cx: 0, cy: 0 });
  const activeHoldPointersRef = useRef({
    gasBtn: new Set(),
    brakeBtn: new Set(),
    steerLeftBtn: new Set(),
    steerRightBtn: new Set(),
  });
  const skidMarksRef = useRef([]);

  const obstaclePolys = useMemo(
    () =>
      activeChallenge.obstacles.map((o) => ({
        ...o,
        poly: getRectCorners(o.cx, o.cy, o.w, o.h, o.angle),
      })),
    [activeChallenge],
  );

  const savedPersonalRun = personalGhosts[activeChallenge.id] || null;
  const ghostRefVehicle = useMemo(() => {
    if (ghostRouteMode === 'personal' && savedPersonalRun?.vehicleId) {
      return PARKING_VEHICLES.find((v) => v.id === savedPersonalRun.vehicleId) || PARKING_VEHICLES[0];
    }
    return PARKING_VEHICLES[0];
  }, [ghostRouteMode, savedPersonalRun]);

  // Fallback smoothly if user switches to a challenge where they don't have a personal ghost yet
  useEffect(() => {
    if (ghostRouteMode === 'personal' && !savedPersonalRun) {
      setGhostRouteMode('perfect');
    }
  }, [ghostRouteMode, savedPersonalRun]);

  const idealTraj = useMemo(() => {
    if (ghostRouteMode === 'personal' && savedPersonalRun?.frames?.length) {
      const built = buildPersonalGhostTrajectory(savedPersonalRun.frames);
      if (built) return built;
    }
    return computeIdealTrajectory(
      activeChallenge,
      PARKING_VEHICLES[0],
      ghostRouteMode === 'easy' ? 'easy' : 'perfect',
    );
  }, [activeChallenge, ghostRouteMode, savedPersonalRun]);

  // Sync ghost playback flags & reset timer on challenge, route mode, or coach mode change
  useEffect(() => {
    ghostRef.current.playing = ghostPlaying;
  }, [ghostPlaying]);

  useEffect(() => {
    ghostRef.current.speed = ghostSpeed;
  }, [ghostSpeed]);

  useEffect(() => {
    ghostRef.current.time = 0;
    ghostRef.current.holdEnd = 0;
    ghostRef.current.followStepIdx = 0;
    setGhostStepToast(null);
    if (ghostCoachMode === 'demo' && ghostRouteMode !== 'off') {
      setGhostPlaying(true);
      ghostRef.current.playing = true;
    }
    const f0 = idealTraj.frames?.[0];
    setGhostHud({
      t: 0,
      total: idealTraj.totalDuration || 0,
      tag: f0?.tag || '',
      coachTip: f0?.coachTip || activeChallenge.hint || '',
      gear: f0?.gear || '1',
      steerDeg: Math.round(f0?.steerDeg || 0),
      stepIdx: 0,
      stepTotal: Math.max(1, idealTraj.steps?.length || 1),
      isPause: Boolean(f0?.isPause),
      syncPct: 100,
      followDistM: 0,
    });
  }, [activeChallenge.id, ghostRouteMode, ghostCoachMode, idealTraj]);

  const simRef = useRef({
    rx: 0,
    ry: 0,
    theta: 0,
    v: 0,
    steerDeg: 0,
    gear: 'R',
    bumps: 0,
    shifts: 0,
    lastHit: null,
    hitFlash: 0,
    hitCooldown: 0,
    settleTime: 0,
    won: null,
    lastBeepAt: 0,
    camX: 11,
    camY: 7,
    elapsed: 0,
    startedDriving: false,
    offRoadSec: 0,
    idealErrSum: 0,
    idealSamples: 0,
    apexHits: {},
    maxProgress: 0,
    understeer: false,
    gripPct: 100,
    offRoad: false,
    crankDelay: 0,
  });

  const inputRef = useRef({
    fwdKey: false,
    revKey: false,
    leftKey: false,
    rightKey: false,
    brakeKey: false,
    gasBtn: false,
    brakeBtn: false,
    steerLeftBtn: false,
    steerRightBtn: false,
  });

  const activeMod = isReception && symptomFeel?.mod ? symptomFeel.mod : null;

  const resetRun = useCallback(() => {
    skidMarksRef.current = [];
    playerTrailRef.current = [];
    playerRecordingRef.current = { lastSampleAt: -1, frames: [] };
    ghostRef.current.followStepIdx = 0;
    ghostRef.current.syncSum = 0;
    ghostRef.current.syncCount = 0;
    if (ghostCoachMode === 'shadow' || ghostCoachMode === 'follow') {
      ghostRef.current.time = 0;
      ghostRef.current.holdEnd = 0;
    }
    setGhostStepToast(null);
    if (mode === 'parking') {
      const startAxle = bodyCenterToRearAxle(
        activeChallenge.start.cx,
        activeChallenge.start.cy,
        activeChallenge.start.theta,
        activeVehicle,
      );
      const reverseStartIds = new Set([
        'paralelo',
        'bateria-reversa',
        'paralelo-apretado',
        'paralelo-izquierdo',
        'bateria-columnas',
        'espina-45-reversa',
      ]);
      const initialGear = reverseStartIds.has(activeChallenge.id) ? 'R' : '1';
      simRef.current = {
        rx: startAxle.rx,
        ry: startAxle.ry,
        theta: activeChallenge.start.theta,
        v: 0,
        steerDeg: 0,
        gear: initialGear,
        bumps: 0,
        shifts: 0,
        lastHit: null,
        hitFlash: 0,
        hitCooldown: 0,
        settleTime: 0,
        won: null,
        lastBeepAt: 0,
        camX: activeChallenge.start.cx,
        camY: activeChallenge.start.cy,
        elapsed: 0,
        startedDriving: false,
        offRoadSec: 0,
        idealErrSum: 0,
        idealSamples: 0,
        apexHits: {},
        maxProgress: 0,
        understeer: false,
        gripPct: 100,
        offRoad: false,
        crankDelay: activeMod === 'slowStart' ? 0.85 : 0,
      };
      setGearUI(initialGear);
      setSteerDegUI(0);
      setHud({
        speedKmh: 0,
        minDistCm: 150,
        bumps: 0,
        shifts: 0,
        insideCount: 0,
        angleErrDeg: 0,
        gripPct: 100,
        understeer: false,
        offRoad: false,
        apexDone: 0,
        apexTotal: 0,
        elapsed: 0,
        coach: isDelivery
          ? slotInfo?.deliveryContext || slotInfo?.mentorLiveTips?.entry || activeChallenge.hint
          : slotInfo?.mentorLiveTips?.entry || activeChallenge.hint,
        mentorMood: 'point',
        won: null,
      });
    } else {
      const startAxle = bodyCenterToRearAxle(track.start.cx, track.start.cy, track.start.theta, activeVehicle);
      simRef.current = {
        rx: startAxle.rx,
        ry: startAxle.ry,
        theta: track.start.theta,
        v: 0,
        steerDeg: 0,
        gear: '1',
        bumps: 0,
        shifts: 0,
        lastHit: null,
        hitFlash: 0,
        hitCooldown: 0,
        settleTime: 0,
        won: null,
        lastBeepAt: 0,
        camX: track.start.cx,
        camY: track.start.cy,
        elapsed: 0,
        startedDriving: false,
        offRoadSec: 0,
        idealErrSum: 0,
        idealSamples: 0,
        apexHits: {},
        maxProgress: 0,
        understeer: false,
        gripPct: 100,
        offRoad: false,
        crankDelay: 0,
      };
      setGearUI('1');
      setSteerDegUI(0);
      setHud({
        speedKmh: 0,
        minDistCm: 250,
        bumps: 0,
        shifts: 0,
        insideCount: 0,
        angleErrDeg: 0,
        gripPct: 100,
        understeer: false,
        offRoad: false,
        apexDone: 0,
        apexTotal: track.apexes.length,
        elapsed: 0,
        coach: track.hint,
        mentorMood: 'point',
        won: null,
      });
    }
  }, [mode, activeChallenge, track, activeVehicle, activeMod, slotInfo]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    resetRun();
    return () => {
      workshopAudio.silenceEngine();
    };
  }, [resetRun]);

  const setGear = useCallback((nextGear) => {
    const s = simRef.current;
    if (s.gear !== nextGear) {
      if ((s.gear === '1' && nextGear === 'R') || (s.gear === 'R' && nextGear === '1')) {
        s.shifts += 1;
      }
      if ((nextGear === 'R' && s.v > 0.3) || (nextGear === '1' && s.v < -0.3)) {
        s.v *= 0.2;
      }
      s.gear = nextGear;
      setGearUI(nextGear);
      workshopAudio.playToolSfx('ratchet');
    }
  }, []);

  const setSteerImmediate = useCallback(
    (deg) => {
      const clamped = Math.max(-activeVehicle.maxSteerDeg, Math.min(activeVehicle.maxSteerDeg, deg));
      simRef.current.steerDeg = clamped;
      setSteerDegUI(clamped);
    },
    [activeVehicle.maxSteerDeg],
  );

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target?.tagName === 'SELECT' || e.target?.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'w', 'a', 's', 'd'].includes(k)) {
        e.preventDefault();
      }
      if (k === 'arrowup' || k === 'w') inputRef.current.fwdKey = true;
      if (k === 'arrowdown' || k === 's') inputRef.current.revKey = true;
      if (k === 'arrowleft' || k === 'a') inputRef.current.leftKey = true;
      if (k === 'arrowright' || k === 'd') inputRef.current.rightKey = true;
      if (k === ' ') inputRef.current.brakeKey = true;
      if (k === 'r') setGear('R');
      if (k === '1') setGear('1');
      if (k === 'c') setSteerImmediate(0);
      if (k === 'x') resetRun();
    };
    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') inputRef.current.fwdKey = false;
      if (k === 'arrowdown' || k === 's') inputRef.current.revKey = false;
      if (k === 'arrowleft' || k === 'a') inputRef.current.leftKey = false;
      if (k === 'arrowright' || k === 'd') inputRef.current.rightKey = false;
      if (k === ' ') inputRef.current.brakeKey = false;
    };
    const onBlur = () => {
      inputRef.current = {
        fwdKey: false,
        revKey: false,
        leftKey: false,
        rightKey: false,
        brakeKey: false,
        gasBtn: false,
        brakeBtn: false,
        steerLeftBtn: false,
        steerRightBtn: false,
      };
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [resetRun, setGear, setSteerImmediate]);

  const releaseAllTouchControls = useCallback(() => {
    const map = activeHoldPointersRef.current;
    Object.keys(map).forEach((field) => {
      map[field].clear();
      inputRef.current[field] = false;
    });
    wheelDragRef.current = { active: false, pointerId: null, lastAngle: 0, cx: 0, cy: 0 };
    setPedalVisual((prev) =>
      prev.gas || prev.brake || prev.left || prev.right
        ? { gas: false, brake: false, left: false, right: false }
        : prev,
    );
  }, []);

  const releaseHoldPointer = useCallback((pointerId, onlyField = null) => {
    const map = activeHoldPointersRef.current;
    const visualMap = {
      gasBtn: 'gas',
      brakeBtn: 'brake',
      steerLeftBtn: 'left',
      steerRightBtn: 'right',
    };
    const fields = onlyField ? [onlyField] : Object.keys(map);
    let visualChanged = false;
    const nextVisual = {};

    fields.forEach((field) => {
      const set = map[field];
      if (!set) return;
      if (pointerId == null) {
        set.clear();
      } else {
        set.delete(pointerId);
      }
      const isDown = set.size > 0;
      if (inputRef.current[field] !== isDown) {
        inputRef.current[field] = isDown;
        const vKey = visualMap[field];
        if (vKey) {
          nextVisual[vKey] = isDown;
          visualChanged = true;
        }
      }
    });

    if (visualChanged) {
      setPedalVisual((prev) => ({ ...prev, ...nextVisual }));
    }
  }, []);

  const handleWheelPointerDown = (e) => {
    e.preventDefault();
    const el = wheelRef.current;
    if (!el) return;
    try {
      el.setPointerCapture?.(e.pointerId);
    } catch {
      // iOS WebKit can throw if pointer capture is unavailable for synthetic/multi-touch
    }
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    wheelDragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastAngle: Math.atan2(e.clientY - cy, e.clientX - cx),
      cx,
      cy,
    };
  };

  const applyWheelMove = useCallback(
    (clientX, clientY) => {
      const drag = wheelDragRef.current;
      if (!drag.active) return;
      const el = wheelRef.current;
      let cx = drag.cx;
      let cy = drag.cy;
      if (el) {
        const rect = el.getBoundingClientRect();
        cx = rect.left + rect.width / 2;
        cy = rect.top + rect.height / 2;
        drag.cx = cx;
        drag.cy = cy;
      }
      const dx = clientX - cx;
      const dy = clientY - cy;
      // Deadzone near wheel hub avoids 180deg atan2 jumps when thumb crosses center
      if (Math.hypot(dx, dy) < 10) return;

      const ang = Math.atan2(dy, dx);
      let delta = ang - drag.lastAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      // Clamp extreme jump deltas on noisy touch frames
      delta = Math.max(-0.65, Math.min(0.65, delta));
      drag.lastAngle = ang;

      const wheelDegDelta = (delta * 180) / Math.PI;
      const frontDelta = wheelDegDelta / 8.5;
      setSteerImmediate(simRef.current.steerDeg + frontDelta);
    },
    [setSteerImmediate],
  );

  const handleWheelPointerMove = (e) => {
    const drag = wheelDragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    e.preventDefault();
    applyWheelMove(e.clientX, e.clientY);
  };

  const handleWheelPointerUp = (e) => {
    if (wheelDragRef.current.pointerId === e.pointerId) {
      wheelDragRef.current.active = false;
      wheelDragRef.current.pointerId = null;
    }
  };

  // Global iOS/Android anti-stuck pointer & touch failsafe + non-passive touchstart selection blocker
  useEffect(() => {
    const onGlobalPointerMove = (e) => {
      const drag = wheelDragRef.current;
      if (drag.active && drag.pointerId === e.pointerId) {
        applyWheelMove(e.clientX, e.clientY);
      }
    };

    const onGlobalPointerEnd = (e) => {
      if (wheelDragRef.current.active && wheelDragRef.current.pointerId === e.pointerId) {
        wheelDragRef.current.active = false;
        wheelDragRef.current.pointerId = null;
      }
      releaseHoldPointer(e.pointerId);
    };

    const onGlobalTouchEnd = (e) => {
      // Failsafe: if zero fingers remain on screen, guarantee nothing can stay stuck
      if (!e.touches || e.touches.length === 0) {
        releaseAllTouchControls();
      }
    };

    const onVisibility = () => {
      if (document.hidden) releaseAllTouchControls();
    };

    const overlayEl = controlsOverlayRef.current;
    const onOverlayTouchStart = (e) => {
      // Non-passive preventDefault stops iOS Safari/Chrome long-press text selection & loupe
      const target = e.target && e.target.closest ? e.target.closest('[data-touch-hold="true"]') : null;
      if (target) {
        e.preventDefault();
      }
    };
    const preventSelection = (e) => {
      e.preventDefault();
    };

    window.addEventListener('pointermove', onGlobalPointerMove, { passive: true });
    window.addEventListener('pointerup', onGlobalPointerEnd);
    window.addEventListener('pointercancel', onGlobalPointerEnd);
    window.addEventListener('touchend', onGlobalTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onGlobalTouchEnd, { passive: true });
    window.addEventListener('blur', releaseAllTouchControls);
    document.addEventListener('visibilitychange', onVisibility);

    if (overlayEl) {
      overlayEl.addEventListener('touchstart', onOverlayTouchStart, { passive: false });
      overlayEl.addEventListener('selectstart', preventSelection);
      overlayEl.addEventListener('contextmenu', preventSelection);
    }

    return () => {
      window.removeEventListener('pointermove', onGlobalPointerMove);
      window.removeEventListener('pointerup', onGlobalPointerEnd);
      window.removeEventListener('pointercancel', onGlobalPointerEnd);
      window.removeEventListener('touchend', onGlobalTouchEnd);
      window.removeEventListener('touchcancel', onGlobalTouchEnd);
      window.removeEventListener('blur', releaseAllTouchControls);
      document.removeEventListener('visibilitychange', onVisibility);
      if (overlayEl) {
        overlayEl.removeEventListener('touchstart', onOverlayTouchStart);
        overlayEl.removeEventListener('selectstart', preventSelection);
        overlayEl.removeEventListener('contextmenu', preventSelection);
      }
      releaseAllTouchControls();
    };
  }, [applyWheelMove, releaseAllTouchControls, releaseHoldPointer]);

  const pedalHoldProps = (field, visualKey) => ({
    'data-touch-hold': 'true',
    onContextMenu: (e) => e.preventDefault(),
    onPointerDown: (e) => {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore if pointer capture is rejected on iOS multi-touch
      }
      const set = activeHoldPointersRef.current[field];
      if (set) set.add(e.pointerId);
      inputRef.current[field] = true;
      if (visualKey) setPedalVisual((p) => (p[visualKey] ? p : { ...p, [visualKey]: true }));
    },
    onPointerUp: (e) => {
      e.preventDefault();
      releaseHoldPointer(e.pointerId, field);
    },
    onPointerCancel: (e) => {
      releaseHoldPointer(e.pointerId, field);
    },
    onLostPointerCapture: (e) => {
      releaseHoldPointer(e.pointerId, field);
    },
  });

  // Main physics + full-bleed Canvas render loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let hudTimer = 0;

    const tick = (now) => {
      const dt = Math.max(0, Math.min(0.045, (now - last) / 1000));
      last = now;

      const s = simRef.current;
      const inp = inputRef.current;
      const isParking = mode === 'parking';

      // Steering
      const steerRate = isParking ? 74 : 58;
      const steerDir =
        (inp.rightKey || inp.steerRightBtn ? 1 : 0) - (inp.leftKey || inp.steerLeftBtn ? 1 : 0);

      if (steerDir !== 0 && !s.won) {
        const maxSteerNow = isParking
          ? activeVehicle.maxSteerDeg
          : Math.max(14, activeVehicle.maxSteerDeg - Math.abs(s.v) * 0.85);
        s.steerDeg = Math.max(-maxSteerNow, Math.min(maxSteerNow, s.steerDeg + steerDir * steerRate * dt));
      } else if (!wheelDragRef.current.active && !s.won) {
        if (!isParking && Math.abs(s.v) > 0.6) {
          const recenter = (42 + Math.abs(s.v) * 4.5) * dt;
          if (Math.abs(s.steerDeg) <= recenter) s.steerDeg = 0;
          else s.steerDeg -= Math.sign(s.steerDeg) * recenter;
        } else if (isParking && Math.abs(s.v) > 1.7) {
          const recenter = 12 * dt;
          if (Math.abs(s.steerDeg) <= recenter) s.steerDeg = 0;
          else s.steerDeg -= Math.sign(s.steerDeg) * recenter;
        }
      }

      // Real mechanical fault feel during Reception!
      const maxFwd = isParking ? 3.8 : 19.5;
      const maxRev = isParking ? 2.5 : 4.2;
      const jitterWave = activeMod === 'idleJitter' ? 1 + 0.24 * Math.sin(now / 115) : 1;
      const accel = (isParking ? 2.7 : 4.1) * jitterWave;
      const brakeDecel =
        activeMod === 'softBrake' ? (isParking ? 3.8 : 5.8) : isParking ? 6.6 : 9.2;
      const rollingDrag = isParking ? 1.75 : s.offRoad ? 3.4 : 1.15;

      let braking = inp.brakeKey || inp.brakeBtn;
      let throttleNorm = 0;
      let ax = 0;

      const wantsThrottle = inp.fwdKey || inp.revKey || inp.gasBtn;
      if (wantsThrottle && s.crankDelay > 0) {
        s.crankDelay = Math.max(0, s.crankDelay - dt);
        throttleNorm = 0.25;
        if (!symptomLogged && symptomFeel?.text) setSymptomLogged(true);
      } else if (!s.won) {
        if (inp.fwdKey) {
          if (s.v < -0.1) {
            braking = true;
          } else {
            if (s.gear !== '1') {
              if (s.gear === 'R') s.shifts += 1;
              s.gear = '1';
              setGearUI('1');
            }
            const nextV = Math.min(maxFwd, s.v + accel * dt);
            ax = (nextV - s.v) / Math.max(dt, 0.001);
            s.v = nextV;
            throttleNorm = 0.7;
          }
        } else if (inp.revKey) {
          if (s.v > 0.1) {
            braking = true;
          } else {
            if (s.gear !== 'R') {
              if (s.gear === '1') s.shifts += 1;
              s.gear = 'R';
              setGearUI('R');
            }
            const nextV = Math.max(-maxRev, s.v - accel * 0.85 * dt);
            ax = (nextV - s.v) / Math.max(dt, 0.001);
            s.v = nextV;
            throttleNorm = 0.55;
          }
        } else if (inp.gasBtn) {
          if (s.gear === '1') {
            const nextV = Math.min(maxFwd, s.v + accel * dt);
            ax = (nextV - s.v) / Math.max(dt, 0.001);
            s.v = nextV;
            throttleNorm = 0.7;
          } else if (s.gear === 'R') {
            const nextV = Math.max(-maxRev, s.v - accel * 0.85 * dt);
            ax = (nextV - s.v) / Math.max(dt, 0.001);
            s.v = nextV;
            throttleNorm = 0.55;
          }
        }

        if (braking) {
          const dec = brakeDecel * dt;
          const prevV = s.v;
          if (Math.abs(s.v) <= dec) s.v = 0;
          else s.v -= Math.sign(s.v) * dec;
          ax = (s.v - prevV) / Math.max(dt, 0.001);
          if (activeMod === 'softBrake' && !symptomLogged && symptomFeel?.text) {
            setSymptomLogged(true);
          }
        } else if (throttleNorm === 0) {
          const dec = rollingDrag * dt;
          if (Math.abs(s.v) <= dec) s.v = 0;
          else s.v -= Math.sign(s.v) * dec;
        }
      } else {
        s.v *= 0.88;
        if (Math.abs(s.v) < 0.05) s.v = 0;
      }

      if (Math.abs(s.v) > 0.25 && !s.startedDriving) {
        s.startedDriving = true;
        // Auto-collapse Maestro Kenji bubble the instant the player starts moving!
        setMentorAskOpen(false);
        if (isReception && !symptomLogged && symptomFeel?.text) {
          setSymptomLogged(true);
          setSymptomPillVisible(true);
          setTimeout(() => setSymptomPillVisible(false), 2600);
        }
      }
      if (s.startedDriving && !s.won) s.elapsed += dt;
      if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt * 1.6);
      if (s.hitCooldown > 0) s.hitCooldown = Math.max(0, s.hitCooldown - dt);

      let minDist = 4.0;
      let evalRes = null;
      let coachMsg = '';
      let mentorMood = 'idle';
      let tireScrub = 0;

      if (isParking) {
        if (Math.abs(s.v) > 0.002 && !s.won) {
          const subSteps = 3;
          const subDt = dt / subSteps;
          const steerRad = (s.steerDeg * Math.PI) / 180;
          for (let stepIdx = 0; stepIdx < subSteps; stepIdx++) {
            const nextRx = s.rx + s.v * Math.cos(s.theta) * subDt;
            const nextRy = s.ry + s.v * Math.sin(s.theta) * subDt;
            const nextTheta = s.theta + (s.v / activeVehicle.wheelbase) * Math.tan(steerRad) * subDt;
            const nextCorners = getCarCorners(nextRx, nextRy, nextTheta, activeVehicle, false);

            let collidedObs = null;
            let hitCorner = null;
            for (let c = 0; c < nextCorners.length; c++) {
              const pt = nextCorners[c];
              if (
                pt.x < 0.05 ||
                pt.x > activeChallenge.worldW - 0.05 ||
                pt.y < 0.05 ||
                pt.y > activeChallenge.worldH - 0.05
              ) {
                collidedObs = { label: 'Muro del patio' };
                hitCorner = pt;
                break;
              }
            }
            if (!collidedObs) {
              for (let i = 0; i < obstaclePolys.length; i++) {
                if (polysIntersect(nextCorners, obstaclePolys[i].poly)) {
                  collidedObs = obstaclePolys[i];
                  let bestD = Infinity;
                  for (let c = 0; c < nextCorners.length; c++) {
                    const d = minDistancePolys([nextCorners[c]], obstaclePolys[i].poly);
                    if (d < bestD) {
                      bestD = d;
                      hitCorner = nextCorners[c];
                    }
                  }
                  break;
                }
              }
            }

            if (collidedObs) {
              s.v = 0;
              if (s.hitCooldown <= 0) {
                s.bumps += 1;
                s.hitCooldown = 0.7;
                s.hitFlash = 1.0;
                s.lastHit = {
                  obstacle: collidedObs.label,
                  corner: hitCorner?.tag || 'CARROCERÍA',
                  x: hitCorner?.x ?? s.rx,
                  y: hitCorner?.y ?? s.ry,
                };
                workshopAudio.playParkBeep(true);
              }
              break;
            } else {
              s.rx = nextRx;
              s.ry = nextRy;
              s.theta = nextTheta;
            }
          }

          // Sample player's live breadcrumb trail + Forza personal ghost recording
          if (s.startedDriving) {
            const trail = playerTrailRef.current;
            const lastPt = trail[trail.length - 1];
            if (!lastPt || Math.hypot(s.rx - lastPt.x, s.ry - lastPt.y) >= 0.14) {
              trail.push({ x: s.rx, y: s.ry, gear: s.gear });
              if (trail.length > 420) trail.shift();
            }
            const rec = playerRecordingRef.current;
            if (s.elapsed - rec.lastSampleAt >= 0.08 && rec.frames.length < 700) {
              rec.lastSampleAt = s.elapsed;
              rec.frames.push({
                t: Number(s.elapsed.toFixed(2)),
                rx: Number(s.rx.toFixed(3)),
                ry: Number(s.ry.toFixed(3)),
                theta: Number(s.theta.toFixed(4)),
                steerDeg: Number(s.steerDeg.toFixed(1)),
                gear: s.gear,
                speed: Number(s.v.toFixed(2)),
              });
            }
          }
        }

        const carPoly = getCarCorners(s.rx, s.ry, s.theta, activeVehicle, false);
        for (let i = 0; i < obstaclePolys.length; i++) {
          const d = minDistancePolys(carPoly, obstaclePolys[i].poly);
          if (d < minDist) minDist = d;
        }
        if (!s.won && Math.abs(s.v) > 0.05 && minDist < 0.85) {
          const intervalMs = minDist < 0.28 ? 185 : minDist < 0.55 ? 340 : 600;
          if (now - s.lastBeepAt > intervalMs) {
            s.lastBeepAt = now;
            workshopAudio.playParkBeep(minDist < 0.28);
          }
        }

        evalRes = evaluateParking(s.rx, s.ry, s.theta, activeVehicle, activeChallenge);
        if (evalRes.readyToWin && Math.abs(s.v) < 0.14 && !s.won) {
          s.settleTime += dt;
          if (s.settleTime >= 0.32) {
            const stars =
              s.bumps === 0 && evalRes.angleErrDeg <= 4.8 && evalRes.lateralErrCm <= 20
                ? 3
                : s.bumps <= 1
                  ? 2
                  : 1;
            const avgGhostSync =
              ghostRef.current.syncCount > 0
                ? Math.round(ghostRef.current.syncSum / ghostRef.current.syncCount)
                : null;
            s.won = {
              type: 'parking',
              stars,
              bumps: s.bumps,
              shifts: s.shifts,
              latCm: evalRes.lateralErrCm,
              angDeg: Number(evalRes.angleErrDeg.toFixed(1)),
              elapsed: Number(s.elapsed.toFixed(1)),
              ghostSyncPct: ghostRouteMode !== 'off' ? avgGhostSync : null,
            };
            // Save Personal Best Ghost ("Mi Fantasma") if better or first completion!
            const recFrames = playerRecordingRef.current.frames;
            if (recFrames.length >= 4) {
              const finalFrames = [
                ...recFrames,
                {
                  t: Number(s.elapsed.toFixed(2)),
                  rx: Number(s.rx.toFixed(3)),
                  ry: Number(s.ry.toFixed(3)),
                  theta: Number(s.theta.toFixed(4)),
                  steerDeg: Number(s.steerDeg.toFixed(1)),
                  gear: s.gear,
                  speed: 0,
                },
              ];
              setPersonalGhosts((prev) => {
                const old = prev[activeChallenge.id];
                const isBetter =
                  !old ||
                  stars > (old.stars || 0) ||
                  (stars === (old.stars || 0) && s.elapsed < (old.elapsed || 999));
                if (!isBetter) return prev;
                const next = {
                  ...prev,
                  [activeChallenge.id]: {
                    vehicleId: activeVehicle.id,
                    stars,
                    elapsed: Number(s.elapsed.toFixed(1)),
                    frames: finalFrames,
                  },
                };
                try {
                  window.localStorage.setItem(PERSONAL_GHOSTS_KEY, JSON.stringify(next));
                } catch {
                  // ignore quota
                }
                return next;
              });
            }
            onUpdateParkingStar?.(activeChallenge.id, stars);
            workshopAudio.silenceEngine();
            workshopAudio.playCashRegister();
          }
        } else if (!evalRes.readyToWin) {
          s.settleTime = 0;
        }

        // Dynamic live Mentor Kenji real-world coaching!
        const tips = slotInfo?.mentorLiveTips || {};
        if (s.won) {
          mentorMood = 'proud';
          coachMsg =
            s.bumps === 0
              ? '¡Impecable, cero roces! Así se cuida el auto de un cliente en este taller.'
              : 'Listo en el cajón. Recuerda girar el volante en seco antes de soltar el freno para evitar roces.';
        } else if (s.hitFlash > 0.2 && s.lastHit) {
          mentorMood = 'warn';
          coachMsg = `¡Ojo! Rozaste (${s.lastHit.corner}) contra ${s.lastHit.obstacle}. Cambia de marcha (${s.gear === 'R' ? '1ª' : 'R'}), invierte el volante y abre ángulo.`;
        } else if (minDist < 0.32) {
          mentorMood = 'warn';
          coachMsg =
            tips.frontSweep ||
            `¡Estás a ${Math.round(minDist * 100)} cm! Frena suave: vigila el barrido de la trompa mientras pivota el eje trasero.`;
        } else if (evalRes.readyToWin) {
          mentorMood = 'proud';
          coachMsg = '¡Ahí quedó clavado! Pisa FRENO a 0 km/h para asegurar el freno de mano.';
        } else if (evalRes.wrongDirection) {
          mentorMood = 'warn';
          coachMsg = 'Entraste invertido respecto a la flecha del box. Usa una maniobra en K para invertir la orientación.';
        } else if (evalRes.allInside) {
          mentorMood = 'point';
          coachMsg = `${tips.exit || 'Ya metiste las 4 esquinas.'} (Ángulo actual ${evalRes.angleErrDeg.toFixed(1)}° → ≤ ${activeChallenge.target.angleTolDeg}°).`;
        } else if (evalRes.insideCount >= 2) {
          mentorMood = 'point';
          coachMsg =
            tips.rearPivot ||
            '¡Bien! El eje trasero ya está entrando como pivote: ahora ve quitando giro para que la trompa no barra al vecino.';
        } else if (s.startedDriving && (evalRes.insideCount === 1 || Math.abs(s.steerDeg) >= 20)) {
          mentorMood = 'point';
          coachMsg = tips.mirrors || tips.entry || activeChallenge.hint;
        } else {
          mentorMood = 'idle';
          coachMsg = isDelivery ? slotInfo?.deliveryContext || tips.entry || activeChallenge.hint : tips.entry || activeChallenge.hint;
        }
      } else {
        // Touge Curves Mode (Friction Circle + FWD/RWD dynamics)
        const { cx: prevCx, cy: prevCy } = rearAxleToBodyCenter(s.rx, s.ry, s.theta, activeVehicle);
        const preEval = evaluateTrackPosition(prevCx, prevCy, track);
        const mu = preEval.offRoad ? 0.45 : 0.92;
        const maxLatAccel = mu * 9.81;

        const steerRad = (s.steerDeg * Math.PI) / 180;
        const desiredYawRate = (s.v / activeVehicle.wheelbase) * Math.tan(steerRad);
        const desiredAy = Math.abs(s.v * desiredYawRate);
        const combinedA = Math.hypot(ax * 0.7, desiredAy);
        const gripRatio = combinedA / Math.max(1, maxLatAccel);

        let actualYawRate = desiredYawRate;
        if (gripRatio > 1.0 && Math.abs(s.v) > 3.5) {
          const availLat = Math.sqrt(
            Math.max(0.25, maxLatAccel * maxLatAccel - Math.min(maxLatAccel * 0.85, Math.abs(ax) * 0.65) ** 2),
          );
          const maxYaw = availLat / Math.max(1.5, Math.abs(s.v));
          actualYawRate = Math.sign(desiredYawRate) * Math.min(Math.abs(desiredYawRate), maxYaw * 0.92);
          s.understeer = true;
          tireScrub = Math.min(1, (gripRatio - 0.95) * 1.4);
        } else {
          s.understeer = false;
        }

        s.gripPct = Math.max(8, Math.min(100, Math.round(100 - gripRatio * 75)));

        if (Math.abs(s.v) > 0.01 && !s.won) {
          const nextRx = s.rx + s.v * Math.cos(s.theta) * dt;
          const nextRy = s.ry + s.v * Math.sin(s.theta) * dt;
          const nextTheta = s.theta + actualYawRate * dt;
          if (nextRx > 1.5 && nextRx < track.worldW - 1.5 && nextRy > 1.5 && nextRy < track.worldH - 1.5) {
            s.rx = nextRx;
            s.ry = nextRy;
            s.theta = nextTheta;
          } else {
            s.v *= 0.4;
          }

          if (s.understeer && Math.abs(s.v) > 4) {
            const cos = Math.cos(s.theta);
            const sin = Math.sin(s.theta);
            const fx = s.rx + activeVehicle.wheelbase * cos;
            const fy = s.ry + activeVehicle.wheelbase * sin;
            const ht = activeVehicle.track / 2;
            skidMarksRef.current.push(
              { x: fx - (-ht) * sin, y: fy + (-ht) * cos },
              { x: fx - ht * sin, y: fy + ht * cos },
            );
            if (skidMarksRef.current.length > 260) skidMarksRef.current.splice(0, 2);
          }
        }

        const { cx, cy } = rearAxleToBodyCenter(s.rx, s.ry, s.theta, activeVehicle);
        const trackEval = evaluateTrackPosition(cx, cy, track);
        s.offRoad = trackEval.offRoad;
        if (s.startedDriving && !s.won) {
          if (trackEval.offRoad) s.offRoadSec += dt;
          s.idealErrSum += trackEval.idealErrM;
          s.idealSamples += 1;
          if (trackEval.progress > s.maxProgress) s.maxProgress = trackEval.progress;
        }

        for (let i = 0; i < track.apexes.length; i++) {
          const ap = track.apexes[i];
          if (!s.apexHits[ap.id] && Math.hypot(cx - ap.x, cy - ap.y) <= ap.radius + 0.65) {
            s.apexHits[ap.id] = true;
            workshopAudio.playToolSfx('torque');
          }
        }

        const distFinish = Math.hypot(cx - track.finish.x, cy - track.finish.y);
        if (!s.won && s.maxProgress > 0.72 && (trackEval.progress >= 0.94 || distFinish < track.finish.halfW * 0.9)) {
          const apexCount = Object.keys(s.apexHits).length;
          const avgErr = s.idealSamples > 0 ? s.idealErrSum / s.idealSamples : 2.0;
          const allApex = apexCount === track.apexes.length;
          const stars = allApex && s.offRoadSec < 0.35 && avgErr < 1.9 ? 3 : s.offRoadSec < 1.5 ? 2 : 1;
          s.won = {
            type: 'curves',
            stars,
            apexDone: apexCount,
            apexTotal: track.apexes.length,
            offRoadSec: Number(s.offRoadSec.toFixed(1)),
            avgErrM: Number(avgErr.toFixed(2)),
            exitKmh: Math.round(Math.abs(s.v) * 3.6),
            elapsed: Number(s.elapsed.toFixed(1)),
          };
          onUpdateCurveStar?.(track.id, stars);
          workshopAudio.silenceEngine();
          workshopAudio.playCashRegister();
        }

        if (s.understeer) {
          mentorMood = 'warn';
          coachMsg = '¡Subviraje! No derrames el vaso de agua: suelta gas suave para devolver carga a las ruedas delanteras.';
        } else if (s.offRoad) {
          mentorMood = 'warn';
          coachMsg = 'Saliste al pasto: baja velocidad sin volantazos bruscos y retoma el asfalto.';
        } else if (trackEval.progress >= track.brakeZone.uStart && trackEval.progress <= track.brakeZone.uEnd) {
          mentorMood = 'point';
          coachMsg = 'Zona roja: frena en línea RECTA antes de doblar para cargar el neumático delantero.';
        } else if (Object.keys(s.apexHits).length < track.apexes.length) {
          mentorMood = 'point';
          coachMsg = 'Apunta limpio al ápice interior con volante progresivo.';
        } else {
          mentorMood = 'proud';
          coachMsg = '¡Ápice perfecto! Abre dirección y acelera progresivo hasta la meta.';
        }
      }

      const { cx: carCx, cy: carCy } = rearAxleToBodyCenter(s.rx, s.ry, s.theta, activeVehicle);
      const lookAhead = isParking
        ? 0.7 * Math.sign(s.v || (s.gear === 'R' ? -1 : 1))
        : Math.min(5.5, Math.abs(s.v) * 0.35);
      const targetCamX = carCx + Math.cos(s.theta) * lookAhead;
      const targetCamY = carCy + Math.sin(s.theta) * lookAhead;
      const camLerp = 1 - Math.exp(-7 * dt);
      s.camX += (targetCamX - s.camX) * camLerp;
      s.camY += (targetCamY - s.camY) * camLerp;

      // Engine audio with mechanical symptom modulation
      if (!s.won) {
        const faultEffect =
          s.crankDelay > 0
            ? 'slow-crank'
            : activeMod === 'idleJitter'
              ? 'rough-idle'
              : activeMod === 'bearingHum'
                ? 'bearing-hum'
                : 'normal';
        const rpm = isParking
          ? 780 + Math.abs(s.v) * 440 + throttleNorm * 420
          : 1200 + (Math.abs(s.v) / 19.5) * 4400 + throttleNorm * 650;
        workshopAudio.updateEngine({
          rpm,
          throttle: throttleNorm * 0.55,
          ignitionState: s.crankDelay > 0 ? 'CRANK' : 'RUN',
          faultEffect,
          tireScrub,
          lateralLoad: Math.abs(s.steerDeg) / activeVehicle.maxSteerDeg,
        });
      }

      // Advance Ghost Car playback across the 3 interactive learning modes ('demo' | 'follow' | 'shadow')
      let ghostFrame = null;
      let ghostAfterimages = [];
      let ghostComp = null;
      let followWaitingTarget = false;
      if (isParking && ghostRouteMode !== 'off' && idealTraj?.frames?.length) {
        const g = ghostRef.current;
        const totalDur = idealTraj.totalDuration || 0.01;
        const stepsArr = idealTraj.steps || [];

        if (ghostCoachMode === 'follow' && stepsArr.length > 0) {
          const curIdx = Math.min(stepsArr.length - 1, g.followStepIdx);
          const curStep = stepsArr[curIdx];
          // Glide ghost smoothly up to the end of the active step, then wait pulsing as a target!
          if (g.time < curStep.tEnd) {
            g.time = Math.min(curStep.tEnd, g.time + dt * 1.45);
          } else {
            g.time = curStep.tEnd;
            followWaitingTarget = true;
          }
          const distToTarget = Math.hypot(s.rx - curStep.endX, s.ry - curStep.endY);
          const angToTarget = Math.abs(normalizeAngle(s.theta - curStep.endTheta)) * (180 / Math.PI);
          const reachedStep =
            (distToTarget <= 0.92 && angToTarget <= 22) ||
            (curIdx === stepsArr.length - 1 && evalRes?.readyToWin);
          if (reachedStep && curIdx < stepsArr.length - 1) {
            g.followStepIdx = curIdx + 1;
            followWaitingTarget = false;
            workshopAudio.playToolSfx('multimeter');
            setGhostStepToast(`✓ ¡Paso ${curIdx + 1} logrado! Ahora sigue al Paso ${curIdx + 2}`);
          }
        } else if (ghostCoachMode === 'shadow') {
          // Forza Live Shadow: waits at start line until player begins driving!
          if (!s.startedDriving) {
            g.time = 0;
            g.holdEnd = 0;
          } else if (!s.won && g.time < totalDur) {
            g.time = Math.min(totalDur, g.time + dt * g.speed);
          }
        } else {
          // 'demo' mode: full video transport with loop hold
          if (g.playing) {
            if (g.time < totalDur) {
              g.time = Math.min(totalDur, g.time + dt * g.speed);
            } else {
              g.holdEnd += dt;
              if (g.holdEnd >= 1.25) {
                g.time = 0;
                g.holdEnd = 0;
              }
            }
          }
        }

        ghostFrame = sampleGhostFrame(idealTraj, g.time);
        if (ghostFrame && !ghostFrame.isPause && Math.abs(ghostFrame.speed || 0) > 0.1 && !followWaitingTarget) {
          if (g.time > 0.36) ghostAfterimages.push({ frame: sampleGhostFrame(idealTraj, g.time - 0.36), alpha: 0.14 });
          if (g.time > 0.72) ghostAfterimages.push({ frame: sampleGhostFrame(idealTraj, g.time - 0.72), alpha: 0.07 });
        }

        ghostComp = computeGhostComparison(s.rx, s.ry, s.theta, idealTraj);
        if (s.startedDriving && !s.won && Math.abs(s.v) > 0.12 && ghostComp) {
          g.syncSum += ghostComp.syncPct;
          g.syncCount += 1;
        }
      }

      renderStageCanvas({
        canvas: canvasRef.current,
        stageEl: stageRef.current,
        mode,
        challenge: activeChallenge,
        track,
        vehicle: activeVehicle,
        sim: s,
        braking,
        obstaclePolys,
        idealTraj,
        ghostFrame,
        ghostAfterimages,
        ghostRouteMode,
        ghostCoachMode,
        followWaitingTarget,
        ghostVehicle: ghostRefVehicle,
        playerTrail: playerTrailRef.current,
        evalRes,
        minDist,
        camFollow,
        showGuides,
        showIdealLine,
        hasAckermannPerk,
        skidMarks: skidMarksRef.current,
        now,
      });

      hudTimer += dt;
      if (hudTimer >= 0.07) {
        hudTimer = 0;
        setSteerDegUI(Number(s.steerDeg.toFixed(1)));
        if (ghostFrame) {
          const stepsArr = idealTraj.steps || [];
          const activeStepIdx =
            ghostCoachMode === 'follow'
              ? Math.min(Math.max(0, stepsArr.length - 1), ghostRef.current.followStepIdx)
              : ghostFrame.stepIdx ?? 0;
          const activeStepObj = stepsArr[activeStepIdx] || null;
          const followDist = activeStepObj
            ? Number(Math.hypot(s.rx - activeStepObj.endX, s.ry - activeStepObj.endY).toFixed(1))
            : 0;
          setGhostHud({
            t: ghostRef.current.time,
            total: idealTraj.totalDuration || 0,
            tag: activeStepObj?.tag || ghostFrame.tag || '',
            coachTip: activeStepObj?.coachTip || ghostFrame.coachTip || activeChallenge.hint || '',
            gear: activeStepObj?.gear || ghostFrame.gear || '1',
            steerDeg: Math.round(
              ghostCoachMode === 'follow' && activeStepObj
                ? activeStepObj.steerDeg
                : ghostFrame.steerDeg || 0,
            ),
            stepIdx: activeStepIdx,
            stepTotal: Math.max(1, stepsArr.length),
            isPause: Boolean(ghostFrame.isPause),
            syncPct: ghostComp?.syncPct ?? 100,
            followDistM: followDist,
          });
        }
        setHud({
          speedKmh: Math.round(Math.abs(s.v) * 3.6),
          minDistCm: Math.round(minDist * 100),
          bumps: s.bumps,
          shifts: s.shifts,
          insideCount: evalRes?.insideCount ?? 0,
          angleErrDeg: evalRes ? Number(evalRes.angleErrDeg.toFixed(1)) : 0,
          gripPct: s.gripPct,
          understeer: s.understeer,
          offRoad: s.offRoad,
          apexDone: Object.keys(s.apexHits).length,
          apexTotal: isParking ? 0 : track.apexes.length,
          elapsed: Number(s.elapsed.toFixed(1)),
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
    mode,
    activeChallenge,
    track,
    activeVehicle,
    obstaclePolys,
    idealTraj,
    ghostRouteMode,
    ghostCoachMode,
    ghostRefVehicle,
    camFollow,
    showGuides,
    showIdealLine,
    hasAckermannPerk,
    activeMod,
    slotInfo,
    symptomFeel,
    symptomLogged,
    onUpdateParkingStar,
    onUpdateCurveStar,
  ]);

  const steeringWheelDeg = Math.round(steerDegUI * activeVehicle.steerRatio);
  const proximityColor = hud.minDistCm < 28 ? '#FF5A45' : hud.minDistCm < 65 ? '#F2B824' : '#5AC48D';
  const mentorAvatar =
    mentorSprites?.[hud.mentorMood] || mentorSprites?.idle || '/media/volvo-perfil.jpg';

  const handleFinishShiftManeuver = (fastAssisted = false, mentorRescue = false) => {
    workshopAudio.silenceEngine();
    const stars = fastAssisted ? 3 : mentorRescue ? 1 : hud.won?.stars || 2;
    const bumps = fastAssisted ? 0 : mentorRescue ? hud.bumps : hud.won?.bumps || 0;
    const neonBonus = hasTougeNeon ? 10 : 0;
    const tipBonus =
      isDelivery && fastAssisted && hasValetUpgrade
        ? 30 + neonBonus
        : !fastAssisted && !mentorRescue && stars === 3 && isDelivery
          ? 30 + neonBonus
          : stars >= 2 && !mentorRescue
            ? 15
            : 0;
    onComplete?.({
      stars,
      bumps,
      shifts: hud.won?.shifts ?? hud.shifts,
      elapsed: hud.won?.elapsed ?? hud.elapsed,
      tipBonus,
      fastAssisted,
      mentorRescue,
      symptomNoticed: Boolean(isReception && symptomFeel?.text),
      symptomNote: isReception ? symptomFeel?.text : null,
    });
  };

  return (
    <div className="ws-parking-stage-root fullscreen-drive">
      {/* ULTRA-SLIM SINGLE-ROW DRIVING TOPBAR (Recovers >2x map height on mobile!) */}
      <header className="ws-parking-topbar slim-drive-bar">
        <div className="ws-parking-topbar-left">
          {onBack && (
            <button type="button" className="anime-btn-ghost slim-icon-btn" onClick={onBack} title="Volver">
              <ArrowLeft size={15} />
            </button>
          )}

          <div className="ws-phase-pill-wrap">
            <span className={`ws-phase-tag phase-${phase}`}>
              {isReception ? 'RECEPCIÓN' : isDelivery ? 'ENTREGA' : 'PRÁCTICA'}
            </span>
            <strong className="ws-slot-title">
              {clientName ? `${clientName} · ` : ''}
              {activeVehicle.shortName}
            </strong>
          </div>

          {isPractice && (
            <div className="game-mode-switch">
              <button
                type="button"
                className={mode === 'parking' ? 'active' : ''}
                onClick={() => setMode('parking')}
              >
                <Car size={13} /> Boxes
              </button>
              <button
                type="button"
                className={mode === 'curves' ? 'active' : ''}
                onClick={() => setMode('curves')}
              >
                <Flag size={13} /> Touge
              </button>
            </div>
          )}
        </div>

        <div className="ws-parking-topbar-right">
          {!isPractice && !hud.won && (isDelivery || hud.bumps >= 2 || mentorLevel === 'guided') && (
            <button
              type="button"
              className={canFastDeliver ? 'anime-btn-accent slim-assist-btn' : 'anime-btn-ghost slim-assist-btn'}
              onClick={() => handleFinishShiftManeuver(canFastDeliver, !canFastDeliver)}
              title={isReception ? 'Que Kenji meta el auto al box' : 'Entrega asistida con Kenji'}
            >
              {isDelivery ? <FastForward size={13} /> : <HelpCircle size={13} />}
              <span>{isReception ? 'Kenji' : canFastDeliver ? 'Rápida 3★' : 'Kenji'}</span>
            </button>
          )}

          {isPractice && (
            <select
              className="game-car-select"
              value={selectedVehicleId}
              onChange={(e) => setSelectedVehicleId(e.target.value)}
              aria-label="Seleccionar vehículo"
            >
              {PARKING_VEHICLES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.shortName} ({v.length.toFixed(2)}m)
                </option>
              ))}
            </select>
          )}

          {mode === 'parking' && (
            <>
              <button
                type="button"
                className={`game-icon-btn keep-label ${ghostRouteMode !== 'off' ? 'active' : ''}`}
                onClick={() => {
                  if (ghostRouteMode === 'off') {
                    setGhostRouteMode('easy');
                    setGhostPlaying(true);
                  } else {
                    setGhostRouteMode('off');
                    setGhostPlaying(false);
                  }
                }}
                title="Mostrar u ocultar el panel de Ruta Fantasma (Ideal, Fácil y Mi Fantasma)"
              >
                <Ghost size={14} />{' '}
                <span>
                  {ghostRouteMode === 'off'
                    ? 'Activar Fantasma'
                    : ghostRouteMode === 'easy'
                      ? 'Fantasma: Fácil'
                      : ghostRouteMode === 'personal'
                        ? 'Mi Fantasma'
                        : 'Fantasma: Ideal'}
                </span>
              </button>
              <button
                type="button"
                className={`game-icon-btn ${camFollow ? 'active' : ''}`}
                onClick={() => setCamFollow((c) => !c)}
                title="Alternar Zoom / Mapa completo"
              >
                <Camera size={14} />
              </button>
            </>
          )}

          <button
            type="button"
            className={`game-icon-btn ${showGuides ? 'active' : ''}`}
            onClick={() => setShowGuides((g) => !g)}
            title="Arcos de trayectoria"
          >
            {showGuides ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>

          <button type="button" className="game-icon-btn" onClick={resetRun} title="Reiniciar maniobra (X)">
            <RotateCcw size={14} />
          </button>

          <RadioTougeWidget iconOnly />
        </div>
      </header>

      {/* PRACTICE LEVEL STRIP (Only in Free Practice mode) */}
      {isPractice && (
        <div className="ws-practice-substrip">
          <div className="game-level-strip">
            {mode === 'parking'
              ? PARKING_CHALLENGES.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    className={`game-lvl-pill ${idx === practiceIdx ? 'active' : ''} ${parkingStars[ch.id] ? 'done' : ''}`}
                    onClick={() => setPracticeIdx(idx)}
                  >
                    <span>{ch.number}</span> {ch.shortTitle}
                    {parkingStars[ch.id] ? <em>{'★'.repeat(parkingStars[ch.id])}</em> : null}
                  </button>
                ))
              : CORNERING_TRACKS.map((tr, idx) => (
                  <button
                    key={tr.id}
                    type="button"
                    className={`game-lvl-pill ${idx === curveIdx ? 'active' : ''} ${curveStars[tr.id] ? 'done' : ''}`}
                    onClick={() => setCurveIdx(idx)}
                  >
                    <span>{tr.number}</span> {tr.shortTitle}
                    {curveStars[tr.id] ? <em>{'★'.repeat(curveStars[tr.id])}</em> : null}
                  </button>
                ))}
          </div>
        </div>
      )}

      {/* DEDICATED ZERO-OVERLAP GHOST TRACK SCHOOL DOCK (Never covers Kenji or the map!) */}
      {mode === 'parking' && ghostRouteMode !== 'off' && (
        <section className="ghost-school-dock" aria-label="Escuela de Ruta Fantasma">
          <div className="ghost-dock-row-main">
            {/* 1. ROUTE SELECTOR: IDEAL vs FÁCIL vs MI FANTASMA */}
            <div className="ghost-route-switch" role="tablist" aria-label="Tipo de Ruta Fantasma">
              <button
                type="button"
                className={ghostRouteMode === 'easy' ? 'active easy' : ''}
                onClick={() => setGhostRouteMode('easy')}
                title={activeChallenge.easySummary || 'Ruta Fácil paso a paso con pausas de volante'}
              >
                <Sparkles size={12} /> Fácil (Escuela)
              </button>
              <button
                type="button"
                className={ghostRouteMode === 'perfect' ? 'active pro' : ''}
                onClick={() => setGhostRouteMode('perfect')}
                title={activeChallenge.idealSummary || 'Ruta Ideal continua con mínimos movimientos'}
              >
                <Ghost size={12} /> Ideal (Pro)
              </button>
              <button
                type="button"
                className={ghostRouteMode === 'personal' ? 'active personal' : ''}
                disabled={!savedPersonalRun}
                onClick={() => savedPersonalRun && setGhostRouteMode('personal')}
                title={
                  savedPersonalRun
                    ? `Tu mejor fantasma grabado (${savedPersonalRun.stars}★ en ${savedPersonalRun.elapsed}s)`
                    : 'Completa este estacionamiento una vez para grabar tu propio Fantasma'
                }
              >
                <Trophy size={12} /> Mi Fantasma {savedPersonalRun ? `(${savedPersonalRun.stars}★)` : '🔒'}
              </button>
            </div>

            {/* 2. 3 INTERACTIVE LEARNING MODES: DEMO / ¡SÍGUEME! / SOMBRA FORZA */}
            <div className="ghost-coach-mode-switch" role="group" aria-label="Modo de entrenamiento con Fantasma">
              <button
                type="button"
                className={ghostCoachMode === 'demo' ? 'active' : ''}
                onClick={() => {
                  setGhostCoachMode('demo');
                  setGhostPlaying(true);
                }}
                title="Ver demostración animada y saltar a cualquier paso"
              >
                <Play size={11} /> Ver Demo
              </button>
              <button
                type="button"
                className={ghostCoachMode === 'follow' ? 'active follow' : ''}
                onClick={() => {
                  setGhostCoachMode('follow');
                  ghostRef.current.followStepIdx = 0;
                  ghostRef.current.time = 0;
                }}
                title="¡Sígueme!: el fantasma avanza hito por hito esperándote y verificando tu marcha y volante"
              >
                <Target size={11} /> ¡Sígueme!
              </button>
              <button
                type="button"
                className={ghostCoachMode === 'shadow' ? 'active shadow' : ''}
                onClick={() => {
                  setGhostCoachMode('shadow');
                  resetRun();
                }}
                title="Sombra Forza: el fantasma arranca automáticamente apenas pisas el acelerador"
              >
                <Zap size={11} /> Sombra Forza
              </button>
            </div>

            {/* 3. TRANSPORT / LIVE MATCH INDICATORS */}
            {ghostCoachMode === 'demo' && (
              <div className="ghost-transport">
                <button
                  type="button"
                  className={`ghost-play-btn ${ghostPlaying ? 'playing' : ''}`}
                  onClick={() => {
                    if (!ghostPlaying && ghostRef.current.time >= (idealTraj.totalDuration || 0) - 0.05) {
                      ghostRef.current.time = 0;
                      ghostRef.current.holdEnd = 0;
                    }
                    setGhostPlaying((p) => !p);
                  }}
                >
                  {ghostPlaying ? <Pause size={12} /> : <Play size={12} />}
                  <span>{ghostPlaying ? 'Pausa' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  className="ghost-mini-btn"
                  onClick={() => {
                    ghostRef.current.time = 0;
                    ghostRef.current.holdEnd = 0;
                    setGhostPlaying(true);
                  }}
                  title="Ver desde el inicio"
                >
                  <RotateCcw size={12} />
                </button>
                <button
                  type="button"
                  className="ghost-mini-btn speed"
                  onClick={() => setGhostSpeed((sp) => (sp === 0.5 ? 1 : sp === 1 ? 1.5 : 0.5))}
                  title="Velocidad de reproducción"
                >
                  {ghostSpeed}×
                </button>
                <input
                  type="range"
                  className="ghost-scrubber"
                  min={0}
                  max={Math.max(0.1, ghostHud.total)}
                  step={0.04}
                  value={Math.min(ghostHud.t, ghostHud.total)}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    ghostRef.current.time = v;
                    ghostRef.current.holdEnd = 0;
                    setGhostPlaying(false);
                    setGhostHud((prev) => ({ ...prev, t: v }));
                  }}
                  aria-label="Línea de tiempo del auto fantasma"
                />
              </div>
            )}

            {ghostCoachMode === 'follow' && (
              <div className="ghost-follow-checks">
                <span className={`ghost-match-pill ${gearUI === ghostHud.gear ? 'ok' : 'need'}`}>
                  Marcha {ghostHud.gear === 'R' ? 'R' : '1ª'} {gearUI === ghostHud.gear ? '✓' : '← cámbiala'}
                </span>
                <span
                  className={`ghost-match-pill ${Math.abs(steerDegUI - ghostHud.steerDeg) <= 9 ? 'ok' : 'need'}`}
                >
                  Volante{' '}
                  {ghostHud.steerDeg === 0
                    ? '0° Recto'
                    : ghostHud.steerDeg > 0
                      ? `+${ghostHud.steerDeg}° DER`
                      : `${ghostHud.steerDeg}° IZQ`}{' '}
                  {Math.abs(steerDegUI - ghostHud.steerDeg) <= 9 ? '✓' : ''}
                </span>
                <span className="ghost-dist-pill">Meta paso: {ghostHud.followDistM} m</span>
              </div>
            )}

            {ghostCoachMode === 'shadow' && (
              <div className="ghost-follow-checks">
                <span
                  className={`ghost-match-pill ${ghostHud.syncPct >= 75 ? 'ok' : 'need'}`}
                  title="Qué tan fielmente tu trayectoria sigue al Fantasma"
                >
                  Sincronía: {ghostHud.syncPct}%
                </span>
                <button
                  type="button"
                  className="ghost-mini-btn"
                  onClick={resetRun}
                  title="Reiniciar salida con Sombra Forza"
                >
                  <RotateCcw size={11} /> Salida
                </button>
              </div>
            )}
          </div>

          {/* SECOND SLIM LINE: CLICKABLE STEP PILLS + REAL-WORLD MIRROR/CURB INSTRUCTION */}
          <div className="ghost-dock-row-cue">
            <div className="ghost-step-pills" aria-label="Pasos de la maniobra">
              {(idealTraj.steps || []).map((st, idx) => (
                <button
                  key={st.num}
                  type="button"
                  className={`ghost-step-pill gear-${st.gear} ${idx === ghostHud.stepIdx ? 'current' : idx < ghostHud.stepIdx ? 'done' : ''}`}
                  onClick={() => {
                    if (ghostCoachMode === 'follow') {
                      ghostRef.current.followStepIdx = idx;
                      ghostRef.current.time = st.tStart;
                    } else {
                      setGhostCoachMode('demo');
                      ghostRef.current.time = st.tStart;
                      ghostRef.current.holdEnd = 0;
                      setGhostPlaying(false);
                    }
                  }}
                  title={`Ir al Paso ${st.num}: ${st.tag}`}
                >
                  P{st.num}
                </button>
              ))}
            </div>

            <span className={`ghost-live-tag gear-${ghostHud.gear}`}>
              {ghostHud.isPause ? '⏸ GIRA DETENIDO' : ghostHud.tag}
            </span>

            <p className="ghost-coach-tip-text">
              {ghostStepToast || ghostHud.coachTip || idealTraj.summary}
            </p>
          </div>
        </section>
      )}

      {/* CANVAS VIEWPORT */}
      <div ref={stageRef} className="game-viewport">
        <canvas ref={canvasRef} className="game-canvas" />

        {/* LIVE MENTOR KENJI ANIME COACHING CARD + TELEMETRY */}
        <div className="game-hud-top">
          <div className={`kenji-parking-card mood-${hud.mentorMood} ${mentorAskOpen ? 'open' : 'collapsed'}`}>
            <button
              type="button"
              className="kenji-avatar-btn"
              onClick={() => {
                setMentorAskOpen((v) => !v);
                workshopAudio.playVoiceBlip('mentor');
              }}
              title="Toca para mostrar u ocultar consejos del Maestro Kenji"
            >
              <img src={mentorAvatar} alt="Maestro Kenji" className="kenji-mini-portrait" />
              <span className="kenji-badge">KENJI</span>
            </button>
            {mentorAskOpen ? (
              <div className="kenji-speech-body">
                <div className="kenji-speech-top">
                  <strong>
                    Maestro Kenji · {activeVehicle.shortName} ({activeVehicle.length.toFixed(2)} m)
                  </strong>
                  <button type="button" onClick={() => setMentorAskOpen(false)} aria-label="Minimizar consejo">
                    ▾
                  </button>
                </div>
                <p>{hud.coach}</p>
              </div>
            ) : (
              <button
                type="button"
                className="kenji-expand-chip"
                onClick={() => {
                  setMentorAskOpen(true);
                  workshopAudio.playVoiceBlip('mentor');
                }}
              >
                Pedir consejo a Kenji ▸
              </button>
            )}
          </div>

          <div className="game-hud-telemetry">
            <div className="game-stat-chip">
              <small>VEL</small>
              <strong>
                {hud.speedKmh} <small>km/h</small>
              </strong>
            </div>
            {mode === 'parking' ? (
              <>
                <div className="game-stat-chip" style={{ borderColor: proximityColor }}>
                  <small>SENSOR</small>
                  <strong style={{ color: proximityColor }}>
                    {hud.minDistCm >= 250 ? '>2,5m' : `${hud.minDistCm}cm`}
                  </strong>
                </div>
                <div className="game-stat-chip">
                  <small>BOX</small>
                  <strong>
                    {hud.insideCount}/4 · {hud.angleErrDeg}°
                  </strong>
                </div>
              </>
            ) : (
              <>
                <div className="game-stat-chip">
                  <small>AGARRE</small>
                  <strong>{hud.gripPct}%</strong>
                </div>
                <div className="game-stat-chip">
                  <small>ÁPICES</small>
                  <strong>
                    {hud.apexDone}/{hud.apexTotal}
                  </strong>
                </div>
              </>
            )}
          </div>
        </div>

        {/* TINY 1-LINE AUTO-FADING PILL (NEVER OBSTRUCTS THE PARKING MAP!) */}
        {isReception && symptomPillVisible && !hud.won && (
          <div className="ws-micro-symptom-pill" role="status">
            <AlertTriangle size={13} />
            <span>Pista al volante anotada en la orden</span>
          </div>
        )}

        {/* VICTORY OVERLAY */}
        {hud.won && (
          <div className="game-victory-backdrop" role="status" aria-live="polite">
            <div className="parking-victory-card anime-victory-card">
              <div className="parking-victory-stars">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    size={28}
                    fill={n <= hud.won.stars ? '#F2B824' : 'transparent'}
                    color={n <= hud.won.stars ? '#F2B824' : '#5E6575'}
                  />
                ))}
              </div>
              <h4>
                {isReception
                  ? '¡VEHÍCULO EN BOX DE TALLER!'
                  : isDelivery
                    ? '¡ENTREGA IMPECABLE AL CLIENTE!'
                    : hud.won.type === 'parking'
                      ? '¡MANIOBRA DOMINADA!'
                      : '¡TRAMO TOUGE COMPLETADO!'}
              </h4>
              <p>
                {activeVehicle.name} ({activeVehicle.length.toFixed(2)} m × {activeVehicle.width.toFixed(3)} m)
              </p>

              {hud.won.type === 'parking' ? (
                <div className="parking-victory-stats">
                  <span>
                    Centrado: <strong>{hud.won.latCm} cm</strong>
                  </span>
                  <span>
                    Ángulo: <strong>{hud.won.angDeg}°</strong>
                  </span>
                  <span>
                    Cambios 1ª/R: <strong>{hud.won.shifts}</strong>
                  </span>
                  <span>
                    Roces: <strong style={{ color: hud.won.bumps === 0 ? '#5AC48D' : '#FF5A45' }}>{hud.won.bumps}</strong>
                  </span>
                  {hud.won.ghostSyncPct != null && (
                    <span>
                      Sincronía Fantasma: <strong style={{ color: '#7EE3FF' }}>{hud.won.ghostSyncPct}%</strong>
                    </span>
                  )}
                  <span style={{ color: '#F2B824' }}>
                    🏁 <strong>Mi Fantasma guardado</strong>
                  </span>
                </div>
              ) : (
                <div className="parking-victory-stats">
                  <span>
                    Ápices: <strong>{hud.won.apexDone}/{hud.won.apexTotal}</strong>
                  </span>
                  <span>
                    Fuera de pista: <strong>{hud.won.offRoadSec} s</strong>
                  </span>
                  <span>
                    Trazo: <strong>{hud.won.avgErrM} m</strong>
                  </span>
                  <span>
                    Salida: <strong>{hud.won.exitKmh} km/h</strong>
                  </span>
                </div>
              )}

              {!isPractice && isReception && symptomFeel?.text && (
                <div className="ws-arrival-symptom-card">
                  <AlertTriangle size={15} />
                  <div>
                    <strong>Pista sentida al volante (anotada en tu libreta):</strong>
                    <p>{symptomFeel.text}</p>
                  </div>
                </div>
              )}

              {!isPractice && isDelivery && hud.won.stars === 3 && (
                <div className="ws-tip-banner">
                  <Sparkles size={15} /> ¡Bono Cero Roces! El cliente te deja <strong>+$30 de propina</strong> y <strong>+3% Reputación</strong>.
                </div>
              )}

              <div className="parking-victory-btns">
                <button type="button" className="parking-mini-btn" onClick={resetRun}>
                  <RotateCcw size={13} /> Repetir
                </button>
                {isPractice ? (
                  mode === 'parking' ? (
                    <button
                      type="button"
                      className="parking-next-btn"
                      onClick={() => setPracticeIdx((i) => (i + 1) % PARKING_CHALLENGES.length)}
                    >
                      Siguiente Box →
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="parking-next-btn"
                      onClick={() => setCurveIdx((i) => (i + 1) % CORNERING_TRACKS.length)}
                    >
                      Siguiente Tramo Touge →
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    className="parking-next-btn"
                    onClick={() => handleFinishShiftManeuver(false, false)}
                  >
                    {isReception ? 'Abrir el Capó e Iniciar Diagnóstico →' : 'Cerrar Orden y Cobrar Turno →'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TOUCH & DESKTOP CONTROLS */}
        <div ref={controlsOverlayRef} className="game-controls-overlay">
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
                  aria-label="Volante giratorio táctil"
                  aria-valuemin={-Math.round(activeVehicle.maxSteerDeg * activeVehicle.steerRatio)}
                  aria-valuemax={Math.round(activeVehicle.maxSteerDeg * activeVehicle.steerRatio)}
                  aria-valuenow={steeringWheelDeg}
                  tabIndex={0}
                >
                  <svg
                    viewBox="0 0 120 120"
                    className="game-wheel-svg"
                    style={{ transform: `rotate(${steeringWheelDeg}deg)` }}
                  >
                    <circle cx="60" cy="60" r="50" fill="rgba(16,18,24,0.8)" stroke="#DCE1EA" strokeWidth="10" />
                    <path d="M 52 10 A 50 50 0 0 1 68 10" fill="none" stroke="#F04E32" strokeWidth="11" strokeLinecap="round" />
                    <line x1="15" y1="60" x2="105" y2="60" stroke="#9FA6B2" strokeWidth="8.5" strokeLinecap="round" />
                    <line x1="60" y1="60" x2="60" y2="107" stroke="#9FA6B2" strokeWidth="9" strokeLinecap="round" />
                    <circle cx="60" cy="60" r="17" fill="#1E232D" stroke="#F2B824" strokeWidth="2.5" />
                    <text x="60" y="63" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700" fill="#F2B824">
                      {activeVehicle.id === 'volvo-245' ? '245' : 'M3'}
                    </text>
                  </svg>
                </div>
                <span className="game-wheel-readout">
                  {steeringWheelDeg > 0 ? `+${steeringWheelDeg}°` : `${steeringWheelDeg}°`} ({steerDegUI > 0 ? `+${steerDegUI}°` : `${steerDegUI}°`})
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
              <strong>WASD / Flechas</strong> Conducir
            </span>
            <span>
              <strong>Espacio</strong> Freno
            </span>
            <span>
              <strong>1 / R</strong> Marcha
            </span>
            <span>
              <strong>C</strong> Recto 0°
            </span>
            <span>
              <strong>X</strong> Reiniciar
            </span>
          </div>

          <div className="game-right-pad">
            <div className="game-shifter" role="group" aria-label="Palanca de cambios">
              <button
                type="button"
                data-touch-hold="true"
                className={`game-shift-btn fwd ${gearUI === '1' ? 'active' : ''}`}
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  setGear('1');
                }}
                onClick={() => setGear('1')}
              >
                {mode === 'parking' ? '1ª' : 'D'}
              </button>
              <button
                type="button"
                data-touch-hold="true"
                className={`game-shift-btn rev ${gearUI === 'R' ? 'active' : ''}`}
                onContextMenu={(e) => e.preventDefault()}
                onPointerDown={(e) => {
                  e.preventDefault();
                  setGear('R');
                }}
                onClick={() => setGear('R')}
              >
                R
              </button>
            </div>

            <button
              type="button"
              className={`game-pedal brake-pedal ${pedalVisual.brake ? 'pressed' : ''}`}
              {...pedalHoldProps('brakeBtn', 'brake')}
              aria-label="Pedal de freno"
            >
              <span className="pedal-grooves" aria-hidden="true" />
              <strong>FRENO</strong>
            </button>

            <button
              type="button"
              className={`game-pedal gas-pedal ${gearUI === 'R' ? 'rev-mode' : ''} ${pedalVisual.gas ? 'pressed' : ''}`}
              {...pedalHoldProps('gasBtn', 'gas')}
              aria-label="Pedal de acelerador"
            >
              <span className="pedal-grooves" aria-hidden="true" />
              <strong>{gearUI === 'R' ? 'REV (R)' : 'GAS'}</strong>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 2D ANIME / INITIAL-D CANVAS RENDERER ==================== */

function renderStageCanvas({
  canvas,
  stageEl,
  mode,
  challenge,
  track,
  vehicle,
  sim,
  braking,
  obstaclePolys,
  idealTraj,
  ghostFrame,
  ghostAfterimages = [],
  ghostRouteMode,
  ghostCoachMode = 'demo',
  followWaitingTarget = false,
  ghostVehicle,
  playerTrail = [],
  evalRes,
  minDist,
  camFollow,
  showGuides,
  showIdealLine,
  hasAckermannPerk,
  skidMarks,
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

  const hudBottomPad = cssW < 720 ? 118 : 96;
  const hudTopPad = 68;
  const usableH = Math.max(180, cssH - hudBottomPad - hudTopPad);

  if (mode === 'parking') {
    ctx.fillStyle = '#11151D';
    ctx.fillRect(0, 0, cssW, cssH);

    let scale;
    let offsetX;
    let offsetY;
    if (camFollow) {
      scale = Math.max(26, Math.min(44, Math.min(cssW, usableH) / 9.5));
      offsetX = cssW / 2 - sim.camX * scale;
      offsetY = hudTopPad + usableH / 2 - sim.camY * scale;
    } else {
      scale = Math.min((cssW - 24) / challenge.worldW, usableH / challenge.worldH);
      offsetX = (cssW - challenge.worldW * scale) / 2;
      offsetY = hudTopPad + (usableH - challenge.worldH * scale) / 2;
    }

    const toX = (mx) => offsetX + mx * scale;
    const toY = (my) => offsetY + my * scale;

    // Night garage asphalt
    ctx.fillStyle = '#1E2430';
    ctx.fillRect(toX(0), toY(0), challenge.worldW * scale, challenge.worldH * scale);

    // 1m tactical grid
    ctx.strokeStyle = 'rgba(130, 185, 255, 0.055)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= challenge.worldW; x++) {
      ctx.beginPath();
      ctx.moveTo(toX(x), toY(0));
      ctx.lineTo(toX(x), toY(challenge.worldH));
      ctx.stroke();
    }
    for (let y = 0; y <= challenge.worldH; y++) {
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(y));
      ctx.lineTo(toX(challenge.worldW), toY(y));
      ctx.stroke();
    }

    drawParkingMarkings(ctx, challenge, toX, toY, scale);

    // Target workshop bay
    const { target } = challenge;
    ctx.save();
    ctx.translate(toX(target.cx), toY(target.cy));
    ctx.rotate(target.angle);
    const pulse = 0.55 + 0.35 * Math.sin(now / 340);
    const bayCol = evalRes?.readyToWin
      ? '#4CD98B'
      : evalRes?.wrongDirection
        ? '#FF5A45'
        : evalRes?.allInside
          ? '#F2B824'
          : '#4FD1FF';
    ctx.fillStyle = evalRes?.readyToWin ? 'rgba(76,217,139,0.24)' : 'rgba(79,209,255,0.13)';
    const tw = target.length * scale;
    const th = target.width * scale;
    ctx.fillRect(-tw / 2, -th / 2, tw, th);
    ctx.strokeStyle = bayCol;
    ctx.lineWidth = evalRes?.readyToWin ? 3.2 : 2.4;
    ctx.setLineDash(evalRes?.readyToWin ? [] : [9, 6]);
    ctx.strokeRect(-tw / 2, -th / 2, tw, th);
    ctx.setLineDash([]);

    ctx.fillStyle = bayCol;
    ctx.globalAlpha = evalRes?.readyToWin ? 0.95 : pulse;
    ctx.beginPath();
    ctx.moveTo(tw * 0.28, 0);
    ctx.lineTo(tw * 0.12, -10);
    ctx.lineTo(tw * 0.12, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    for (let i = 0; i < obstaclePolys.length; i++) {
      drawParkingObstacle(ctx, obstaclePolys[i], toX, toY, scale);
    }

    if (showIdealLine && idealTraj) {
      drawIdealParkingPath(
        ctx,
        idealTraj,
        toX,
        toY,
        scale,
        'lines',
        ghostRouteMode,
        ghostFrame?.stepIdx ?? 0,
        now,
      );
    }

    // Player's own live dotted breadcrumb trail so you can visually compare against the Ghost Track!
    if (playerTrail.length > 1) {
      drawPlayerBreadcrumbTrail(ctx, playerTrail, toX, toY);
    }

    if (showGuides) {
      drawGuides(ctx, sim, vehicle, toX, toY, minDist, hasAckermannPerk, scale);
    }

    // Forza Spirit Motion Afterimages + Holographic Ghost Car!
    if (showIdealLine && ghostFrame && ghostVehicle) {
      for (let a = ghostAfterimages.length - 1; a >= 0; a--) {
        const ai = ghostAfterimages[a];
        if (ai?.frame) {
          drawGhostCar(ctx, ai.frame, ghostVehicle, ghostRouteMode, toX, toY, scale, {
            alphaMul: ai.alpha,
            hideBadge: true,
          });
        }
      }
      drawGhostCar(ctx, ghostFrame, ghostVehicle, ghostRouteMode, toX, toY, scale, {
        isFollowTarget: ghostCoachMode === 'follow' && followWaitingTarget,
        now,
      });
    }

    drawAnimeCar(ctx, sim, vehicle, braking, toX, toY, scale);

    if (showIdealLine && idealTraj) {
      drawIdealParkingPath(
        ctx,
        idealTraj,
        toX,
        toY,
        scale,
        'pins',
        ghostRouteMode,
        ghostFrame?.stepIdx ?? 0,
        now,
      );
    }

    if (sim.hitFlash > 0 && sim.lastHit) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 76, 54, ${sim.hitFlash})`;
      ctx.fillStyle = `rgba(255, 76, 54, ${sim.hitFlash * 0.35})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(toX(sim.lastHit.x), toY(sim.lastHit.y), 16 + (1 - sim.hitFlash) * 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Night Touge Pass
    ctx.fillStyle = '#121C19';
    ctx.fillRect(0, 0, cssW, cssH);

    const scale = Math.max(16, Math.min(26, Math.min(cssW, usableH) / 18));
    const offsetX = cssW / 2 - sim.camX * scale;
    const offsetY = hudTopPad + usableH / 2 - sim.camY * scale;
    const toX = (mx) => offsetX + mx * scale;
    const toY = (my) => offsetY + my * scale;

    ctx.beginPath();
    track.leftEdge.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
    for (let i = track.rightEdge.length - 1; i >= 0; i--) {
      ctx.lineTo(toX(track.rightEdge[i].x), toY(track.rightEdge[i].y));
    }
    ctx.closePath();
    ctx.fillStyle = '#242B37';
    ctx.fill();

    [track.leftEdge, track.rightEdge].forEach((edge) => {
      ctx.strokeStyle = '#EAE4D8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      edge.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
      ctx.stroke();

      ctx.strokeStyle = '#F04E32';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 12]);
      ctx.beginPath();
      edge.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
      ctx.stroke();
      ctx.setLineDash([]);
    });

    ctx.strokeStyle = 'rgba(242, 184, 36, 0.45)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([12, 14]);
    ctx.beginPath();
    track.spine.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
    ctx.stroke();
    ctx.setLineDash([]);

    const bStart = Math.floor(track.brakeZone.uStart * (track.spine.length - 1));
    const bEnd = Math.floor(track.brakeZone.uEnd * (track.spine.length - 1));
    ctx.strokeStyle = 'rgba(240, 78, 50, 0.65)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = bStart; i <= bEnd; i++) {
      const p = track.idealLine[i];
      if (i === bStart) ctx.moveTo(toX(p.x), toY(p.y));
      else ctx.lineTo(toX(p.x), toY(p.y));
    }
    ctx.stroke();

    if (showGuides) {
      ctx.strokeStyle = 'rgba(90, 196, 141, 0.72)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      track.idealLine.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    track.apexes.forEach((ap) => {
      const hit = Boolean(sim.apexHits[ap.id]);
      ctx.fillStyle = hit ? 'rgba(76, 217, 139, 0.28)' : 'rgba(79, 209, 255, 0.25)';
      ctx.strokeStyle = hit ? '#4CD98B' : '#4FD1FF';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(toX(ap.x), toY(ap.y), ap.radius * scale * 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hit ? '#4CD98B' : '#E8F4FF';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(hit ? '✓ ÁPICE' : ap.label, toX(ap.x), toY(ap.y) + 3);
    });

    const fin = track.finish;
    ctx.save();
    ctx.translate(toX(fin.x), toY(fin.y));
    ctx.rotate(fin.angle + Math.PI / 2);
    const gateW = fin.halfW * 2 * scale;
    const sq = 10;
    const cols = Math.floor(gateW / sq);
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < 2; r++) {
        ctx.fillStyle = (c + r) % 2 === 0 ? '#FFFDF9' : '#141518';
        ctx.fillRect(-gateW / 2 + c * sq, -sq + r * sq, sq, sq);
      }
    }
    ctx.restore();

    if (skidMarks.length > 0) {
      ctx.fillStyle = 'rgba(10, 12, 16, 0.58)';
      for (let i = 0; i < skidMarks.length; i++) {
        ctx.fillRect(toX(skidMarks[i].x) - 2, toY(skidMarks[i].y) - 2, 4, 4);
      }
    }

    drawAnimeCar(ctx, sim, vehicle, braking, toX, toY, scale);
  }

  ctx.restore();
}

function drawParkingMarkings(ctx, challenge, toX, toY, scale) {
  const m = challenge.markings;
  ctx.save();
  if (m.type === 'parallel' || m.type === 'parallel-left') {
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.25)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 14]);
    ctx.beginPath();
    ctx.moveTo(toX(0.4), toY(m.centerLineY));
    ctx.lineTo(toX(challenge.worldW - 0.4), toY(m.centerLineY));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#F2B824';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(m.curbY));
    ctx.lineTo(toX(challenge.worldW), toY(m.curbY));
    ctx.stroke();
  } else if (m.type === 'bay-bottom' || m.type === 'bay-top') {
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.42)';
    ctx.lineWidth = 2.2;
    m.baysX.forEach((bx) => {
      ctx.beginPath();
      ctx.moveTo(toX(bx), toY(m.bayTopY));
      ctx.lineTo(toX(bx), toY(m.bayBottomY));
      ctx.stroke();
    });
  } else if (m.type === 'diagonal-45' || m.type === 'diagonal-45-rev') {
    ctx.strokeStyle = 'rgba(242, 184, 36, 0.6)';
    ctx.lineWidth = 2.2;
    const ang = m.type === 'diagonal-45-rev' ? Math.PI / 4 : -Math.PI / 4;
    m.centersX.forEach((cx) => {
      [-1.9, 1.9].forEach((off) => {
        const bx = cx + off;
        ctx.beginPath();
        ctx.moveTo(toX(bx - Math.cos(ang) * 2.55), toY(m.centerY - Math.sin(ang) * 2.55));
        ctx.lineTo(toX(bx + Math.cos(ang) * 2.55), toY(m.centerY + Math.sin(ang) * 2.55));
        ctx.stroke();
      });
    });
  } else if (m.type === 'alley-dock') {
    ctx.strokeStyle = 'rgba(242, 184, 36, 0.65)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(toX(m.dockX), toY(m.dockTopY));
    ctx.lineTo(toX(m.dockX), toY(m.dockBottomY));
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (m.type === 'house-driveway') {
    // Sidewalk pavement & sloped driveway ramp ("rebaje de cordón")
    ctx.fillStyle = 'rgba(255, 253, 249, 0.05)';
    ctx.fillRect(toX(0), toY(m.curbY), challenge.worldW * scale, (m.gateY - m.curbY) * scale);
    ctx.fillStyle = 'rgba(79, 209, 255, 0.09)';
    ctx.fillRect(
      toX(m.gateLeftX),
      toY(m.curbY),
      (m.gateRightX - m.gateLeftX) * scale,
      (m.gateY - m.curbY) * scale,
    );
    // Pasaje centerline
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(toX(0.5), toY(m.pasajeCenterY));
    ctx.lineTo(toX(challenge.worldW - 0.5), toY(m.pasajeCenterY));
    ctx.stroke();
    ctx.setLineDash([]);
    // Curb yellow edges on left & right of driveway cut
    ctx.strokeStyle = '#F2B824';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(m.curbY));
    ctx.lineTo(toX(m.gateLeftX), toY(m.curbY));
    ctx.moveTo(toX(m.gateRightX), toY(m.curbY));
    ctx.lineTo(toX(challenge.worldW), toY(m.curbY));
    ctx.stroke();
    // Sliding gate ground rail
    ctx.strokeStyle = 'rgba(130, 232, 190, 0.75)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(toX(m.gateLeftX), toY(m.gateY));
    ctx.lineTo(toX(m.gateRightX), toY(m.gateY));
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (m.type === 'garage-L') {
    ctx.strokeStyle = 'rgba(242, 184, 36, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(toX(m.garageLeftX), toY(m.garageDoorY));
    ctx.lineTo(toX(m.garageRightX), toY(m.garageDoorY));
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (m.type === 'underground-real') {
    ctx.strokeStyle = 'rgba(242, 184, 36, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(toX(21.0), toY(m.nicheDividerY));
    ctx.lineTo(toX(26.2), toY(m.nicheDividerY));
    ctx.stroke();
    [3.2, 8.75, 16.6, 10.2, 15.8].forEach((tx, idx) => {
      const ty = idx < 3 ? m.topBayEndY : m.botBayStartY;
      ctx.beginPath();
      ctx.moveTo(toX(tx - 0.35), toY(ty));
      ctx.lineTo(toX(tx + 0.35), toY(ty));
      ctx.stroke();
    });
    if (m.extinguisherPillar) {
      ctx.fillStyle = '#F04E32';
      ctx.beginPath();
      ctx.arc(toX(m.extinguisherPillar.x), toY(m.extinguisherPillar.y + 0.38), Math.max(3, scale * 0.14), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPlayerBreadcrumbTrail(ctx, trail, toX, toY) {
  if (!trail || trail.length < 2) return;
  ctx.save();
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1];
    const b = trail[i];
    ctx.strokeStyle = b.gear === 'R' ? 'rgba(255, 138, 101, 0.72)' : 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 2.1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(toX(a.x), toY(a.y));
    ctx.lineTo(toX(b.x), toY(b.y));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawIdealParkingPath(
  ctx,
  idealTraj,
  toX,
  toY,
  scale,
  pass = 'all',
  routeMode = 'perfect',
  activeStepIdx = 0,
  now = 0,
) {
  const { segments, milestones } = idealTraj;
  if (!segments?.length) return;
  const isEasy = routeMode === 'easy';
  const isPersonal = routeMode === 'personal';
  ctx.save();
  if (pass === 'all' || pass === 'lines') {
    // 1. Soft swept tire-track corridor so learners see the width of the path!
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let s = 0; s < segments.length; s++) {
      const seg = segments[s];
      const isCurrent = seg.stepIdx === activeStepIdx;
      ctx.strokeStyle = isPersonal
        ? 'rgba(242, 184, 36, 0.11)'
        : isEasy
          ? isCurrent
            ? 'rgba(110, 242, 180, 0.17)'
            : 'rgba(110, 242, 180, 0.08)'
          : isCurrent
            ? 'rgba(79, 209, 255, 0.17)'
            : 'rgba(79, 209, 255, 0.08)';
      ctx.lineWidth = Math.max(10, scale * 1.45);
      ctx.beginPath();
      seg.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
      ctx.stroke();
    }

    // 2. Crisp directional centerline (dashed by gear, brighter on active step)
    for (let s = 0; s < segments.length; s++) {
      const seg = segments[s];
      const isRev = seg.gear === 'R';
      const isCurrent = seg.stepIdx === activeStepIdx;
      ctx.strokeStyle = isPersonal
        ? isRev
          ? 'rgba(255, 208, 86, 0.92)'
          : 'rgba(255, 242, 185, 0.85)'
        : isEasy
          ? isRev
            ? isCurrent
              ? '#7CFFB9'
              : 'rgba(130, 232, 190, 0.72)'
            : isCurrent
              ? '#B8F2FF'
              : 'rgba(178, 224, 245, 0.68)'
          : isRev
            ? isCurrent
              ? '#FFD154'
              : 'rgba(242, 184, 36, 0.76)'
            : isCurrent
              ? '#6BE0FF'
              : 'rgba(79, 209, 255, 0.74)';
      ctx.lineWidth = isCurrent
        ? Math.max(3.2, Math.min(4.8, scale * 0.14))
        : Math.max(2.2, Math.min(3.5, scale * 0.1));
      ctx.setLineDash(isRev ? [7, 5] : [11, 5]);
      ctx.beginPath();
      seg.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  if (pass === 'all' || pass === 'pins') {
    const showTags = scale >= 14;
    const pulse = 0.5 + 0.5 * Math.sin(now / 220);
    milestones.forEach((m) => {
      const px = toX(m.x);
      const py = toY(m.y);
      const isCurrent = m.stepIdx === activeStepIdx;
      const col = isPersonal
        ? '#FFD154'
        : isEasy
          ? m.gear === 'R'
            ? '#6BF0B4'
            : '#9EE8FF'
          : m.gear === 'R'
            ? '#F2B824'
            : '#4FD1FF';

      if (isCurrent) {
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.35 + 0.45 * pulse;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(px, py, 13 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = isCurrent ? col : '#0D1017';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, isCurrent ? 10 : 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isCurrent ? '#090C12' : col;
      ctx.font = '800 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(m.num), px, py + 0.5);

      if (showTags) {
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        const tw = ctx.measureText(m.tag).width + 10;
        const th = 16;
        let lx = px + 12;
        let ly = py - th / 2;
        if (m.labelPos === 'left') lx = px - 12 - tw;
        else if (m.labelPos === 'top') {
          lx = px - tw / 2;
          ly = py - 12 - th;
        } else if (m.labelPos === 'bottom') {
          lx = px - tw / 2;
          ly = py + 12;
        }
        ctx.fillStyle = isCurrent ? 'rgba(14, 24, 38, 0.96)' : 'rgba(10, 13, 19, 0.9)';
        ctx.strokeStyle = col;
        ctx.lineWidth = isCurrent ? 1.7 : 1;
        ctx.beginPath();
        ctx.roundRect(lx, ly, tw, th, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#F5F2EB';
        ctx.textAlign = 'left';
        ctx.fillText(m.tag, lx + 5, ly + th / 2 + 0.5);
      }
    });
  }
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function drawParkingObstacle(ctx, obs, toX, toY, scale) {
  ctx.save();
  ctx.translate(toX(obs.cx), toY(obs.cy));
  ctx.rotate(obs.angle);
  const w = obs.w * scale;
  const h = obs.h * scale;
  if (obs.kind === 'car') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 3, -h / 2 + 4, w, h, 8);
    ctx.fill();
    ctx.fillStyle = obs.color || '#4A5363';
    ctx.strokeStyle = '#090B10';
    ctx.lineWidth = 2.4; // Crisp anime ink outline
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#181E29';
    ctx.beginPath();
    ctx.roundRect(-w * 0.24, -h * 0.38, w * 0.48, h * 0.76, 5);
    ctx.fill();
    if (obs.id === 'ram1200') {
      ctx.save();
      ctx.rotate(-obs.angle);
      ctx.fillStyle = 'rgba(245, 242, 235, 0.88)';
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('RAM 1200', 0, 3);
      ctx.restore();
    }
  } else if (obs.kind === 'pillar') {
    ctx.fillStyle = '#F2B824';
    ctx.strokeStyle = '#090B10';
    ctx.lineWidth = 2.4;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = '#181B22';
    ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
  } else if (obs.kind === 'curb') {
    ctx.fillStyle = '#323946';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#586274';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
  } else {
    ctx.fillStyle = '#282E3A';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#687387';
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
  }
  ctx.restore();
}

function drawGuides(ctx, sim, vehicle, toX, toY, minDist, hasAckermannPerk, scale) {
  const dir = sim.gear === 'R' ? -1 : 1;
  const steerRad = (sim.steerDeg * Math.PI) / 180;
  const steps = 26;
  const stepDist = 0.12 * dir;
  const col = minDist < 0.3 ? 'rgba(255,90,69,0.85)' : minDist < 0.65 ? 'rgba(242,184,36,0.8)' : 'rgba(90,196,141,0.8)';
  const leftPts = [];
  const rightPts = [];
  let px = sim.rx;
  let py = sim.ry;
  let pt = sim.theta;
  const endOff = dir < 0 ? -vehicle.rearOverhang : vehicle.wheelbase + vehicle.frontOverhang;
  const hw = vehicle.width / 2;

  for (let i = 0; i <= steps; i++) {
    const cos = Math.cos(pt);
    const sin = Math.sin(pt);
    leftPts.push({ x: px + endOff * cos + hw * sin, y: py + endOff * sin - hw * cos });
    rightPts.push({ x: px + endOff * cos - hw * sin, y: py + endOff * sin + hw * cos });
    px += stepDist * cos;
    py += stepDist * sin;
    pt += (stepDist / vehicle.wheelbase) * Math.tan(steerRad);
  }

  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([6, 5]);
  [leftPts, rightPts].forEach((arr) => {
    ctx.beginPath();
    arr.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
    ctx.stroke();
  });

  // Bonus Academy Perk: Front outer bumper swing warning arc when reversing with steering!
  if (hasAckermannPerk && dir < 0 && Math.abs(sim.steerDeg) > 10) {
    const frontOff = vehicle.wheelbase + vehicle.frontOverhang;
    const swingSide = sim.steerDeg > 0 ? -hw : hw;
    const swingPts = [];
    let sx = sim.rx;
    let sy = sim.ry;
    let st = sim.theta;
    for (let i = 0; i <= 18; i++) {
      const cos = Math.cos(st);
      const sin = Math.sin(st);
      swingPts.push({ x: sx + frontOff * cos + swingSide * sin, y: sy + frontOff * sin - swingSide * cos });
      sx += stepDist * cos;
      sy += stepDist * sin;
      st += (stepDist / vehicle.wheelbase) * Math.tan(steerRad);
    }
    ctx.strokeStyle = 'rgba(240, 78, 50, 0.62)';
    ctx.lineWidth = Math.max(1.8, scale * 0.06);
    ctx.beginPath();
    swingPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
    ctx.stroke();
  }

  ctx.setLineDash([]);
  ctx.restore();
}

function drawGhostCar(ctx, frame, vehicle, routeMode, toX, toY, scale, opts = {}) {
  const { alphaMul = 1, hideBadge = false, isFollowTarget = false, now = 0 } = opts;
  const ack = computeAckermann(frame.steerDeg, vehicle);
  const isEasy = routeMode === 'easy';
  const isPersonal = routeMode === 'personal';
  const gx = toX(frame.rx);
  const gy = toY(frame.ry);

  ctx.save();
  if (alphaMul < 1) ctx.globalAlpha = Math.max(0.05, alphaMul * 2.2);
  ctx.translate(gx, gy);
  ctx.rotate(frame.theta);

  const rearX = -vehicle.rearOverhang * scale;
  const frontX = (vehicle.wheelbase + vehicle.frontOverhang) * scale;
  const totalL = vehicle.length * scale;
  const halfW = (vehicle.width / 2) * scale;
  const wheelW = 0.23 * scale;
  const wheelL = 0.64 * scale;
  const halfTrack = (vehicle.track / 2) * scale;
  const wbPx = vehicle.wheelbase * scale;

  // Pulsing holographic target ring in "¡Sígueme!" step-by-step mode!
  if (isFollowTarget) {
    const pulse = 0.5 + 0.5 * Math.sin(now / 210);
    ctx.save();
    ctx.strokeStyle = isEasy ? '#6BF0B4' : '#6BE0FF';
    ctx.globalAlpha = 0.35 + 0.45 * pulse;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(rearX - 6 - pulse * 4, -halfW - 6 - pulse * 4, totalL + 12 + pulse * 8, halfW * 2 + 12 + pulse * 8, 14);
    ctx.stroke();
    ctx.restore();
  }

  // Soft ghostly aura
  if (alphaMul >= 1) {
    ctx.shadowColor = isPersonal
      ? 'rgba(255, 209, 84, 0.6)'
      : isEasy
        ? 'rgba(76, 217, 139, 0.6)'
        : 'rgba(186, 216, 255, 0.62)';
    ctx.shadowBlur = 13;
  }

  const strokeMain = isPersonal
    ? 'rgba(255, 216, 102, 0.94)'
    : isEasy
      ? 'rgba(112, 242, 180, 0.94)'
      : 'rgba(218, 234, 255, 0.94)';

  // Translucent ghost wheels showing exact Ackermann steering angle!
  const drawGhostWheel = (wx, wy, deg) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.fillStyle = 'rgba(215, 226, 240, 0.48)';
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-wheelL / 2, -wheelW / 2, wheelL, wheelW, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawGhostWheel(0, -halfTrack, 0);
  drawGhostWheel(0, halfTrack, 0);
  drawGhostWheel(wbPx, -halfTrack, ack.leftDeg);
  drawGhostWheel(wbPx, halfTrack, ack.rightDeg);

  // Translucent silver-gray / mint / gold ghost body (Forza Spirit style!)
  ctx.fillStyle = isPersonal
    ? 'rgba(245, 206, 98, 0.28)'
    : isEasy
      ? 'rgba(165, 232, 206, 0.30)'
      : 'rgba(200, 214, 232, 0.32)';
  ctx.strokeStyle = strokeMain;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([7, 4]);
  ctx.beginPath();
  ctx.roundRect(rearX, -halfW, totalL, halfW * 2, 10);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;

  // Translucent cabin / windshield
  ctx.fillStyle = 'rgba(235, 244, 255, 0.22)';
  ctx.beginPath();
  ctx.roundRect(rearX + totalL * 0.24, -halfW * 0.72, totalL * 0.44, halfW * 1.44, 5);
  ctx.fill();

  // Direction chevron (front headlight glow or reverse amber glow)
  if (frame.gear === 'R') {
    ctx.fillStyle = 'rgba(255, 214, 92, 0.9)';
    ctx.fillRect(rearX - 2, -halfW * 0.75, 4, halfW * 0.42);
    ctx.fillRect(rearX - 2, halfW * 0.33, 4, halfW * 0.42);
  } else {
    ctx.fillStyle = 'rgba(195, 242, 255, 0.9)';
    ctx.fillRect(frontX - 2, -halfW * 0.78, 4, halfW * 0.45);
    ctx.fillRect(frontX - 2, halfW * 0.33, 4, halfW * 0.45);
  }

  // Rear axle pivot reference dot
  ctx.fillStyle = isPersonal ? '#FFD154' : isEasy ? '#6BF0B4' : '#D8E9FF';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2.5, scale * 0.08), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Floating Mini Steering-Wheel & Gear HUD Pill anchored above Ghost Car (unrotated for readability!)
  if (!hideBadge && scale >= 13) {
    const bodyCenter = rearAxleToBodyCenter(frame.rx, frame.ry, frame.theta, vehicle);
    const bx = toX(bodyCenter.cx);
    const by = toY(bodyCenter.cy) - halfW - 18;
    const degRound = Math.round(frame.steerDeg || 0);
    const labelTxt = isFollowTarget
      ? `META P${(frame.stepIdx ?? 0) + 1} · ${frame.gear === 'R' ? 'R' : '1ª'}`
      : frame.isPause
        ? `FRENA · ${degRound > 0 ? `+${degRound}°` : `${degRound}°`}`
        : `${frame.gear === 'R' ? 'R' : '1ª'} · ${degRound === 0 ? '0°' : degRound > 0 ? `+${degRound}°` : `${degRound}°`}`;

    ctx.save();
    ctx.font = '800 9px "JetBrains Mono", monospace';
    const textW = ctx.measureText(labelTxt).width;
    const pillW = textW + 28;
    const pillH = 19;
    const px = bx - pillW / 2;
    const py = Math.max(6, by - pillH / 2);

    ctx.fillStyle = 'rgba(10, 15, 24, 0.9)';
    ctx.strokeStyle = frame.isPause ? '#FFD154' : strokeMain;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 999);
    ctx.fill();
    ctx.stroke();

    // Miniature rotating steering wheel icon inside the badge!
    const wx = px + 11;
    const wy = py + pillH / 2;
    const wheelRot = ((frame.steerDeg || 0) * (vehicle.steerRatio || 13.5) * Math.PI) / 180;
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(wheelRot);
    ctx.strokeStyle = frame.gear === 'R' ? '#FFD154' : '#7EE3FF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.moveTo(-5.2, 0);
    ctx.lineTo(5.2, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 5.2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = frame.isPause ? '#FFE082' : '#F3F7FF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelTxt, px + 21, wy + 0.5);
    ctx.restore();
  }
}

function drawAnimeCar(ctx, sim, vehicle, braking, toX, toY, scale) {
  const ack = computeAckermann(sim.steerDeg, vehicle);
  ctx.save();
  ctx.translate(toX(sim.rx), toY(sim.ry));
  ctx.rotate(sim.theta);

  const rearX = -vehicle.rearOverhang * scale;
  const frontX = (vehicle.wheelbase + vehicle.frontOverhang) * scale;
  const totalL = vehicle.length * scale;
  const halfW = (vehicle.width / 2) * scale;
  const wheelW = 0.23 * scale;
  const wheelL = 0.64 * scale;
  const halfTrack = (vehicle.track / 2) * scale;
  const wbPx = vehicle.wheelbase * scale;

  // Initial D warm headlight cones on night asphalt!
  const beamGrad = ctx.createLinearGradient(frontX, 0, frontX + scale * 3.1, 0);
  beamGrad.addColorStop(0, 'rgba(255, 244, 190, 0.26)');
  beamGrad.addColorStop(1, 'rgba(255, 244, 190, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(frontX, -halfW * 0.85);
  ctx.lineTo(frontX + scale * 3.1, -halfW * 1.65);
  ctx.lineTo(frontX + scale * 3.1, halfW * 1.65);
  ctx.lineTo(frontX, halfW * 0.85);
  ctx.closePath();
  ctx.fill();

  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.roundRect(rearX + 3, -halfW + 4, totalL, halfW * 2, vehicle.id === 'volvo-245' ? 4 : 10);
  ctx.fill();

  const drawWheel = (wx, wy, deg) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.fillStyle = '#0D0F14';
    ctx.strokeStyle = '#636E85';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-wheelL / 2, -wheelW / 2, wheelL, wheelW, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawWheel(0, -halfTrack, 0);
  drawWheel(0, halfTrack, 0);
  drawWheel(wbPx, -halfTrack, ack.leftDeg);
  drawWheel(wbPx, halfTrack, ack.rightDeg);

  // Mirrors
  const mirrorX = wbPx * 0.72;
  const mirrorOut = ((vehicle.mirrorWidth - vehicle.width) / 2) * scale;
  ctx.fillStyle = vehicle.bodyColor;
  ctx.strokeStyle = '#090B10';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(mirrorX - 3, -halfW - mirrorOut, 7, mirrorOut + 2, 2);
  ctx.roundRect(mirrorX - 3, halfW - 2, 7, mirrorOut + 2, 2);
  ctx.fill();
  ctx.stroke();

  // Cel-shaded anime body with bold ink border
  const cornerRadius = vehicle.id === 'volvo-245' ? 4 : 10;
  const grad = ctx.createLinearGradient(rearX, -halfW, frontX, halfW);
  grad.addColorStop(0, vehicle.bodyDark);
  grad.addColorStop(0.48, vehicle.bodyColor);
  grad.addColorStop(0.8, vehicle.bodyHighlight);
  grad.addColorStop(1, vehicle.bodyColor);
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#090B10';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(rearX, -halfW, totalL, halfW * 2, cornerRadius);
  ctx.fill();
  ctx.stroke();

  // Anime white cel-highlight line along top edge
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(rearX + 8, -halfW + 2.5);
  ctx.lineTo(frontX - 8, -halfW + 2.5);
  ctx.stroke();

  // Cabin glass
  const cabinRear =
    vehicle.bodyStyle === 'wagon'
      ? rearX + totalL * 0.06
      : vehicle.bodyStyle === 'sedan'
        ? rearX + totalL * 0.21
        : rearX + totalL * 0.12;
  const cabinFront = frontX - totalL * 0.28;
  const cabinW = halfW * 0.76;
  ctx.fillStyle = '#151C28';
  ctx.strokeStyle = '#090B10';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cabinRear, -cabinW, cabinFront - cabinRear, cabinW * 2, 4);
  ctx.fill();
  ctx.stroke();

  // Windshield cel reflection slash
  ctx.fillStyle = 'rgba(135, 210, 255, 0.38)';
  ctx.beginPath();
  ctx.roundRect(cabinFront - totalL * 0.12, -cabinW + 2, totalL * 0.1, (cabinW - 2) * 2, 3);
  ctx.fill();

  // Headlights, brake lights & reverse lights
  ctx.fillStyle = '#FFF6C4';
  ctx.fillRect(frontX - 4, -halfW + 4, 3.8, Math.max(5, halfW * 0.34));
  ctx.fillRect(frontX - 4, halfW - Math.max(9, halfW * 0.34 + 4), 3.8, Math.max(5, halfW * 0.34));

  ctx.fillStyle = braking ? '#FF2B1C' : '#A61F17';
  ctx.fillRect(rearX + 1, -halfW + 4, 3.8, Math.max(6, halfW * 0.36));
  ctx.fillRect(rearX + 1, halfW - Math.max(10, halfW * 0.36 + 4), 3.8, Math.max(6, halfW * 0.36));
  if (sim.gear === 'R') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(rearX + 1, -halfW + halfW * 0.44, 3.8, Math.max(4, halfW * 0.2));
    ctx.fillRect(rearX + 1, halfW - halfW * 0.64, 3.8, Math.max(4, halfW * 0.2));
  }

  // Rear axle yellow pivot dot
  ctx.fillStyle = '#F2B824';
  ctx.strokeStyle = '#090B10';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(3.2, scale * 0.11), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
