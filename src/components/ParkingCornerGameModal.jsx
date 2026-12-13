import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Car,
  Compass,
  Eye,
  EyeOff,
  Flag,
  Gamepad2,
  RotateCcw,
  Route,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PARKING_CHALLENGES,
  PARKING_VEHICLES,
  bodyCenterToRearAxle,
  computeAckermann,
  computeIdealTrajectory,
  evaluateParking,
  getCarCorners,
  getRectCorners,
  minDistancePolys,
  polysIntersect,
  rearAxleToBodyCenter,
} from '../data/parkingChallenges';
import { CORNERING_TRACKS, evaluateTrackPosition } from '../data/corneringTracks';
import { engineAudio } from '../utils/engineAudio';

/**
 * Modo Juego Pantalla Completa (Móvil + Escritorio) — PAR MOTOR · Mazda 3 Escuela de Manejo
 * - Estacionamiento real a escala 1:1 (5 desafíos con Mazda 3 Sedán 4.660 × 1.795 mm)
 * - Escuela de Curvas (3 circuitos con física real de círculo de fricción y subviraje FWD)
 * - Controles multi-touch tipo juego móvil (volante rotativo táctil o flechas + pedales verticales Freno/Gas + palanca 1ª/R)
 */
export default function ParkingCornerGameModal({ isOpen, initialMode = 'parking', onClose, onMissionComplete }) {
  const [mode, setMode] = useState(initialMode); // 'parking' | 'curves'
  const [parkingIdx, setParkingIdx] = useState(0);
  const [curveIdx, setCurveIdx] = useState(0);
  const [vehicleId, setVehicleId] = useState('mazda3-sedan');
  const [steerUiMode, setSteerUiMode] = useState('wheel'); // 'wheel' | 'arrows'
  const [camFollow, setCamFollow] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 760 : false));
  const [showGuides, setShowGuides] = useState(true);
  const [showIdealLine, setShowIdealLine] = useState(true);
  const [coachExpanded, setCoachExpanded] = useState(true);
  const [audioOn, setAudioOn] = useState(false);

  const [parkingStars, setParkingStars] = useState({});
  const [curveStars, setCurveStars] = useState({});

  const [gearUI, setGearUI] = useState('R');
  const [steerDegUI, setSteerDegUI] = useState(0);
  const [pedalVisual, setPedalVisual] = useState({ gas: false, brake: false });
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
    won: null,
  });

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const wheelRef = useRef(null);
  const levelStripRef = useRef(null);
  const wheelDragRef = useRef({ active: false, pointerId: null, lastAngle: 0 });
  const skidMarksRef = useRef([]);

  const vehicle = useMemo(
    () => PARKING_VEHICLES.find((v) => v.id === vehicleId) || PARKING_VEHICLES[0],
    [vehicleId],
  );
  const challenge = PARKING_CHALLENGES[parkingIdx];
  const track = CORNERING_TRACKS[curveIdx];

  const obstaclePolys = useMemo(
    () =>
      challenge.obstacles.map((o) => ({
        ...o,
        poly: getRectCorners(o.cx, o.cy, o.w, o.h, o.angle),
      })),
    [challenge],
  );

  const idealTraj = useMemo(() => computeIdealTrajectory(challenge), [challenge]);

  // Sync initialMode when opening modal
  useEffect(() => {
    if (isOpen && initialMode) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  // Lock page scroll while fullscreen game is open
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
      engineAudio.silence();
    };
  }, [isOpen]);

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
    // Camera smooth state
    camX: 11,
    camY: 7,
    // Curve telemetry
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

  const resetRun = useCallback(() => {
    skidMarksRef.current = [];
    if (mode === 'parking') {
      const startAxle = bodyCenterToRearAxle(challenge.start.cx, challenge.start.cy, challenge.start.theta, vehicle);
      const initialGear = challenge.id === 'paralelo' || challenge.id === 'bateria-reversa' ? 'R' : '1';
      simRef.current = {
        rx: startAxle.rx,
        ry: startAxle.ry,
        theta: challenge.start.theta,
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
        camX: challenge.start.cx,
        camY: challenge.start.cy,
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
        coach: challenge.hint,
        won: null,
      });
    } else {
      const startAxle = bodyCenterToRearAxle(track.start.cx, track.start.cy, track.start.theta, vehicle);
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
        won: null,
      });
    }
  }, [mode, challenge, track, vehicle]);

  useEffect(() => {
    if (isOpen) resetRun();
  }, [isOpen, resetRun]);

  useEffect(() => {
    if (levelStripRef.current) levelStripRef.current.scrollLeft = 0;
  }, [mode]);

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
      engineAudio.playClick();
    }
  }, []);

  const setSteerImmediate = useCallback(
    (deg) => {
      const clamped = Math.max(-vehicle.maxSteerDeg, Math.min(vehicle.maxSteerDeg, deg));
      simRef.current.steerDeg = clamped;
      setSteerDegUI(clamped);
    },
    [vehicle.maxSteerDeg],
  );

  const toggleAudio = async () => {
    const next = !audioOn;
    const ok = await engineAudio.setEnabled(next);
    setAudioOn(ok);
  };

  // Keyboard support always ready inside fullscreen game modal
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.target?.tagName === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'w', 'a', 's', 'd'].includes(k)) {
        e.preventDefault();
      }
      if (k === 'escape') {
        onClose();
        return;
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
  }, [isOpen, onClose, resetRun, setGear, setSteerImmediate]);

  // Multi-touch rotary steering wheel handlers (pointerId-isolated!)
  const handleWheelPointerDown = (e) => {
    e.preventDefault();
    const el = wheelRef.current;
    if (!el) return;
    el.setPointerCapture?.(e.pointerId);
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    wheelDragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastAngle: Math.atan2(e.clientY - cy, e.clientX - cx),
    };
  };

  const handleWheelPointerMove = (e) => {
    const drag = wheelDragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    e.preventDefault();
    const el = wheelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const ang = Math.atan2(e.clientY - cy, e.clientX - cx);
    let delta = ang - drag.lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    drag.lastAngle = ang;

    // Convert steering wheel rotation delta (deg) to front-wheel Ackermann angle (responsive 1:9 touch ratio)
    const wheelDegDelta = (delta * 180) / Math.PI;
    const frontDelta = wheelDegDelta / 8.5;
    setSteerImmediate(simRef.current.steerDeg + frontDelta);
  };

  const handleWheelPointerUp = (e) => {
    if (wheelDragRef.current.pointerId === e.pointerId) {
      wheelDragRef.current.active = false;
      wheelDragRef.current.pointerId = null;
    }
  };

  // Multi-touch pedal pointer handlers
  const pedalHoldProps = (field, visualKey) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      inputRef.current[field] = true;
      if (visualKey) setPedalVisual((p) => ({ ...p, [visualKey]: true }));
    },
    onPointerUp: (e) => {
      e.preventDefault();
      inputRef.current[field] = false;
      if (visualKey) setPedalVisual((p) => ({ ...p, [visualKey]: false }));
    },
    onPointerCancel: () => {
      inputRef.current[field] = false;
      if (visualKey) setPedalVisual((p) => ({ ...p, [visualKey]: false }));
    },
  });

  // Main physics + responsive full-bleed Canvas render loop
  useEffect(() => {
    if (!isOpen) return undefined;
    let rafId = 0;
    let last = performance.now();
    let hudTimer = 0;

    const tick = (now) => {
      const dt = Math.max(0, Math.min(0.045, (now - last) / 1000));
      last = now;

      const s = simRef.current;
      const inp = inputRef.current;
      const isParking = mode === 'parking';

      // 1. Steering dynamics
      const steerRate = isParking ? 74 : 58;
      const steerDir =
        (inp.rightKey || inp.steerRightBtn ? 1 : 0) - (inp.leftKey || inp.steerLeftBtn ? 1 : 0);

      if (steerDir !== 0 && !s.won) {
        const maxSteerNow = isParking
          ? vehicle.maxSteerDeg
          : Math.max(14, vehicle.maxSteerDeg - Math.abs(s.v) * 0.85);
        s.steerDeg = Math.max(-maxSteerNow, Math.min(maxSteerNow, s.steerDeg + steerDir * steerRate * dt));
      } else if (!wheelDragRef.current.active && !s.won) {
        // Auto-centering caster torque: strong at road speed (Curves), gentle/hold at crawl speed (Parking)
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

      // 2. Longitudinal acceleration / braking
      const maxFwd = isParking ? 3.8 : 19.5; // ~13.7 km/h parking | ~70 km/h curves
      const maxRev = isParking ? 2.5 : 4.2;
      const accel = isParking ? 2.7 : 4.1;
      const brakeDecel = isParking ? 6.6 : 9.2;
      const rollingDrag = isParking ? 1.75 : s.offRoad ? 3.4 : 1.15;

      let braking = inp.brakeKey || inp.brakeBtn;
      let throttleNorm = 0;
      let ax = 0;

      if (!s.won) {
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
        } else if (throttleNorm === 0) {
          const dec = rollingDrag * dt;
          if (Math.abs(s.v) <= dec) s.v = 0;
          else s.v -= Math.sign(s.v) * dec;
        }
      } else {
        s.v *= 0.88;
        if (Math.abs(s.v) < 0.05) s.v = 0;
      }

      if (Math.abs(s.v) > 0.25 && !s.startedDriving) s.startedDriving = true;
      if (s.startedDriving && !s.won) s.elapsed += dt;
      if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt * 1.6);
      if (s.hitCooldown > 0) s.hitCooldown = Math.max(0, s.hitCooldown - dt);

      let minDist = 4.0;
      let evalRes = null;
      let trackEval = null;
      let coachMsg = '';
      let tireScrub = 0;

      // 3. Mode-specific physics & evaluation
      if (isParking) {
        if (Math.abs(s.v) > 0.002 && !s.won) {
          const subSteps = 3;
          const subDt = dt / subSteps;
          const steerRad = (s.steerDeg * Math.PI) / 180;
          for (let stepIdx = 0; stepIdx < subSteps; stepIdx++) {
            const nextRx = s.rx + s.v * Math.cos(s.theta) * subDt;
            const nextRy = s.ry + s.v * Math.sin(s.theta) * subDt;
            const nextTheta = s.theta + (s.v / vehicle.wheelbase) * Math.tan(steerRad) * subDt;
            const nextCorners = getCarCorners(nextRx, nextRy, nextTheta, vehicle, false);

            let collidedObs = null;
            let hitCorner = null;
            for (let c = 0; c < nextCorners.length; c++) {
              const pt = nextCorners[c];
              if (pt.x < 0.05 || pt.x > challenge.worldW - 0.05 || pt.y < 0.05 || pt.y > challenge.worldH - 0.05) {
                collidedObs = { label: 'Límite de zona' };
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
                engineAudio.playParkBeep(true);
              }
              break;
            } else {
              s.rx = nextRx;
              s.ry = nextRy;
              s.theta = nextTheta;
            }
          }
        }

        const carPoly = getCarCorners(s.rx, s.ry, s.theta, vehicle, false);
        for (let i = 0; i < obstaclePolys.length; i++) {
          const d = minDistancePolys(carPoly, obstaclePolys[i].poly);
          if (d < minDist) minDist = d;
        }
        if (!s.won && Math.abs(s.v) > 0.05 && minDist < 0.85) {
          const intervalMs = minDist < 0.28 ? 185 : minDist < 0.55 ? 340 : 600;
          if (now - s.lastBeepAt > intervalMs) {
            s.lastBeepAt = now;
            engineAudio.playParkBeep(minDist < 0.28);
          }
        }

        evalRes = evaluateParking(s.rx, s.ry, s.theta, vehicle, challenge);
        if (evalRes.readyToWin && Math.abs(s.v) < 0.14 && !s.won) {
          s.settleTime += dt;
          if (s.settleTime >= 0.32) {
            const stars = s.bumps === 0 && evalRes.angleErrDeg <= 4.8 && evalRes.lateralErrCm <= 20 ? 3 : s.bumps <= 1 ? 2 : 1;
            s.won = {
              type: 'parking',
              stars,
              bumps: s.bumps,
              shifts: s.shifts,
              latCm: evalRes.lateralErrCm,
              angDeg: Number(evalRes.angleErrDeg.toFixed(1)),
              elapsed: Number(s.elapsed.toFixed(1)),
            };
            setParkingStars((prev) => ({
              ...prev,
              [challenge.id]: Math.max(prev[challenge.id] || 0, stars),
            }));
            onMissionComplete?.('sim-parking-mazda3');
            engineAudio.playClick();
          }
        } else if (!evalRes.readyToWin) {
          s.settleTime = 0;
        }

        if (s.hitFlash > 0.2 && s.lastHit) {
          coachMsg = `⚠ Roce (${s.lastHit.corner}) con ${s.lastHit.obstacle} · cambia marcha y corrige`;
        } else if (evalRes.readyToWin) {
          coachMsg = '★ ¡Excelente! Suelta gas / frena a 0 km/h para completar';
        } else if (evalRes.wrongDirection) {
          coachMsg = '⚠ Estás en sentido invertido: el frente debe coincidir con la flecha';
        } else if (evalRes.allInside) {
          coachMsg = `¡Dentro del cajón! Endereza el ángulo (actual ${evalRes.angleErrDeg.toFixed(1)}° → ≤ ${challenge.target.angleTolDeg}°)`;
        } else {
          coachMsg = challenge.hint;
        }
      } else {
        // ==================== CURVES MODE (FRICTION CIRCLE + REAL FWD UNDERSTEER) ====================
        const { cx: prevCx, cy: prevCy } = rearAxleToBodyCenter(s.rx, s.ry, s.theta, vehicle);
        const preEval = evaluateTrackPosition(prevCx, prevCy, track);
        const mu = preEval.offRoad ? 0.45 : 0.92; // dry asphalt vs grass
        const maxLatAccel = mu * 9.81;

        const steerRad = (s.steerDeg * Math.PI) / 180;
        const desiredYawRate = (s.v / vehicle.wheelbase) * Math.tan(steerRad);
        const desiredAy = Math.abs(s.v * desiredYawRate);
        // Combined friction circle demand (longitudinal braking/throttle + lateral)
        const combinedA = Math.hypot(ax * 0.7, desiredAy);
        const gripRatio = combinedA / Math.max(1, maxLatAccel);

        let actualYawRate = desiredYawRate;
        if (gripRatio > 1.0 && Math.abs(s.v) > 3.5) {
          // Authentic FWD understeer: front tires saturate -> yaw rate capped!
          const availLat = Math.sqrt(Math.max(0.25, maxLatAccel * maxLatAccel - Math.min(maxLatAccel * 0.85, Math.abs(ax) * 0.65) ** 2));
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
          // Keep inside outer world bounds
          if (nextRx > 1.5 && nextRx < track.worldW - 1.5 && nextRy > 1.5 && nextRy < track.worldH - 1.5) {
            s.rx = nextRx;
            s.ry = nextRy;
            s.theta = nextTheta;
          } else {
            s.v *= 0.4;
          }

          // Leave faint skid marks when understeering!
          if (s.understeer && Math.abs(s.v) > 4) {
            const cos = Math.cos(s.theta);
            const sin = Math.sin(s.theta);
            const fx = s.rx + vehicle.wheelbase * cos;
            const fy = s.ry + vehicle.wheelbase * sin;
            const ht = vehicle.track / 2;
            skidMarksRef.current.push(
              { x: fx - (-ht) * sin, y: fy + (-ht) * cos },
              { x: fx - ht * sin, y: fy + ht * cos },
            );
            if (skidMarksRef.current.length > 260) skidMarksRef.current.splice(0, 2);
          }
        }

        const { cx, cy } = rearAxleToBodyCenter(s.rx, s.ry, s.theta, vehicle);
        trackEval = evaluateTrackPosition(cx, cy, track);
        s.offRoad = trackEval.offRoad;
        if (s.startedDriving && !s.won) {
          if (trackEval.offRoad) s.offRoadSec += dt;
          s.idealErrSum += trackEval.idealErrM;
          s.idealSamples += 1;
          if (trackEval.progress > s.maxProgress) s.maxProgress = trackEval.progress;
        }

        // Check apexes touched!
        for (let i = 0; i < track.apexes.length; i++) {
          const ap = track.apexes[i];
          if (!s.apexHits[ap.id] && Math.hypot(cx - ap.x, cy - ap.y) <= ap.radius + 0.65) {
            s.apexHits[ap.id] = true;
            engineAudio.playClick();
          }
        }

        // Check finish gate reached (after driving at least 75% of track)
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
          setCurveStars((prev) => ({
            ...prev,
            [track.id]: Math.max(prev[track.id] || 0, stars),
          }));
          onMissionComplete?.('sim-parking-mazda3');
          engineAudio.playClick();
        }

        // Dynamic live cornering coach
        if (s.understeer) {
          coachMsg = '⚠ ¡SUBVIRAJE! Suelta gas o frena suave: el volante excede el agarre frontal';
        } else if (s.offRoad) {
          coachMsg = '⚠ Fuera de asfalto (pasto): baja velocidad y vuelve a la calzada';
        } else if (trackEval.progress >= track.brakeZone.uStart && trackEval.progress <= track.brakeZone.uEnd) {
          coachMsg = 'Zona de frenada: frena recto ANTES de girar para cargar peso adelante';
        } else if (Object.keys(s.apexHits).length < track.apexes.length) {
          coachMsg = 'Apunta suave al círculo del VÉRTICE interior sin volantazos bruscos';
        } else {
          coachMsg = '★ ¡Vértice logrado! Endereza el volante y acelera progresivo hasta la meta';
        }
      }

      // Smooth camera tracking with subtle lookahead
      const { cx: carCx, cy: carCy } = rearAxleToBodyCenter(s.rx, s.ry, s.theta, vehicle);
      const lookAhead = isParking ? 0.7 * Math.sign(s.v || (s.gear === 'R' ? -1 : 1)) : Math.min(5.5, Math.abs(s.v) * 0.35);
      const targetCamX = carCx + Math.cos(s.theta) * lookAhead;
      const targetCamY = carCy + Math.sin(s.theta) * lookAhead;
      const camLerp = 1 - Math.exp(-7 * dt);
      s.camX += (targetCamX - s.camX) * camLerp;
      s.camY += (targetCamY - s.camY) * camLerp;

      // Engine audio
      const rpm = isParking
        ? 780 + Math.abs(s.v) * 440 + throttleNorm * 420
        : 1200 + (Math.abs(s.v) / 19.5) * 4400 + throttleNorm * 650;
      engineAudio.updateEngine({ rpm, throttle: throttleNorm * 0.55, electric: false, tireScrub });

      // 4. Render Full-Bleed HiDPI Canvas
      renderGameCanvas({
        canvas: canvasRef.current,
        stageEl: stageRef.current,
        mode,
        challenge,
        track,
        vehicle,
        sim: s,
        braking,
        obstaclePolys,
        idealTraj,
        evalRes,
        minDist,
        camFollow,
        showGuides,
        showIdealLine,
        skidMarks: skidMarksRef.current,
        now,
      });

      // 5. Throttled HUD sync
      hudTimer += dt;
      if (hudTimer >= 0.07) {
        hudTimer = 0;
        setSteerDegUI(Number(s.steerDeg.toFixed(1)));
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
          won: s.won,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, mode, challenge, track, vehicle, obstaclePolys, idealTraj, camFollow, showGuides, showIdealLine, onMissionComplete]);

  if (!isOpen) return null;

  const steeringWheelDeg = Math.round(steerDegUI * vehicle.steerRatio);
  const proximityColor = hud.minDistCm < 28 ? '#FF5A45' : hud.minDistCm < 65 ? '#F2B824' : '#5AC48D';
  const gripColor = hud.understeer || hud.offRoad ? '#FF5A45' : hud.gripPct < 45 ? '#F2B824' : '#5AC48D';

  return (
    <div className="game-modal-root" role="dialog" aria-modal="true" aria-label="PAR MOTOR Juego de Estacionamiento y Curvas Mazda 3">
      {/* SLIM TOP GAME BAR */}
      <header className="game-topbar">
        <div className="game-topbar-left">
          <button type="button" className="game-back-btn" onClick={onClose}>
            <ArrowLeft size={15} /> Revista
          </button>

          <div className="game-mode-switch" role="tablist" aria-label="Modo de juego">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'parking'}
              className={mode === 'parking' ? 'active' : ''}
              onClick={() => setMode('parking')}
            >
              <Car size={13} /> Estacionar ({PARKING_CHALLENGES.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'curves'}
              className={mode === 'curves' ? 'active' : ''}
              onClick={() => setMode('curves')}
            >
              <Flag size={13} /> Curvas (3)
            </button>
          </div>
        </div>

        {/* LEVEL SELECTOR STRIP */}
        <div ref={levelStripRef} className="game-level-strip" role="tablist" aria-label="Selector de desafío">
          {mode === 'parking'
            ? PARKING_CHALLENGES.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === parkingIdx}
                  className={`game-lvl-pill ${idx === parkingIdx ? 'active' : ''} ${parkingStars[ch.id] ? 'done' : ''}`}
                  onClick={() => setParkingIdx(idx)}
                >
                  <span>{ch.number}</span> {ch.shortTitle}
                  {parkingStars[ch.id] ? <em>{'★'.repeat(parkingStars[ch.id])}</em> : null}
                </button>
              ))
            : CORNERING_TRACKS.map((tr, idx) => (
                <button
                  key={tr.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === curveIdx}
                  className={`game-lvl-pill ${idx === curveIdx ? 'active' : ''} ${curveStars[tr.id] ? 'done' : ''}`}
                  onClick={() => setCurveIdx(idx)}
                >
                  <span>{tr.number}</span> {tr.shortTitle}
                  {curveStars[tr.id] ? <em>{'★'.repeat(curveStars[tr.id])}</em> : null}
                </button>
              ))}
        </div>

        <div className="game-topbar-right">
          <select
            className="game-car-select"
            aria-label="Seleccionar vehículo a escala real"
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
          >
            {PARKING_VEHICLES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.shortName} ({v.length.toFixed(2)}m)
              </option>
            ))}
          </select>

          {mode === 'parking' && (
            <>
              <button
                type="button"
                className={`game-icon-btn keep-label ${showIdealLine ? 'active' : ''}`}
                onClick={() => setShowIdealLine((v) => !v)}
                aria-pressed={showIdealLine}
                aria-label={showIdealLine ? 'Ocultar Línea Ideal' : 'Mostrar Línea Ideal'}
                title="Mostrar u ocultar la Línea Ideal paso a paso"
              >
                <Route size={14} /> <span>Ideal</span>
              </button>
              <button
                type="button"
                className={`game-icon-btn ${camFollow ? 'active' : ''}`}
                onClick={() => setCamFollow((c) => !c)}
                aria-label={camFollow ? 'Cambiar a vista mapa completo' : 'Cambiar a vista zoom móvil'}
                title="Cambiar entre Vista Zoom Móvil y Mapa Completo"
              >
                <Camera size={14} /> <span>{camFollow ? 'Zoom' : 'Mapa'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            className={`game-icon-btn ${showGuides ? 'active' : ''}`}
            onClick={() => setShowGuides((g) => !g)}
            aria-label={showGuides ? 'Ocultar guías de cámara' : 'Mostrar guías de cámara'}
            title="Mostrar/ocultar guías de trazada"
          >
            {showGuides ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>

          <button
            type="button"
            className={`game-icon-btn ${audioOn ? 'active' : ''}`}
            onClick={toggleAudio}
            aria-label={audioOn ? 'Silenciar sonido' : 'Activar sonido motor y sensores'}
            title="Sonido de motor y sensores"
          >
            {audioOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          <button type="button" className="game-icon-btn" onClick={resetRun} title="Reiniciar (X)" aria-label="Reiniciar desafío">
            <RotateCcw size={14} />
          </button>
        </div>
      </header>

      {/* FULLSCREEN GAMEPLAY VIEWPORT */}
      <div ref={stageRef} className="game-viewport">
        <canvas ref={canvasRef} className="game-canvas" />

        {/* FLOATING TOP COACHING & TELEMETRY HUD */}
        <div className="game-hud-top">
          <button
            type="button"
            className={`game-hud-pill coach-pill ${coachExpanded ? '' : 'compact'}`}
            onClick={() => setCoachExpanded((v) => !v)}
            title="Toca para contraer o expandir la guía"
          >
            <strong>
              {mode === 'parking' ? `${challenge.number} · ${challenge.shortTitle}` : `${track.number} · ${track.shortTitle}`}{' '}
              <em>{coachExpanded ? '▾' : '▸ guía'}</em>
            </strong>
            {coachExpanded && <span>{hud.coach}</span>}
          </button>

          <div className="game-hud-telemetry">
            <div className="game-stat-chip">
              <small>VEL</small>
              <strong>{hud.speedKmh} <small>km/h</small></strong>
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
                  <small>CAJÓN</small>
                  <strong>{hud.insideCount}/4 · {hud.angleErrDeg}°</strong>
                </div>
              </>
            ) : (
              <>
                <div className="game-stat-chip" style={{ borderColor: gripColor }}>
                  <small>{hud.understeer ? 'AGARRE ⚠' : 'AGARRE'}</small>
                  <strong style={{ color: gripColor }}>{hud.gripPct}%</strong>
                </div>
                <div className="game-stat-chip">
                  <small>VÉRTICES</small>
                  <strong>{hud.apexDone}/{hud.apexTotal}</strong>
                </div>
              </>
            )}
          </div>
        </div>

        {/* VICTORY OVERLAY */}
        {hud.won && (
          <div className="game-victory-backdrop" role="status" aria-live="polite">
            <div className="parking-victory-card">
              <div className="parking-victory-stars" aria-label={`${hud.won.stars} de 3 estrellas`}>
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    size={28}
                    fill={n <= hud.won.stars ? '#F2B824' : 'transparent'}
                    color={n <= hud.won.stars ? '#F2B824' : '#5E6575'}
                  />
                ))}
              </div>
              <h4>{hud.won.type === 'parking' ? '¡APARCAMIENTO LOGRADO!' : '¡CURVA COMPLETADA!'}</h4>
              <p>
                {vehicle.name} ({vehicle.length.toFixed(2)} m × {vehicle.width.toFixed(3)} m)
              </p>
              {hud.won.type === 'parking' ? (
                <div className="parking-victory-stats">
                  <span>Desv. lateral: <strong>{hud.won.latCm} cm</strong></span>
                  <span>Error ángulo: <strong>{hud.won.angDeg}°</strong></span>
                  <span>Cambios 1ª/R: <strong>{hud.won.shifts}</strong></span>
                  <span>Roces: <strong>{hud.won.bumps}</strong></span>
                </div>
              ) : (
                <div className="parking-victory-stats">
                  <span>Vértices: <strong>{hud.won.apexDone}/{hud.won.apexTotal}</strong></span>
                  <span>Fuera de pista: <strong>{hud.won.offRoadSec} s</strong></span>
                  <span>Desv. trazo ideal: <strong>{hud.won.avgErrM} m</strong></span>
                  <span>Velocidad salida: <strong>{hud.won.exitKmh} km/h</strong></span>
                </div>
              )}
              <div className="parking-victory-btns">
                <button type="button" className="parking-mini-btn" onClick={resetRun}>
                  <RotateCcw size={13} /> Repetir
                </button>
                {mode === 'parking' ? (
                  parkingIdx < PARKING_CHALLENGES.length - 1 ? (
                    <button type="button" className="parking-next-btn" onClick={() => setParkingIdx((i) => i + 1)}>
                      Siguiente ({PARKING_CHALLENGES[parkingIdx + 1].shortTitle}) →
                    </button>
                  ) : (
                    <button type="button" className="parking-next-btn" onClick={() => setMode('curves')}>
                      Probar Escuela de Curvas →
                    </button>
                  )
                ) : curveIdx < CORNERING_TRACKS.length - 1 ? (
                  <button type="button" className="parking-next-btn" onClick={() => setCurveIdx((i) => i + 1)}>
                    Siguiente ({CORNERING_TRACKS[curveIdx + 1].shortTitle}) →
                  </button>
                ) : (
                  <button type="button" className="parking-next-btn" onClick={() => setCurveIdx(0)}>
                    Volver a Curva 01 ↺
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MOBILE / TOUCH GAME CONTROLS OVERLAY (LEFT THUMB STEERING + RIGHT THUMB PEDALS & SHIFTER) */}
        <div className="game-controls-overlay">
          {/* LEFT THUMB ZONE: ROTARY STEERING WHEEL OR LEFT/RIGHT ARROWS */}
          <div className="game-left-pad">
            <div className="game-pad-mini-row">
              <button
                type="button"
                className="game-pad-chip"
                onClick={() => setSteerUiMode((m) => (m === 'wheel' ? 'arrows' : 'wheel'))}
              >
                <Gamepad2 size={12} /> {steerUiMode === 'wheel' ? 'Usar Flechas' : 'Usar Volante'}
              </button>
              <button type="button" className="game-pad-chip center" onClick={() => setSteerImmediate(0)}>
                <Compass size={12} /> 0°
              </button>
            </div>

            {steerUiMode === 'wheel' ? (
              <div className="game-wheel-dock">
                <div
                  ref={wheelRef}
                  className="game-rotary-wheel"
                  onPointerDown={handleWheelPointerDown}
                  onPointerMove={handleWheelPointerMove}
                  onPointerUp={handleWheelPointerUp}
                  onPointerCancel={handleWheelPointerUp}
                  role="slider"
                  aria-label="Volante giratorio táctil"
                  aria-valuemin={-Math.round(vehicle.maxSteerDeg * vehicle.steerRatio)}
                  aria-valuemax={Math.round(vehicle.maxSteerDeg * vehicle.steerRatio)}
                  aria-valuenow={steeringWheelDeg}
                  tabIndex={0}
                >
                  <svg
                    viewBox="0 0 120 120"
                    className="game-wheel-svg"
                    style={{ transform: `rotate(${steeringWheelDeg}deg)` }}
                  >
                    <circle cx="60" cy="60" r="50" fill="rgba(16,18,24,0.72)" stroke="#DCE1EA" strokeWidth="10" />
                    {/* Top center red motorsport stripe */}
                    <path d="M 52 10 A 50 50 0 0 1 68 10" fill="none" stroke="#E03A24" strokeWidth="11" strokeLinecap="round" />
                    {/* Mazda 3 three-spoke wheel */}
                    <line x1="15" y1="60" x2="105" y2="60" stroke="#9FA6B2" strokeWidth="8.5" strokeLinecap="round" />
                    <line x1="60" y1="60" x2="60" y2="107" stroke="#9FA6B2" strokeWidth="9" strokeLinecap="round" />
                    <circle cx="60" cy="60" r="17" fill="#1E232D" stroke="#DCE1EA" strokeWidth="2.5" />
                    <text x="60" y="63" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#F2B824">
                      M3
                    </text>
                  </svg>
                </div>
                <span className="game-wheel-readout">
                  {steeringWheelDeg > 0 ? `+${steeringWheelDeg}°` : `${steeringWheelDeg}°`} ({steerDegUI > 0 ? `+${steerDegUI}°` : `${steerDegUI}°`})
                </span>
              </div>
            ) : (
              <div className="game-arrow-dock">
                <button type="button" className="game-steer-arrow" {...pedalHoldProps('steerLeftBtn')} aria-label="Girar a la izquierda">
                  ◀
                  <small>IZQ</small>
                </button>
                <button type="button" className="game-steer-arrow" {...pedalHoldProps('steerRightBtn')} aria-label="Girar a la derecha">
                  ▶
                  <small>DER</small>
                </button>
              </div>
            )}
          </div>

          {/* CENTER DESKTOP KEYBOARD HINT (hidden on small mobile) */}
          <div className="game-desktop-kbd-hint">
            <span><strong>WASD / Flechas</strong> Conducir</span>
            <span><strong>Espacio</strong> Freno</span>
            <span><strong>1 / R</strong> Marcha</span>
            <span><strong>C</strong> Recto</span>
            <span><strong>X</strong> Reiniciar</span>
          </div>

          {/* RIGHT THUMB ZONE: REAL VERTICAL SHIFTER (1ª / R) + BRAKE & GAS PEDALS */}
          <div className="game-right-pad">
            <div className="game-shifter" role="group" aria-label="Palanca de cambios">
              <button
                type="button"
                className={`game-shift-btn fwd ${gearUI === '1' ? 'active' : ''}`}
                onClick={() => setGear('1')}
              >
                {mode === 'parking' ? '1ª' : 'D'}
              </button>
              <button
                type="button"
                className={`game-shift-btn rev ${gearUI === 'R' ? 'active' : ''}`}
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

/* ==================== FULLSCREEN CANVAS RENDERER (PARKING + CURVES) ==================== */

function renderGameCanvas({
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
  evalRes,
  minDist,
  camFollow,
  showGuides,
  showIdealLine,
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

  // Reserve subtle bottom space so car stays cleanly above mobile touch pedals
  const hudBottomPad = cssW < 720 ? 118 : 96;
  const hudTopPad = 56;
  const usableH = Math.max(180, cssH - hudBottomPad - hudTopPad);

  if (mode === 'parking') {
    ctx.fillStyle = '#181C23';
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

    // Asphalt lot
    ctx.fillStyle = '#252B36';
    ctx.fillRect(toX(0), toY(0), challenge.worldW * scale, challenge.worldH * scale);

    // Subtle 1m grid
    ctx.strokeStyle = 'rgba(255,253,249,0.045)';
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

    // Target bay
    const { target } = challenge;
    ctx.save();
    ctx.translate(toX(target.cx), toY(target.cy));
    ctx.rotate(target.angle);
    const pulse = 0.55 + 0.35 * Math.sin(now / 360);
    const bayCol = evalRes?.readyToWin
      ? '#4CD98B'
      : evalRes?.wrongDirection
        ? '#FF5A45'
        : evalRes?.allInside
          ? '#F2B824'
          : '#4BA3DF';
    ctx.fillStyle = evalRes?.readyToWin ? 'rgba(76,217,139,0.22)' : 'rgba(75,163,223,0.14)';
    const tw = target.length * scale;
    const th = target.width * scale;
    ctx.fillRect(-tw / 2, -th / 2, tw, th);
    ctx.strokeStyle = bayCol;
    ctx.lineWidth = evalRes?.readyToWin ? 3 : 2.2;
    ctx.setLineDash(evalRes?.readyToWin ? [] : [9, 6]);
    ctx.strokeRect(-tw / 2, -th / 2, tw, th);
    ctx.setLineDash([]);

    ctx.fillStyle = bayCol;
    ctx.globalAlpha = evalRes?.readyToWin ? 0.95 : pulse;
    ctx.beginPath();
    ctx.moveTo(tw * 0.27, 0);
    ctx.lineTo(tw * 0.12, -10);
    ctx.lineTo(tw * 0.12, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    for (let i = 0; i < obstaclePolys.length; i++) {
      drawParkingObstacle(ctx, obstaclePolys[i], toX, toY, scale);
    }

    if (showIdealLine && idealTraj) {
      drawIdealParkingPath(ctx, idealTraj, toX, toY, scale, 'lines');
    }

    if (showGuides) {
      drawGuides(ctx, sim, vehicle, toX, toY, minDist);
    }

    drawMazdaCar(ctx, sim, vehicle, braking, toX, toY, scale);

    if (showIdealLine && idealTraj) {
      drawIdealParkingPath(ctx, idealTraj, toX, toY, scale, 'pins');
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
    // ==================== CURVES MODE RENDERING ====================
    ctx.fillStyle = '#1E2A22'; // dark editorial turf background
    ctx.fillRect(0, 0, cssW, cssH);

    // Dynamic follow zoom
    const scale = Math.max(16, Math.min(26, Math.min(cssW, usableH) / 18));
    const offsetX = cssW / 2 - sim.camX * scale;
    const offsetY = hudTopPad + usableH / 2 - sim.camY * scale;
    const toX = (mx) => offsetX + mx * scale;
    const toY = (my) => offsetY + my * scale;

    // Subtle grass contour grid
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.035)';
    ctx.lineWidth = 1;
    const startGx = Math.floor((sim.camX - cssW / scale) / 4) * 4;
    const endGx = startGx + (cssW / scale) * 2 + 8;
    for (let gx = startGx; gx <= endGx; gx += 4) {
      ctx.beginPath();
      ctx.moveTo(toX(gx), 0);
      ctx.lineTo(toX(gx), cssH);
      ctx.stroke();
    }

    // Track asphalt ribbon polygon (leftEdge forward + rightEdge reversed)
    ctx.save();
    ctx.beginPath();
    track.leftEdge.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(toX(p.x), toY(p.y));
      else ctx.lineTo(toX(p.x), toY(p.y));
    });
    for (let i = track.rightEdge.length - 1; i >= 0; i--) {
      ctx.lineTo(toX(track.rightEdge[i].x), toY(track.rightEdge[i].y));
    }
    ctx.closePath();
    ctx.fillStyle = '#2A303B';
    ctx.fill();

    // Red/white motorsport curbs along edges
    [track.leftEdge, track.rightEdge].forEach((edge) => {
      ctx.strokeStyle = '#EAE4D8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      edge.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
      ctx.stroke();

      ctx.strokeStyle = '#D9381E';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 12]);
      ctx.beginPath();
      edge.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Center dashed line
    ctx.strokeStyle = 'rgba(255,253,249,0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 14]);
    ctx.beginPath();
    track.spine.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
    ctx.stroke();
    ctx.setLineDash([]);

    // Braking zone highlight strip
    const bStart = Math.floor(track.brakeZone.uStart * (track.spine.length - 1));
    const bEnd = Math.floor(track.brakeZone.uEnd * (track.spine.length - 1));
    ctx.strokeStyle = 'rgba(217, 56, 30, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = bStart; i <= bEnd; i++) {
      const p = track.idealLine[i];
      if (i === bStart) ctx.moveTo(toX(p.x), toY(p.y));
      else ctx.lineTo(toX(p.x), toY(p.y));
    }
    ctx.stroke();

    // Ideal racing line guide
    if (showGuides) {
      ctx.strokeStyle = 'rgba(90, 196, 141, 0.72)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      track.idealLine.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Apex target rings
    track.apexes.forEach((ap) => {
      const hit = Boolean(sim.apexHits[ap.id]);
      ctx.fillStyle = hit ? 'rgba(76, 217, 139, 0.28)' : 'rgba(75, 163, 223, 0.25)';
      ctx.strokeStyle = hit ? '#4CD98B' : '#4BA3DF';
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

    // Checkered Finish Gate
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

    // Understeer skid marks
    if (skidMarks.length > 0) {
      ctx.fillStyle = 'rgba(15, 16, 20, 0.52)';
      for (let i = 0; i < skidMarks.length; i++) {
        ctx.fillRect(toX(skidMarks[i].x) - 2, toY(skidMarks[i].y) - 2, 4, 4);
      }
    }

    drawMazdaCar(ctx, sim, vehicle, braking, toX, toY, scale);

    // Compact Mini-map in top-left below coaching bar (extra vertical clearance on narrow phones)
    drawMiniMap(ctx, track, sim, vehicle, 14, cssW < 680 ? 138 : 74);

    ctx.restore();
  }

  ctx.restore();
}

function drawMiniMap(ctx, track, sim, vehicle, mx, my) {
  const mw = 112;
  const mh = 86;
  const s = Math.min((mw - 14) / track.worldW, (mh - 14) / track.worldH);
  const ox = mx + (mw - track.worldW * s) / 2;
  const oy = my + (mh - track.worldH * s) / 2;

  ctx.save();
  ctx.fillStyle = 'rgba(14, 17, 23, 0.82)';
  ctx.strokeStyle = 'rgba(255, 253, 249, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 5);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#6C7587';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  track.spine.forEach((p, i) => (i === 0 ? ctx.moveTo(ox + p.x * s, oy + p.y * s) : ctx.lineTo(ox + p.x * s, oy + p.y * s)));
  ctx.stroke();

  track.apexes.forEach((ap) => {
    ctx.fillStyle = sim.apexHits[ap.id] ? '#4CD98B' : '#4BA3DF';
    ctx.beginPath();
    ctx.arc(ox + ap.x * s, oy + ap.y * s, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  const { cx, cy } = rearAxleToBodyCenter(sim.rx, sim.ry, sim.theta, vehicle);
  ctx.fillStyle = '#E03A24';
  ctx.strokeStyle = '#FFFDF9';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(ox + cx * s, oy + cy * s, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawParkingMarkings(ctx, challenge, toX, toY, scale) {
  const m = challenge.markings;
  ctx.save();
  if (m.type === 'parallel') {
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.25)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 14]);
    ctx.beginPath();
    ctx.moveTo(toX(0.4), toY(m.centerLineY));
    ctx.lineTo(toX(challenge.worldW - 0.4), toY(m.centerLineY));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#E0A33A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(m.curbY));
    ctx.lineTo(toX(challenge.worldW), toY(m.curbY));
    ctx.stroke();
  } else if (m.type === 'bay-bottom' || m.type === 'bay-top') {
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.38)';
    ctx.lineWidth = 2;
    m.baysX.forEach((bx) => {
      ctx.beginPath();
      ctx.moveTo(toX(bx), toY(m.bayTopY));
      ctx.lineTo(toX(bx), toY(m.bayBottomY));
      ctx.stroke();
    });
  } else if (m.type === 'diagonal-45') {
    ctx.strokeStyle = 'rgba(224, 163, 58, 0.55)';
    ctx.lineWidth = 2.2;
    const ang = -Math.PI / 4;
    m.centersX.forEach((cx) => {
      [-1.9, 1.9].forEach((off) => {
        const bx = cx + off;
        ctx.beginPath();
        ctx.moveTo(toX(bx - Math.cos(ang) * 2.55), toY(m.centerY - Math.sin(ang) * 2.55));
        ctx.lineTo(toX(bx + Math.cos(ang) * 2.55), toY(m.centerY + Math.sin(ang) * 2.55));
        ctx.stroke();
      });
    });
  } else if (m.type === 'garage-L') {
    ctx.strokeStyle = 'rgba(224, 163, 58, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(toX(m.garageLeftX), toY(m.garageDoorY));
    ctx.lineTo(toX(m.garageRightX), toY(m.garageDoorY));
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (m.type === 'underground-real') {
    // Yellow T bay dividers & alcove divider like the real video
    ctx.strokeStyle = 'rgba(224, 178, 56, 0.65)';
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
    // Red extinguisher marker on real pillar
    if (m.extinguisherPillar) {
      ctx.fillStyle = '#E03A24';
      ctx.beginPath();
      ctx.arc(toX(m.extinguisherPillar.x), toY(m.extinguisherPillar.y + 0.38), Math.max(3, scale * 0.14), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  void scale;
}

function drawIdealParkingPath(ctx, idealTraj, toX, toY, scale, pass = 'all') {
  const { segments, milestones } = idealTraj;
  if (!segments?.length) return;
  ctx.save();
  if (pass === 'all' || pass === 'lines') {
    for (let s = 0; s < segments.length; s++) {
      const seg = segments[s];
      const isRev = seg.gear === 'R';
      ctx.strokeStyle = isRev ? 'rgba(242, 184, 36, 0.88)' : 'rgba(79, 209, 255, 0.86)';
      ctx.lineWidth = Math.max(2.4, Math.min(3.8, scale * 0.11));
      ctx.setLineDash(isRev ? [7, 5] : [11, 5]);
      ctx.beginPath();
      seg.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.x), toY(p.y)) : ctx.lineTo(toX(p.x), toY(p.y))));
      ctx.stroke();

      if (seg.pts.length >= 4) {
        const mid = Math.floor(seg.pts.length / 2);
        const a = seg.pts[mid - 1];
        const b = seg.pts[mid];
        const ang = Math.atan2(toY(b.y) - toY(a.y), toX(b.x) - toX(a.x));
        const mx = toX(b.x);
        const my = toY(b.y);
        ctx.setLineDash([]);
        ctx.fillStyle = isRev ? '#F2B824' : '#4FD1FF';
        ctx.beginPath();
        ctx.moveTo(mx + Math.cos(ang) * 6, my + Math.sin(ang) * 6);
        ctx.lineTo(mx + Math.cos(ang + 2.45) * 6, my + Math.sin(ang + 2.45) * 6);
        ctx.lineTo(mx + Math.cos(ang - 2.45) * 6, my + Math.sin(ang - 2.45) * 6);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.setLineDash([]);
  }

  if (pass === 'all' || pass === 'pins') {
    const showTags = scale >= 24;
    milestones.forEach((m) => {
      const px = toX(m.x);
      const py = toY(m.y);
      const col = m.gear === 'R' ? '#F2B824' : '#4FD1FF';
      ctx.fillStyle = '#101319';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(m.num), px, py + 0.5);

      if (showTags) {
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        const tw = ctx.measureText(m.tag).width + 10;
        const th = 16;
        let lx = px + 12;
        let ly = py - th / 2;
        if (m.labelPos === 'left') {
          lx = px - 12 - tw;
        } else if (m.labelPos === 'top') {
          lx = px - tw / 2;
          ly = py - 12 - th;
        } else if (m.labelPos === 'bottom') {
          lx = px - tw / 2;
          ly = py + 12;
        }
        ctx.fillStyle = 'rgba(12, 15, 21, 0.9)';
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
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
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 3, -h / 2 + 4, w, h, 8);
    ctx.fill();
    ctx.fillStyle = obs.color || '#4A5363';
    ctx.strokeStyle = '#12151C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#202632';
    ctx.beginPath();
    ctx.roundRect(-w * 0.24, -h * 0.38, w * 0.48, h * 0.76, 5);
    ctx.fill();
    if (obs.id === 'ram1200') {
      ctx.save();
      ctx.rotate(-obs.angle);
      ctx.fillStyle = 'rgba(245, 242, 235, 0.85)';
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('RAM 1200', 0, 3);
      ctx.restore();
    }
  } else if (obs.kind === 'pillar') {
    ctx.fillStyle = '#E0A33A';
    ctx.strokeStyle = '#141518';
    ctx.lineWidth = 2;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = '#1C1F26';
    ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
  } else if (obs.kind === 'curb') {
    ctx.fillStyle = '#383F4B';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#5B6372';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
  } else {
    ctx.fillStyle = '#2F3541';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#6C7587';
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
  }
  ctx.restore();
}

function drawGuides(ctx, sim, vehicle, toX, toY, minDist) {
  const dir = sim.gear === 'R' ? -1 : 1;
  const steerRad = (sim.steerDeg * Math.PI) / 180;
  const steps = 26;
  const stepDist = 0.12 * dir;
  const col = minDist < 0.3 ? 'rgba(255,90,69,0.82)' : minDist < 0.65 ? 'rgba(242,184,36,0.78)' : 'rgba(90,196,141,0.78)';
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
  ctx.setLineDash([]);
  ctx.restore();
}

function drawMazdaCar(ctx, sim, vehicle, braking, toX, toY, scale) {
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

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.roundRect(rearX + 3, -halfW + 4, totalL, halfW * 2, 10);
  ctx.fill();

  const drawWheel = (wx, wy, deg) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.fillStyle = '#111318';
    ctx.strokeStyle = '#525B6E';
    ctx.lineWidth = 1.4;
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

  // Side mirrors (real 2.028 m span)
  const mirrorX = wbPx * 0.72;
  const mirrorOut = ((vehicle.mirrorWidth - vehicle.width) / 2) * scale;
  ctx.fillStyle = vehicle.bodyColor;
  ctx.strokeStyle = '#12151C';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(mirrorX - 3, -halfW - mirrorOut, 7, mirrorOut + 2, 2);
  ctx.roundRect(mirrorX - 3, halfW - 2, 7, mirrorOut + 2, 2);
  ctx.fill();
  ctx.stroke();

  // Body gradient
  const grad = ctx.createLinearGradient(rearX, -halfW, frontX, halfW);
  grad.addColorStop(0, vehicle.bodyDark);
  grad.addColorStop(0.5, vehicle.bodyColor);
  grad.addColorStop(0.82, vehicle.bodyHighlight);
  grad.addColorStop(1, vehicle.bodyColor);
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#FFFDF9';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(rearX, -halfW, totalL, halfW * 2, 10);
  ctx.fill();
  ctx.stroke();

  // Cabin glass & roof
  const cabinRear = vehicle.bodyStyle === 'sedan' ? rearX + totalL * 0.21 : rearX + totalL * 0.12;
  const cabinFront = frontX - totalL * 0.28;
  const cabinW = halfW * 0.75;
  ctx.fillStyle = '#1D2532';
  ctx.beginPath();
  ctx.roundRect(cabinRear, -cabinW, cabinFront - cabinRear, cabinW * 2, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(130, 198, 240, 0.34)';
  ctx.beginPath();
  ctx.roundRect(cabinFront - totalL * 0.12, -cabinW + 2, totalL * 0.1, (cabinW - 2) * 2, 3);
  ctx.fill();

  // Headlights, brake lights & white reverse lights
  ctx.fillStyle = '#FFF4C7';
  ctx.fillRect(frontX - 4, -halfW + 4, 3.5, Math.max(5, halfW * 0.34));
  ctx.fillRect(frontX - 4, halfW - Math.max(9, halfW * 0.34 + 4), 3.5, Math.max(5, halfW * 0.34));

  ctx.fillStyle = braking ? '#FF2B1C' : '#9E1D15';
  ctx.fillRect(rearX + 1, -halfW + 4, 3.5, Math.max(6, halfW * 0.36));
  ctx.fillRect(rearX + 1, halfW - Math.max(10, halfW * 0.36 + 4), 3.5, Math.max(6, halfW * 0.36));
  if (sim.gear === 'R') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(rearX + 1, -halfW + halfW * 0.44, 3.5, Math.max(4, halfW * 0.2));
    ctx.fillRect(rearX + 1, halfW - halfW * 0.64, 3.5, Math.max(4, halfW * 0.2));
  }

  // Rear axle yellow pivot dot
  ctx.fillStyle = '#F2B824';
  ctx.strokeStyle = '#141518';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(3, scale * 0.11), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
