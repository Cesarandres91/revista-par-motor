import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Car,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Gamepad2,
  Ghost,
  HelpCircle,
  Keyboard,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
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
  sampleGhostFrame,
} from '../../data/parkingChallenges';
import { engineAudio } from '../../utils/engineAudio';

const CANVAS_W = 880;
const CANVAS_H = 560;

export default function ParkingSim({ engMode, isVisible, onMissionComplete, onOpenGame }) {
  const canvasRef = useRef(null);
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [vehicleId, setVehicleId] = useState('mazda3-sedan');
  const [showGuides, setShowGuides] = useState(true);
  const [ghostRouteMode, setGhostRouteMode] = useState('easy'); // 'easy' | 'perfect' | 'off'
  const [ghostPlaying, setGhostPlaying] = useState(true);
  const [ghostCoachTip, setGhostCoachTip] = useState('');
  const ghostClockRef = useRef({ time: 0, holdEnd: 0, playing: true });
  const showIdealLine = ghostRouteMode !== 'off';
  const [showHint, setShowHint] = useState(true);
  const [kbdActive, setKbdActive] = useState(false);
  const [completedMap, setCompletedMap] = useState({}); // { [challengeId]: { stars, bumps, shifts, latCm, angDeg } }

  // UI synced controls/telemetry (throttled ~15 Hz from rAF loop)
  const [gearUI, setGearUI] = useState('1'); // '1' | 'N' | 'R'
  const [steerDegUI, setSteerDegUI] = useState(0);
  const [hud, setHud] = useState({
    speedKmh: 0,
    minDistCm: 150,
    mirrorDistCm: 140,
    bumps: 0,
    shifts: 0,
    insideCount: 0,
    angleErrDeg: 0,
    allInside: false,
    angleOk: false,
    wrongDirection: false,
    lastHit: null,
    won: null,
  });

  const challenge = PARKING_CHALLENGES[challengeIdx];
  const vehicle = useMemo(
    () => PARKING_VEHICLES.find((v) => v.id === vehicleId) || PARKING_VEHICLES[0],
    [vehicleId],
  );

  // Precompute obstacle polygons in meters for current challenge
  const obstaclePolys = useMemo(
    () =>
      challenge.obstacles.map((o) => ({
        ...o,
        poly: getRectCorners(o.cx, o.cy, o.w, o.h, o.angle),
      })),
    [challenge],
  );

  const idealTraj = useMemo(
    () =>
      computeIdealTrajectory(
        challenge,
        PARKING_VEHICLES[0],
        ghostRouteMode === 'easy' ? 'easy' : 'perfect',
      ),
    [challenge, ghostRouteMode],
  );

  useEffect(() => {
    ghostClockRef.current.playing = ghostPlaying;
  }, [ghostPlaying]);

  useEffect(() => {
    ghostClockRef.current.time = 0;
    ghostClockRef.current.holdEnd = 0;
    setGhostCoachTip(idealTraj.frames?.[0]?.coachTip || challenge.hint || '');
  }, [challenge.id, ghostRouteMode, idealTraj]);

  // Mutable simulation physics state (never triggers re-render on every frame)
  const simRef = useRef({
    rx: 0,
    ry: 0,
    theta: 0,
    v: 0, // m/s signed (+ forward, - reverse)
    steerDeg: 0, // front wheel equivalent angle (-maxSteer..+maxSteer)
    gear: '1', // '1' | 'N' | 'R'
    bumps: 0,
    shifts: 0,
    lastHit: null,
    hitFlash: 0,
    hitCooldown: 0,
    settleTime: 0,
    won: null,
    lastBeepAt: 0,
  });

  // Live input state (keyboard + touch/mouse buttons)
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

  const resetChallenge = useCallback(
    (nextChallenge = challenge, nextVehicle = vehicle) => {
      const startAxle = bodyCenterToRearAxle(
        nextChallenge.start.cx,
        nextChallenge.start.cy,
        nextChallenge.start.theta,
        nextVehicle,
      );
      const reverseStartIds = new Set([
        'paralelo',
        'bateria-reversa',
        'paralelo-apretado',
        'paralelo-izquierdo',
        'bateria-columnas',
        'espina-45-reversa',
      ]);
      const initialGear = reverseStartIds.has(nextChallenge.id) ? 'R' : '1';
      simRef.current = {
        rx: startAxle.rx,
        ry: startAxle.ry,
        theta: nextChallenge.start.theta,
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
      };
      setGearUI(initialGear);
      setSteerDegUI(0);
      setHud({
        speedKmh: 0,
        minDistCm: 150,
        mirrorDistCm: 140,
        bumps: 0,
        shifts: 0,
        insideCount: 0,
        angleErrDeg: 0,
        allInside: false,
        angleOk: false,
        wrongDirection: false,
        lastHit: null,
        won: null,
      });
    },
    [challenge, vehicle],
  );

  // Reset whenever challenge or vehicle changes
  useEffect(() => {
    resetChallenge(challenge, vehicle);
  }, [challenge, vehicle, resetChallenge]);

  const setGear = useCallback((nextGear) => {
    const s = simRef.current;
    if (s.gear !== nextGear) {
      if ((s.gear === '1' && nextGear === 'R') || (s.gear === 'R' && nextGear === '1')) {
        s.shifts += 1;
      }
      // Smoothly bring car to halt if shifting opposite while moving
      if ((nextGear === 'R' && s.v > 0.2) || (nextGear === '1' && s.v < -0.2)) {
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

  // Keyboard bindings (active when user clicked/focused simulator so we never hijack page scrolling)
  useEffect(() => {
    if (!kbdActive) return undefined;

    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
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
      if (k === 'n') setGear('N');
      if (k === 'c') setSteerImmediate(0);
      if (k === 'x') resetChallenge();
      if (k === 'escape') setKbdActive(false);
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
  }, [kbdActive, resetChallenge, setGear, setSteerImmediate]);

  // Main physics + HiDPI Canvas render loop
  useEffect(() => {
    if (!isVisible) return undefined;
    let rafId = 0;
    let last = performance.now();
    let hudTimer = 0;

    const step = (now) => {
      const dt = Math.max(0, Math.min(0.045, (now - last) / 1000));
      last = now;

      const s = simRef.current;
      const inp = inputRef.current;

      // 1. Steering angle update (realistic parking-speed steering that holds angle when stopped!)
      const steerRate = 68; // deg/s of front wheel angle (~0.52s center to lock)
      const steerDir =
        (inp.rightKey || inp.steerRightBtn ? 1 : 0) - (inp.leftKey || inp.steerLeftBtn ? 1 : 0);
      if (steerDir !== 0 && !s.won) {
        s.steerDeg = Math.max(
          -vehicle.maxSteerDeg,
          Math.min(vehicle.maxSteerDeg, s.steerDeg + steerDir * steerRate * dt),
        );
      } else if (Math.abs(s.v) > 1.4 && !s.won) {
        // Gentle self-centering caster torque only when rolling faster (>5 km/h)
        const recenter = 14 * dt;
        if (Math.abs(s.steerDeg) <= recenter) s.steerDeg = 0;
        else s.steerDeg -= Math.sign(s.steerDeg) * recenter;
      }

      // 2. Longitudinal acceleration / braking / intuitive WASD + manual 1ª/N/R gearbox
      const maxFwd = 3.6; // ~13 km/h realistic parking lot speed
      const maxRev = 2.4; // ~8.6 km/h realistic reverse speed
      const accel = 2.6; // m/s²
      const brakeDecel = 6.2; // m/s²
      const rollingDrag = 1.65; // m/s² smooth creep-to-stop

      let braking = inp.brakeKey || inp.brakeBtn;
      let throttleNorm = 0;

      if (!s.won) {
        if (inp.fwdKey) {
          if (s.v < -0.08) {
            braking = true;
          } else {
            if (s.gear !== '1') {
              if (s.gear === 'R') s.shifts += 1;
              s.gear = '1';
              setGearUI('1');
            }
            s.v = Math.min(maxFwd, s.v + accel * dt);
            throttleNorm = 0.55;
          }
        } else if (inp.revKey) {
          if (s.v > 0.08) {
            braking = true;
          } else {
            if (s.gear !== 'R') {
              if (s.gear === '1') s.shifts += 1;
              s.gear = 'R';
              setGearUI('R');
            }
            s.v = Math.max(-maxRev, s.v - accel * 0.88 * dt);
            throttleNorm = 0.5;
          }
        } else if (inp.gasBtn && s.gear !== 'N') {
          if (s.gear === '1') {
            s.v = Math.min(maxFwd, s.v + accel * dt);
            throttleNorm = 0.55;
          } else if (s.gear === 'R') {
            s.v = Math.max(-maxRev, s.v - accel * 0.88 * dt);
            throttleNorm = 0.5;
          }
        }

        if (braking) {
          const dec = brakeDecel * dt;
          if (Math.abs(s.v) <= dec) s.v = 0;
          else s.v -= Math.sign(s.v) * dec;
        } else if (throttleNorm === 0) {
          const dec = rollingDrag * dt;
          if (Math.abs(s.v) <= dec) s.v = 0;
          else s.v -= Math.sign(s.v) * dec;
        }
      } else {
        s.v = 0;
      }

      // 3. Exact Rear-Axle Ackermann Bicycle Kinematics + Sub-stepped OBB Collision
      if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt * 1.6);
      if (s.hitCooldown > 0) s.hitCooldown = Math.max(0, s.hitCooldown - dt);

      if (Math.abs(s.v) > 0.002 && !s.won) {
        const subSteps = 3;
        const subDt = dt / subSteps;
        const steerRad = (s.steerDeg * Math.PI) / 180;

        for (let stepIdx = 0; stepIdx < subSteps; stepIdx++) {
          const nextRx = s.rx + s.v * Math.cos(s.theta) * subDt;
          const nextRy = s.ry + s.v * Math.sin(s.theta) * subDt;
          const nextTheta = s.theta + (s.v / vehicle.wheelbase) * Math.tan(steerRad) * subDt;
          const nextCorners = getCarCorners(nextRx, nextRy, nextTheta, vehicle, false);

          // Check world bounds + all obstacles
          let collidedObs = null;
          let hitCorner = null;
          for (let c = 0; c < nextCorners.length; c++) {
            const pt = nextCorners[c];
            if (pt.x < 0.05 || pt.x > challenge.worldW - 0.05 || pt.y < 0.05 || pt.y > challenge.worldH - 0.05) {
              collidedObs = { label: 'Límite del área de maniobra' };
              hitCorner = pt;
              break;
            }
          }
          if (!collidedObs) {
            for (let i = 0; i < obstaclePolys.length; i++) {
              if (polysIntersect(nextCorners, obstaclePolys[i].poly)) {
                collidedObs = obstaclePolys[i];
                // Find closest corner to that obstacle for visual flash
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
              s.hitCooldown = 0.75;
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

      // 4. Proximity sensor distance & evaluation
      const carPoly = getCarCorners(s.rx, s.ry, s.theta, vehicle, false);
      const mirrorPoly = getCarCorners(s.rx, s.ry, s.theta, vehicle, true);
      let minDist = 5.0;
      let mirrorDist = 5.0;
      let closestObs = null;
      for (let i = 0; i < obstaclePolys.length; i++) {
        const d = minDistancePolys(carPoly, obstaclePolys[i].poly);
        if (d < minDist) {
          minDist = d;
          closestObs = obstaclePolys[i];
        }
        const dm = minDistancePolys(mirrorPoly, obstaclePolys[i].poly);
        if (dm < mirrorDist) mirrorDist = dm;
      }

      // Optional parking sensor acoustic beep (only if Web Audio enabled)
      if (!s.won && Math.abs(s.v) > 0.05 && minDist < 0.85) {
        const intervalMs = minDist < 0.28 ? 190 : minDist < 0.55 ? 360 : 620;
        if (now - s.lastBeepAt > intervalMs) {
          s.lastBeepAt = now;
          engineAudio.playParkBeep(minDist < 0.28);
        }
      }

      // Gentle idle / parking-speed engine synth if audio ON
      const rpm = 780 + Math.abs(s.v) * 420 + throttleNorm * 450;
      engineAudio.updateEngine({ rpm, throttle: throttleNorm * 0.4, electric: false, tireScrub: 0 });

      const evalRes = evaluateParking(s.rx, s.ry, s.theta, vehicle, challenge);
      if (evalRes.readyToWin && Math.abs(s.v) < 0.12 && !s.won) {
        s.settleTime += dt;
        if (s.settleTime >= 0.35) {
          const stars = s.bumps === 0 && evalRes.angleErrDeg <= 4.5 && evalRes.lateralErrCm <= 18 ? 3 : s.bumps <= 1 ? 2 : 1;
          s.won = {
            stars,
            bumps: s.bumps,
            shifts: s.shifts,
            latCm: evalRes.lateralErrCm,
            longCm: evalRes.longErrCm,
            angDeg: Number(evalRes.angleErrDeg.toFixed(1)),
            reverseBonus: evalRes.parkedReverseBonus,
          };
          setCompletedMap((prev) => {
            const prevBest = prev[challenge.id]?.stars || 0;
            const next = {
              ...prev,
              [challenge.id]: stars >= prevBest ? s.won : prev[challenge.id],
            };
            return next;
          });
          onMissionComplete?.('sim-parking-mazda3');
          engineAudio.playClick();
        }
      } else if (!evalRes.readyToWin) {
        s.settleTime = 0;
      }

      // 5. Advance Ghost Car clock & Render Canvas 2D HiDPI
      let ghostFrame = null;
      if (showIdealLine && idealTraj?.frames?.length) {
        const gc = ghostClockRef.current;
        const totalDur = idealTraj.totalDuration || 0.01;
        if (gc.playing) {
          if (gc.time < totalDur) {
            gc.time = Math.min(totalDur, gc.time + dt);
          } else {
            gc.holdEnd += dt;
            if (gc.holdEnd >= 1.2) {
              gc.time = 0;
              gc.holdEnd = 0;
            }
          }
        }
        ghostFrame = sampleGhostFrame(idealTraj, gc.time);
      }

      drawScene({
        canvas: canvasRef.current,
        challenge,
        vehicle,
        sim: s,
        braking,
        obstaclePolys,
        idealTraj,
        ghostFrame,
        ghostRouteMode,
        evalRes,
        minDist,
        closestObs,
        showGuides,
        showIdealLine,
        engMode,
        now,
      });

      // 6. Throttled React HUD update (~14 Hz)
      hudTimer += dt;
      if (hudTimer >= 0.07) {
        hudTimer = 0;
        setSteerDegUI(Number(s.steerDeg.toFixed(1)));
        if (ghostFrame?.coachTip) {
          setGhostCoachTip(ghostFrame.coachTip);
        }
        setHud({
          speedKmh: Number((Math.abs(s.v) * 3.6).toFixed(1)),
          minDistCm: Math.round(minDist * 100),
          mirrorDistCm: Math.round(mirrorDist * 100),
          bumps: s.bumps,
          shifts: s.shifts,
          insideCount: evalRes.insideCount,
          angleErrDeg: Number(evalRes.angleErrDeg.toFixed(1)),
          allInside: evalRes.allInside,
          angleOk: evalRes.angleOk,
          wrongDirection: evalRes.wrongDirection,
          lastHit: s.lastHit,
          won: s.won,
        });
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [
    challenge,
    vehicle,
    obstaclePolys,
    idealTraj,
    ghostRouteMode,
    showGuides,
    showIdealLine,
    engMode,
    isVisible,
    onMissionComplete,
  ]);

  const ack = computeAckermann(steerDegUI, vehicle);
  const steeringWheelDeg = Math.round(steerDegUI * vehicle.steerRatio);
  const completedCount = Object.keys(completedMap).length;
  const totalStars = Object.values(completedMap).reduce((sum, r) => sum + (r?.stars || 0), 0);

  const proximityColor = hud.minDistCm < 28 ? '#FF5A45' : hud.minDistCm < 65 ? '#E5A93B' : '#5AC48D';

  const holdProps = (field) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      inputRef.current[field] = true;
    },
    onPointerUp: () => {
      inputRef.current[field] = false;
    },
    onPointerCancel: () => {
      inputRef.current[field] = false;
    },
    onPointerLeave: () => {
      inputRef.current[field] = false;
    },
  });

  return (
    <div className="parking-sim-wrap">
      {/* 5-CHALLENGE SELECTOR STRIP */}
      <div className="parking-challenge-bar" role="tablist" aria-label="Desafíos de estacionamiento">
        {PARKING_CHALLENGES.map((ch, idx) => {
          const done = completedMap[ch.id];
          return (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={idx === challengeIdx}
              className={`parking-ch-btn ${idx === challengeIdx ? 'active' : ''} ${done ? 'done' : ''}`}
              onClick={() => setChallengeIdx(idx)}
            >
              <span className="parking-ch-top">
                <span>DESAFÍO {ch.number}</span>
                {done ? (
                  <span className="parking-ch-stars" aria-label={`${done.stars} estrellas`}>
                    {'★'.repeat(done.stars)}
                  </span>
                ) : (
                  <span className="parking-ch-diff">{ch.difficulty}</span>
                )}
              </span>
              <strong>{ch.shortTitle}</strong>
            </button>
          );
        })}
      </div>

      {/* MAIN SIMULATOR 2-COLUMN LAYOUT */}
      <div className="sim-panel parking-sim-layout">
        {/* LEFT STAGE: LIVE CANVAS + COCKPIT CONTROLS */}
        <div className="sim-canvas-stage parking-stage">
          <div className="parking-stage-topbar">
            <div className="parking-stage-meta">
              <span className="parking-car-badge">{vehicle.name}</span>
              <span>
                {vehicle.length.toFixed(2)} m × {vehicle.width.toFixed(3)} m · Batalla {vehicle.wheelbase.toFixed(3)} m · Radio {vehicle.curbTurnRadius.toFixed(1)} m
              </span>
            </div>
            <div className="parking-stage-actions">
              {onOpenGame && (
                <button
                  type="button"
                  className="parking-mini-btn game-launch-pill"
                  onClick={() => onOpenGame('parking')}
                  title="Abrir en modo juego pantalla completa (móvil + curvas)"
                >
                  <Gamepad2 size={13} /> Modo Juego / Móvil
                </button>
              )}
              <button
                type="button"
                className={`parking-mini-btn ${kbdActive ? 'active' : ''}`}
                onClick={() => setKbdActive((v) => !v)}
                aria-pressed={kbdActive}
                title="Activar/desactivar control por teclado (WASD o flechas)"
              >
                <Keyboard size={13} /> {kbdActive ? 'Teclado: ON (ESC suelta)' : 'Activar Teclado'}
              </button>
              <button
                type="button"
                className={`parking-mini-btn ${ghostRouteMode === 'easy' ? 'active' : ''}`}
                onClick={() => {
                  setGhostRouteMode((m) => (m === 'easy' ? 'off' : 'easy'));
                  setGhostPlaying(true);
                }}
                title="Ruta Fácil paso a paso con pausas de volante"
              >
                <Sparkles size={13} /> Fantasma Fácil
              </button>
              <button
                type="button"
                className={`parking-mini-btn ${ghostRouteMode === 'perfect' ? 'active' : ''}`}
                onClick={() => {
                  setGhostRouteMode((m) => (m === 'perfect' ? 'off' : 'perfect'));
                  setGhostPlaying(true);
                }}
                title="Ruta Ideal continua con mínimos movimientos"
              >
                <Ghost size={13} /> Fantasma Ideal
              </button>
              {showIdealLine && (
                <button
                  type="button"
                  className={`parking-mini-btn ${ghostPlaying ? 'active' : ''}`}
                  onClick={() => setGhostPlaying((p) => !p)}
                  title={ghostPlaying ? 'Pausar auto fantasma' : 'Reproducir auto fantasma'}
                >
                  {ghostPlaying ? <Pause size={13} /> : <Play size={13} />}
                  {ghostPlaying ? 'Pausa' : 'Play'}
                </button>
              )}
              <button
                type="button"
                className={`parking-mini-btn ${showGuides ? 'active' : ''}`}
                onClick={() => setShowGuides((v) => !v)}
              >
                {showGuides ? <Eye size={13} /> : <EyeOff size={13} />} Guías cámara
              </button>
              <button type="button" className="parking-mini-btn" onClick={() => resetChallenge()}>
                <RotateCcw size={13} /> Reiniciar
              </button>
            </div>
          </div>

          {showIdealLine && ghostCoachTip && (
            <div
              style={{
                padding: '6px 12px',
                background: 'rgba(13, 19, 31, 0.92)',
                borderBottom: '1px solid rgba(126, 227, 255, 0.25)',
                fontSize: 12.2,
                color: '#dce7f8',
              }}
            >
              <strong style={{ color: ghostRouteMode === 'easy' ? '#6BF0B4' : '#7EE3FF', marginRight: 6 }}>
                {ghostRouteMode === 'easy' ? '✦ Ruta Fácil:' : '★ Ruta Ideal:'}
              </strong>
              {ghostCoachTip}
            </div>
          )}

          {/* CANVAS VIEWPORT */}
          <div
            className={`parking-canvas-shell ${kbdActive ? 'kbd-focused' : ''}`}
            onClick={() => setKbdActive(true)}
            title="Haz clic aquí para conducir con WASD / Flechas y Espacio (ESC libera el teclado)"
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              aria-label={`Simulador de estacionamiento: ${challenge.title} conduciendo ${vehicle.name}`}
            />

            {/* VICTORY OVERLAY CARD */}
            {hud.won && (
              <div className="parking-victory-overlay" role="status" aria-live="polite">
                <div className="parking-victory-card">
                  <div className="parking-victory-stars" aria-label={`${hud.won.stars} de 3 estrellas`}>
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        size={26}
                        fill={n <= hud.won.stars ? '#F2B824' : 'transparent'}
                        color={n <= hud.won.stars ? '#F2B824' : '#5E6575'}
                      />
                    ))}
                  </div>
                  <h4>¡APARCAMIENTO LOGRADO!</h4>
                  <p>
                    {vehicle.name} estacionado en <strong>{challenge.shortTitle}</strong>
                    {hud.won.reverseBonus ? ' · Bonus: listo de salida (reversa)' : ''}
                  </p>
                  <div className="parking-victory-stats">
                    <span>Desv. lateral: <strong>{hud.won.latCm} cm</strong></span>
                    <span>Error ángulo: <strong>{hud.won.angDeg}°</strong></span>
                    <span>Maniobras: <strong>{hud.won.shifts}</strong></span>
                    <span>Roces: <strong>{hud.won.bumps}</strong></span>
                  </div>
                  <div className="parking-victory-btns">
                    <button type="button" className="parking-mini-btn" onClick={() => resetChallenge()}>
                      <RotateCcw size={13} /> Repetir mejor
                    </button>
                    {challengeIdx < PARKING_CHALLENGES.length - 1 ? (
                      <button
                        type="button"
                        className="parking-next-btn"
                        onClick={() => setChallengeIdx((i) => i + 1)}
                      >
                        Siguiente desafío ({PARKING_CHALLENGES[challengeIdx + 1].shortTitle}) →
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="parking-next-btn"
                        onClick={() => setChallengeIdx(0)}
                      >
                        Volver al Desafío 01 ↺
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* LIVE DRIVING COCKPIT (TOUCH / MOUSE + VISUAL STEERING WHEEL + GEAR + PEDALS) */}
          <div className="parking-cockpit">
            {/* Steering Wheel + Instant Lock Presets */}
            <div className="cockpit-steer-block">
              <div className="cockpit-wheel-row">
                <svg
                  viewBox="0 0 80 80"
                  className="cockpit-wheel-svg"
                  style={{ transform: `rotate(${steeringWheelDeg}deg)` }}
                  aria-hidden="true"
                >
                  <circle cx="40" cy="40" r="33" fill="none" stroke="#DCE1EA" strokeWidth="7" />
                  <circle cx="40" cy="40" r="33" fill="none" stroke="#D9381E" strokeWidth="7" strokeDasharray="10 200" strokeDashoffset="5" />
                  <line x1="10" y1="40" x2="70" y2="40" stroke="#9FA6B2" strokeWidth="5.5" />
                  <line x1="40" y1="40" x2="40" y2="71" stroke="#9FA6B2" strokeWidth="5.5" />
                  <circle cx="40" cy="40" r="10" fill="#232834" stroke="#DCE1EA" strokeWidth="2" />
                </svg>
                <div className="cockpit-steer-slider-col">
                  <div className="cockpit-label-row">
                    <span>VOLANTE ({steeringWheelDeg > 0 ? `+${steeringWheelDeg}°` : `${steeringWheelDeg}°`})</span>
                    <span>RUEDAS {steerDegUI > 0 ? `+${steerDegUI}°` : `${steerDegUI}°`}</span>
                  </div>
                  <input
                    type="range"
                    min={-vehicle.maxSteerDeg}
                    max={vehicle.maxSteerDeg}
                    step={0.5}
                    value={steerDegUI}
                    aria-label="Ángulo del volante"
                    onChange={(e) => setSteerImmediate(Number(e.target.value))}
                  />
                  <div className="cockpit-quick-steer">
                    <button type="button" onClick={() => setSteerImmediate(-vehicle.maxSteerDeg)}>
                      ↺ Tope Izq
                    </button>
                    <button type="button" {...holdProps('steerLeftBtn')}>
                      ◀ Izq
                    </button>
                    <button type="button" className="center-btn" onClick={() => setSteerImmediate(0)}>
                      ↑ Recto 0°
                    </button>
                    <button type="button" {...holdProps('steerRightBtn')}>
                      Der ▶
                    </button>
                    <button type="button" onClick={() => setSteerImmediate(vehicle.maxSteerDeg)}>
                      Tope Der ↻
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Gearbox 1ª / N / R + Touch Pedals */}
            <div className="cockpit-drive-block">
              <div className="cockpit-gears" role="group" aria-label="Caja de cambios manual">
                {[
                  { id: '1', label: '1ª' },
                  { id: 'N', label: 'N' },
                  { id: 'R', label: 'R' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`gear-btn gear-${g.id} ${gearUI === g.id ? 'active' : ''}`}
                    onClick={() => setGear(g.id)}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <div className="cockpit-pedals">
                <button type="button" className="pedal-btn brake" {...holdProps('brakeBtn')}>
                  FRENO
                  <small>Espacio</small>
                </button>
                <button
                  type="button"
                  className={`pedal-btn gas ${gearUI === 'R' ? 'rev' : ''}`}
                  disabled={gearUI === 'N'}
                  {...holdProps('gasBtn')}
                >
                  {gearUI === 'R' ? 'RETROCEDER (R)' : gearUI === '1' ? 'AVANZAR (1ª)' : 'NEUTRO'}
                  <small>{gearUI === 'R' ? 'S / ↓' : 'W / ↑'}</small>
                </button>
              </div>
            </div>
          </div>

          <div className="parking-kbd-legend">
            <span><strong>WASD / Flechas:</strong> Conducir y girar</span>
            <span><strong>Espacio:</strong> Freno</span>
            <span><strong>1 / R:</strong> Marcha</span>
            <span><strong>C:</strong> Volante 0°</span>
            <span><strong>X:</strong> Reiniciar</span>
          </div>
        </div>

        {/* RIGHT TELEMETRY, VEHICLE SPECS & CHALLENGE GUIDE */}
        <div className="sim-controls-col parking-controls-panel">
          <div className="parking-progress-head">
            <div>
              <span className="dossier-block-label">
                <Award size={13} /> Progreso de Desafíos ({completedCount}/{PARKING_CHALLENGES.length})
              </span>
              <h4 className="parking-ch-heading">{challenge.title}</h4>
            </div>
            <span className="parking-stars-pill">★ {totalStars}/{PARKING_CHALLENGES.length * 3}</span>
          </div>

          {/* LIVE PARKING CHECKLIST */}
          <div className="parking-checklist">
            <div className={`park-check-item ${hud.allInside ? 'ok' : ''}`}>
              <CheckCircle2 size={14} />
              <span>Carrocería dentro del cajón ({hud.insideCount}/4 esquinas)</span>
            </div>
            <div className={`park-check-item ${hud.angleOk && !hud.wrongDirection ? 'ok' : ''}`}>
              <Compass size={14} />
              <span>
                Alineación ≤ {challenge.target.angleTolDeg}° (actual: <strong>{hud.angleErrDeg}°</strong>)
                {hud.wrongDirection ? ' · ¡Sentido invertido!' : ''}
              </span>
            </div>
            <div className="park-check-sub">
              <strong>Requisito:</strong> {challenge.target.directionLabel} y detenerse (<strong>0 km/h</strong>).
            </div>
          </div>

          {/* COLLISION ALERT */}
          {hud.lastHit && (
            <div className="parking-hit-alert">
              <AlertTriangle size={15} />
              <div>
                <strong>Roce detectado ({hud.lastHit.corner})</strong>
                <span>Tocaste: {hud.lastHit.obstacle}. Cambia de marcha y abre el ángulo.</span>
              </div>
            </div>
          )}

          {/* TELEMETRY 4-BOX GRID */}
          <div className="telemetry-grid">
            <div className="telemetry-box">
              <small>Sensor proximidad</small>
              <strong style={{ color: proximityColor }}>
                {hud.minDistCm >= 250 ? '>2,5 m' : `${hud.minDistCm} cm`}
              </strong>
            </div>
            <div className="telemetry-box">
              <small>Holgura c/espejos</small>
              <strong style={{ color: hud.mirrorDistCm < 18 ? '#B87B16' : 'var(--ink)' }}>
                {hud.mirrorDistCm >= 250 ? '>2,5 m' : `${hud.mirrorDistCm} cm`}
              </strong>
            </div>
            <div className="telemetry-box">
              <small>Velocidad / Marcha</small>
              <strong style={{ color: 'var(--ink)' }}>
                {hud.speedKmh.toFixed(1)} km/h · {gearUI}
              </strong>
            </div>
            <div className="telemetry-box">
              <small>Maniobras / Roces</small>
              <strong style={{ color: hud.bumps > 0 ? '#D9381E' : 'var(--ink)' }}>
                {hud.shifts} cambios · {hud.bumps} roces
              </strong>
            </div>
          </div>

          {/* VEHICLE SWITCHER (MAZDA 3 SEDAN PRINCIPAL + COMPARATIVE) */}
          <div className="control-group" style={{ marginTop: 6 }}>
            <div className="control-label-row">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Car size={13} /> Vehículo a escala real 1:1
              </span>
              <span style={{ color: 'var(--redblock)' }}>{vehicle.transmission}</span>
            </div>
            <div className="segmented-bar">
              {PARKING_VEHICLES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`seg-btn ${v.id === vehicle.id ? 'active' : ''}`}
                  onClick={() => setVehicleId(v.id)}
                >
                  {v.shortName}
                </button>
              ))}
            </div>
            <div className="parking-spec-card">
              <span className="parking-spec-badge">{vehicle.badge}</span>
              <div className="parking-spec-grid">
                <span>Largo: <strong>{(vehicle.length * 1000).toFixed(0)} mm</strong></span>
                <span>Ancho: <strong>{(vehicle.width * 1000).toFixed(0)} mm</strong></span>
                <span>Con espejos: <strong>{(vehicle.mirrorWidth * 1000).toFixed(0)} mm</strong></span>
                <span>Entre ejes: <strong>{(vehicle.wheelbase * 1000).toFixed(0)} mm</strong></span>
                <span>Vol. delantero: <strong>{(vehicle.frontOverhang * 1000).toFixed(0)} mm</strong></span>
                <span>Vol. trasero: <strong>{(vehicle.rearOverhang * 1000).toFixed(0)} mm</strong></span>
              </div>
              <p>{vehicle.note}</p>
            </div>
          </div>

          {/* ENGINEERING MODE LIVE ACKERMANN TELEMETRY */}
          {engMode && (
            <div className="phase-explain-box" style={{ borderLeftColor: 'var(--blueprint)' }}>
              <strong>Geometría Ackermann viva (Modo Ingeniería)</strong>
              <p>
                Rueda izq.: <strong>{ack.leftDeg.toFixed(1)}°</strong> · Rueda der.: <strong>{ack.rightDeg.toFixed(1)}°</strong> ·{' '}
                Radio eje trasero: <strong>{Number.isFinite(ack.rearRadius) ? `${ack.rearRadius.toFixed(2)} m` : '∞ (recto)'}</strong> ·{' '}
                Barrido parachoques ext.: <strong>{Number.isFinite(ack.outerBumperRadius) ? `${ack.outerBumperRadius.toFixed(2)} m` : '∞'}</strong>
              </p>
            </div>
          )}

          {/* STEP-BY-STEP HINT + PHYSICS BOX */}
          <div className="parking-hint-box">
            <button
              type="button"
              className="parking-hint-toggle"
              onClick={() => setShowHint((h) => !h)}
              aria-expanded={showHint}
            >
              <HelpCircle size={14} /> {showHint ? 'Ocultar técnica recomendada' : 'Ver técnica paso a paso'}
            </button>
            {showHint && (
              <>
                <p><strong>Receta de taller:</strong> {challenge.hint}</p>
                <p className="parking-physics-line"><strong>Física real:</strong> {challenge.physicsNote}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== RENDERIZADO EDITORIAL CANVAS 2D (ESCALA 1:1 EN METROS) ==================== */

function drawScene({
  canvas,
  challenge,
  vehicle,
  sim,
  braking,
  obstaclePolys,
  idealTraj,
  ghostFrame,
  ghostRouteMode = 'perfect',
  evalRes,
  minDist,
  showGuides,
  showIdealLine,
  engMode,
  now,
}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const targetW = Math.round(CANVAS_W * dpr);
  const targetH = Math.round(CANVAS_H * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  const scale = Math.min(CANVAS_W / challenge.worldW, CANVAS_H / challenge.worldH);
  const offsetX = (CANVAS_W - challenge.worldW * scale) / 2;
  const offsetY = (CANVAS_H - challenge.worldH * scale) / 2;
  const toX = (mx) => offsetX + mx * scale;
  const toY = (my) => offsetY + my * scale;

  // 1. Dark asphalt background
  ctx.fillStyle = '#1B1F27';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle asphalt surface rect
  ctx.fillStyle = '#242933';
  ctx.fillRect(offsetX, offsetY, challenge.worldW * scale, challenge.worldH * scale);

  // 1-meter technical grid (subtle normally, crisp in engMode)
  ctx.strokeStyle = engMode ? 'rgba(110, 210, 255, 0.11)' : 'rgba(255, 253, 249, 0.04)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= challenge.worldW; gx += 1) {
    ctx.beginPath();
    ctx.moveTo(toX(gx), toY(0));
    ctx.lineTo(toX(gx), toY(challenge.worldH));
    ctx.stroke();
  }
  for (let gy = 0; gy <= challenge.worldH; gy += 1) {
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(gy));
    ctx.lineTo(toX(challenge.worldW), toY(gy));
    ctx.stroke();
  }

  // 2. Road & bay markings per challenge type
  drawRoadMarkings(ctx, challenge, toX, toY, scale);

  // 3. Target parking bay zone
  const { target } = challenge;
  ctx.save();
  ctx.translate(toX(target.cx), toY(target.cy));
  ctx.rotate(target.angle);
  const pulse = 0.55 + 0.35 * Math.sin(now / 360);
  const bayColor = evalRes.readyToWin
    ? '#4CD98B'
    : evalRes.wrongDirection
      ? '#FF5A45'
      : evalRes.allInside
        ? '#F2B824'
        : '#4BA3DF';
  ctx.fillStyle = evalRes.readyToWin
    ? 'rgba(76, 217, 139, 0.22)'
    : evalRes.wrongDirection
      ? 'rgba(255, 90, 69, 0.18)'
      : 'rgba(75, 163, 223, 0.13)';
  const tw = target.length * scale;
  const th = target.width * scale;
  ctx.fillRect(-tw / 2, -th / 2, tw, th);

  ctx.strokeStyle = bayColor;
  ctx.lineWidth = evalRes.readyToWin ? 3 : 2.2;
  ctx.setLineDash(evalRes.readyToWin ? [] : [9, 6]);
  ctx.strokeRect(-tw / 2, -th / 2, tw, th);
  ctx.setLineDash([]);

  // Nose direction indicator inside bay
  ctx.fillStyle = bayColor;
  ctx.globalAlpha = evalRes.readyToWin ? 0.95 : pulse;
  if (target.directionRule === 'either') {
    ctx.beginPath();
    ctx.moveTo(tw * 0.26, 0);
    ctx.lineTo(tw * 0.14, -9);
    ctx.lineTo(tw * 0.14, 9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-tw * 0.26, 0);
    ctx.lineTo(-tw * 0.14, -9);
    ctx.lineTo(-tw * 0.14, 9);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(tw * 0.28, 0);
    ctx.lineTo(tw * 0.12, -11);
    ctx.lineTo(tw * 0.12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FRENTE ▲', -tw * 0.1, 4);
  }
  ctx.restore();

  // 4. Obstacles (curbs, walls, structural pillar, parked neighbor cars)
  for (let i = 0; i < obstaclePolys.length; i++) {
    drawObstacle(ctx, obstaclePolys[i], toX, toY, scale);
  }

  // 4b. Toggleable Optimal School Ideal Line (lines on asphalt under car!)
  if (showIdealLine && idealTraj) {
    drawIdealLineOverlay(ctx, idealTraj, toX, toY, scale, 'lines');
  }

  // 5. Predictive Ackermann trajectory arcs (like Mazda 3 backup camera!)
  if (showGuides) {
    drawTrajectoryGuides(ctx, sim, vehicle, toX, toY, scale, minDist);
  }

  // 6. Engineering mode ICR & Ackermann radii
  if (engMode && Math.abs(sim.steerDeg) > 0.5) {
    drawEngineeringICR(ctx, sim, vehicle, toX, toY, scale);
  }

  // 6b. Translucent Animated Ghost Car (Mazda 3 reference)
  if (showIdealLine && ghostFrame) {
    drawSimGhostCar(ctx, ghostFrame, PARKING_VEHICLES[0], ghostRouteMode, toX, toY, scale);
  }

  // 7. Player vehicle (exact real proportions!)
  drawPlayerCar(ctx, sim, vehicle, braking, toX, toY, scale);

  // 7b. Numbered Ideal Line milestone pins cleanly above car
  if (showIdealLine && idealTraj) {
    drawIdealLineOverlay(ctx, idealTraj, toX, toY, scale, 'pins');
  }

  // 8. Collision corner flash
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

  // 9. Compact in-canvas editorial HUD (scale bar + sensor distance pill)
  drawCanvasHud(ctx, challenge, vehicle, minDist, sim, scale);

  ctx.restore();
}

function drawSimGhostCar(ctx, frame, vehicle, routeMode, toX, toY, scale) {
  const ack = computeAckermann(frame.steerDeg, vehicle);
  const isEasy = routeMode === 'easy';
  const strokeMain = isEasy ? 'rgba(112, 242, 180, 0.92)' : 'rgba(218, 234, 255, 0.92)';
  ctx.save();
  ctx.translate(toX(frame.rx), toY(frame.ry));
  ctx.rotate(frame.theta);

  const rearX = -vehicle.rearOverhang * scale;
  const frontX = (vehicle.wheelbase + vehicle.frontOverhang) * scale;
  const totalL = vehicle.length * scale;
  const halfW = (vehicle.width / 2) * scale;
  const wheelW = 0.23 * scale;
  const wheelL = 0.64 * scale;
  const halfTrack = (vehicle.track / 2) * scale;
  const wbPx = vehicle.wheelbase * scale;

  const drawWheel = (wx, wy, deg) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.fillStyle = 'rgba(215, 226, 240, 0.46)';
    ctx.strokeStyle = strokeMain;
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

  ctx.fillStyle = isEasy ? 'rgba(165, 232, 206, 0.28)' : 'rgba(200, 214, 232, 0.30)';
  ctx.strokeStyle = strokeMain;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 4]);
  ctx.beginPath();
  ctx.roundRect(rearX, -halfW, totalL, halfW * 2, 10);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  if (frame.gear === 'R') {
    ctx.fillStyle = 'rgba(255, 214, 92, 0.88)';
    ctx.fillRect(rearX - 2, -halfW * 0.75, 4, halfW * 0.42);
    ctx.fillRect(rearX - 2, halfW * 0.33, 4, halfW * 0.42);
  } else {
    ctx.fillStyle = 'rgba(195, 242, 255, 0.88)';
    ctx.fillRect(frontX - 2, -halfW * 0.78, 4, halfW * 0.45);
    ctx.fillRect(frontX - 2, halfW * 0.33, 4, halfW * 0.45);
  }
  ctx.restore();
}

function drawRoadMarkings(ctx, challenge, toX, toY, scale) {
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

    // Yellow curb edge
    ctx.strokeStyle = '#E0A33A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(m.curbY));
    ctx.lineTo(toX(challenge.worldW), toY(m.curbY));
    ctx.stroke();

    // Direction arrows on lane
    ctx.fillStyle = 'rgba(255,253,249,0.14)';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText('SENTIDO DEL TRÁFICO ➔', toX(1.2), toY(7.3));
  } else if (m.type === 'bay-bottom' || m.type === 'bay-top') {
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.38)';
    ctx.lineWidth = 2;
    m.baysX.forEach((bx) => {
      ctx.beginPath();
      ctx.moveTo(toX(bx), toY(m.bayTopY));
      ctx.lineTo(toX(bx), toY(m.bayBottomY));
      ctx.stroke();
    });
    // Concrete wheel stop visual inside target bay
    ctx.fillStyle = '#E0A33A';
    if (m.type === 'bay-bottom') {
      ctx.fillRect(toX(8.55), toY(12.68), 1.7 * scale, 0.16 * scale);
    } else {
      ctx.fillRect(toX(9.85), toY(1.18), 1.7 * scale, 0.16 * scale);
    }
  } else if (m.type === 'diagonal-45' || m.type === 'diagonal-45-rev') {
    ctx.strokeStyle = 'rgba(224, 163, 58, 0.55)';
    ctx.lineWidth = 2.2;
    const ang = m.type === 'diagonal-45-rev' ? Math.PI / 4 : -Math.PI / 4;
    const offsets = [-1.9, 1.9];
    m.centersX.forEach((cx) => {
      offsets.forEach((off) => {
        const bx = cx + off;
        ctx.beginPath();
        ctx.moveTo(toX(bx - Math.cos(ang) * 2.55), toY(m.centerY - Math.sin(ang) * 2.55));
        ctx.lineTo(toX(bx + Math.cos(ang) * 2.55), toY(m.centerY + Math.sin(ang) * 2.55));
        ctx.stroke();
      });
    });
    ctx.fillStyle = 'rgba(255,253,249,0.16)';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText('CARRIL ÚNICO ➔', toX(1.2), toY(10.5));
  } else if (m.type === 'alley-dock') {
    ctx.strokeStyle = 'rgba(224, 163, 58, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(toX(m.dockX), toY(m.dockTopY));
    ctx.lineTo(toX(m.dockX), toY(m.dockBottomY));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,253,249,0.16)';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText('PATIO DE VUELTA EN K', toX(6.5), toY(7.4));
  } else if (m.type === 'house-driveway') {
    ctx.fillStyle = 'rgba(255, 253, 249, 0.05)';
    ctx.fillRect(toX(0), toY(m.curbY), challenge.worldW * scale, (m.gateY - m.curbY) * scale);
    ctx.fillStyle = 'rgba(79, 209, 255, 0.09)';
    ctx.fillRect(toX(m.gateLeftX), toY(m.curbY), (m.gateRightX - m.gateLeftX) * scale, (m.gateY - m.curbY) * scale);
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(toX(0.5), toY(m.pasajeCenterY));
    ctx.lineTo(toX(challenge.worldW - 0.5), toY(m.pasajeCenterY));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#E0A33A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(m.curbY));
    ctx.lineTo(toX(m.gateLeftX), toY(m.curbY));
    ctx.moveTo(toX(m.gateRightX), toY(m.curbY));
    ctx.lineTo(toX(challenge.worldW), toY(m.curbY));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(130, 232, 190, 0.75)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(toX(m.gateLeftX), toY(m.gateY));
    ctx.lineTo(toX(m.gateRightX), toY(m.gateY));
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (m.type === 'garage-L') {
    ctx.strokeStyle = 'rgba(224, 163, 58, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(toX(m.garageLeftX), toY(m.garageDoorY));
    ctx.lineTo(toX(m.garageRightX), toY(m.garageDoorY));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,253,249,0.16)';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText('CALLEJÓN DE ACCESO ➔', toX(1.6), toY(11.9));
    ctx.fillText('PATIO DE MANIOBRA', toX(13.2), toY(9.6));
  } else if (m.type === 'underground-real') {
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
    if (m.extinguisherPillar) {
      ctx.fillStyle = '#E03A24';
      ctx.beginPath();
      ctx.arc(toX(m.extinguisherPillar.x), toY(m.extinguisherPillar.y + 0.38), Math.max(3, scale * 0.14), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawIdealLineOverlay(ctx, idealTraj, toX, toY, scale, pass = 'all') {
  const { segments, milestones } = idealTraj;
  if (!segments?.length) return;
  ctx.save();
  if (pass === 'all' || pass === 'lines') {
    for (let s = 0; s < segments.length; s++) {
      const seg = segments[s];
      const isRev = seg.gear === 'R';
      ctx.strokeStyle = isRev ? 'rgba(242, 184, 36, 0.88)' : 'rgba(79, 209, 255, 0.86)';
      ctx.lineWidth = Math.max(2.3, Math.min(3.5, scale * 0.1));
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
        ctx.moveTo(mx + Math.cos(ang) * 5.5, my + Math.sin(ang) * 5.5);
        ctx.lineTo(mx + Math.cos(ang + 2.45) * 5.5, my + Math.sin(ang + 2.45) * 5.5);
        ctx.lineTo(mx + Math.cos(ang - 2.45) * 5.5, my + Math.sin(ang - 2.45) * 5.5);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.setLineDash([]);
  }

  if (pass === 'all' || pass === 'pins') {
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

      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      const tw = ctx.measureText(m.tag).width + 9;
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
      ctx.fillText(m.tag, lx + 4.5, ly + th / 2 + 0.5);
    });

    // Compact legend chip in top-left inside Canvas when Ideal Line is active
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(16, 18, 23, 0.84)';
    ctx.fillRect(12, 12, 236, 26);
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.2)';
    ctx.strokeRect(12, 12, 236, 26);
    ctx.fillStyle = '#4FD1FF';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillText('━━ 1ª AVANCE', 20, 29);
    ctx.fillStyle = '#F2B824';
    ctx.fillText('╌╌ R REVERSA (IDEAL)', 106, 29);
  }

  ctx.restore();
}

function drawObstacle(ctx, obs, toX, toY, scale) {
  ctx.save();
  ctx.translate(toX(obs.cx), toY(obs.cy));
  ctx.rotate(obs.angle);
  const w = obs.w * scale;
  const h = obs.h * scale;

  if (obs.kind === 'car') {
    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 3, -h / 2 + 4, w, h, 9);
    ctx.fill();

    // Body
    ctx.fillStyle = obs.color || '#4A5363';
    ctx.strokeStyle = '#12151C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 9);
    ctx.fill();
    ctx.stroke();

    // Cabin roof + windshield
    ctx.fillStyle = '#202632';
    ctx.beginPath();
    ctx.roundRect(-w * 0.24, -h * 0.39, w * 0.48, h * 0.78, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(130, 175, 210, 0.25)';
    ctx.fillRect(w * 0.14, -h * 0.36, w * 0.11, h * 0.72);

    // Subtle headlights / taillights
    ctx.fillStyle = 'rgba(245, 232, 185, 0.5)';
    ctx.fillRect(w / 2 - 4, -h * 0.38, 3, h * 0.2);
    ctx.fillRect(w / 2 - 4, h * 0.18, 3, h * 0.2);
    ctx.fillStyle = 'rgba(217, 56, 30, 0.65)';
    ctx.fillRect(-w / 2 + 1, -h * 0.38, 3, h * 0.2);
    ctx.fillRect(-w / 2 + 1, h * 0.18, 3, h * 0.2);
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
    // Structural concrete column with hazard yellow/black stripes
    ctx.fillStyle = '#E0A33A';
    ctx.strokeStyle = '#141518';
    ctx.lineWidth = 2;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = '#1C1F26';
    ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
    ctx.fillStyle = '#E0A33A';
    ctx.font = '700 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('P', 0, 3);
  } else if (obs.kind === 'curb') {
    ctx.fillStyle = '#383F4B';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#5B6372';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    if (obs.w > 10 && obs.h >= 1.3) {
      ctx.fillStyle = 'rgba(232, 227, 216, 0.35)';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('VEREDA / ACERA', -w / 2 + 16, 4);
    }
  } else {
    // Concrete wall / building
    ctx.fillStyle = '#2F3541';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#6C7587';
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    if (obs.id === 'building') {
      ctx.fillStyle = 'rgba(220, 225, 234, 0.25)';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('EDIFICIO / MURO EN L', 0, 4);
    }
  }
  ctx.restore();
}

function drawTrajectoryGuides(ctx, sim, vehicle, toX, toY, scale, minDist) {
  const dir = sim.gear === 'R' ? -1 : 1;
  const steerRad = (sim.steerDeg * Math.PI) / 180;
  const steps = 28;
  const stepDist = 0.12 * dir; // project ~3.3 m ahead/behind

  const guideColor =
    minDist < 0.3 ? 'rgba(255, 90, 69, 0.78)' : minDist < 0.65 ? 'rgba(242, 184, 36, 0.72)' : 'rgba(90, 196, 141, 0.72)';

  const leftPts = [];
  const rightPts = [];
  let px = sim.rx;
  let py = sim.ry;
  let pt = sim.theta;

  const endLongOffset = dir < 0 ? -vehicle.rearOverhang : vehicle.wheelbase + vehicle.frontOverhang;
  const hw = vehicle.width / 2;

  for (let i = 0; i <= steps; i++) {
    const cos = Math.cos(pt);
    const sin = Math.sin(pt);
    leftPts.push({
      x: px + endLongOffset * cos - (-hw) * sin,
      y: py + endLongOffset * sin + (-hw) * cos,
    });
    rightPts.push({
      x: px + endLongOffset * cos - hw * sin,
      y: py + endLongOffset * sin + hw * cos,
    });
    px += stepDist * cos;
    py += stepDist * sin;
    pt += (stepDist / vehicle.wheelbase) * Math.tan(steerRad);
  }

  ctx.save();
  ctx.strokeStyle = guideColor;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([6, 5]);
  [leftPts, rightPts].forEach((arr) => {
    ctx.beginPath();
    arr.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(toX(p.x), toY(p.y));
      else ctx.lineTo(toX(p.x), toY(p.y));
    });
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Distance tick bar at ~1.0 m (step 8) and ~2.2 m (step 18)
  [8, 18].forEach((k) => {
    ctx.strokeStyle = k === 8 ? 'rgba(242, 184, 36, 0.65)' : 'rgba(90, 196, 141, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(toX(leftPts[k].x), toY(leftPts[k].y));
    ctx.lineTo(toX(rightPts[k].x), toY(rightPts[k].y));
    ctx.stroke();
  });
  ctx.restore();
}

function drawEngineeringICR(ctx, sim, vehicle, toX, toY, scale) {
  const rad = (sim.steerDeg * Math.PI) / 180;
  const R = vehicle.wheelbase / Math.tan(rad); // signed (+ right, - left)
  // Rear axle normal vector pointing right of vehicle = (-sin(theta), cos(theta))
  const icrX = sim.rx - Math.sin(sim.theta) * R;
  const icrY = sim.ry + Math.cos(sim.theta) * R;

  ctx.save();
  ctx.strokeStyle = 'rgba(110, 210, 255, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(toX(sim.rx), toY(sim.ry));
  ctx.lineTo(toX(icrX), toY(icrY));
  ctx.stroke();

  // Outer bumper turning circle hint
  const outerR = Math.hypot(Math.abs(R) + vehicle.width / 2, vehicle.wheelbase + vehicle.frontOverhang);
  ctx.strokeStyle = 'rgba(242, 184, 36, 0.28)';
  ctx.beginPath();
  ctx.arc(toX(icrX), toY(icrY), outerR * scale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // ICR point marker if on canvas
  const ix = toX(icrX);
  const iy = toY(icrY);
  if (ix > 10 && ix < CANVAS_W - 10 && iy > 10 && iy < CANVAS_H - 10) {
    ctx.fillStyle = '#6ED2FF';
    ctx.beginPath();
    ctx.arc(ix, iy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillText(`ICR · R=${Math.abs(R).toFixed(2)}m`, ix + 8, iy + 3);
  }
  ctx.restore();
}

function drawPlayerCar(ctx, sim, vehicle, braking, toX, toY, scale) {
  const ack = computeAckermann(sim.steerDeg, vehicle);
  const { cx, cy } = rearAxleToBodyCenter(sim.rx, sim.ry, sim.theta, vehicle);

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

  // Soft shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.roundRect(rearX + 3, -halfW + 4, totalL, halfW * 2, 11);
  ctx.fill();

  // 4 tires (front wheels turn with EXACT Ackermann left/right angles!)
  const drawWheel = (wx, wy, deg) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.fillStyle = '#111318';
    ctx.strokeStyle = '#4B5364';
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

  // Side mirrors extending to real mirrorWidth (2.028 m on Mazda 3!)
  const mirrorX = wbPx * 0.72;
  const mirrorOut = ((vehicle.mirrorWidth - vehicle.width) / 2) * scale;
  ctx.fillStyle = vehicle.bodyColor;
  ctx.strokeStyle = '#12151C';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(mirrorX - 4, -halfW - mirrorOut, 9, mirrorOut + 2, 3);
  ctx.roundRect(mirrorX - 4, halfW - 2, 9, mirrorOut + 2, 3);
  ctx.fill();
  ctx.stroke();

  // Sculpted car body gradient (Soul Red Crystal for Mazda 3 Sedán!)
  const grad = ctx.createLinearGradient(rearX, -halfW, frontX, halfW);
  grad.addColorStop(0, vehicle.bodyDark);
  grad.addColorStop(0.45, vehicle.bodyColor);
  grad.addColorStop(0.8, vehicle.bodyHighlight);
  grad.addColorStop(1, vehicle.bodyColor);

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#FFFDF9';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(rearX, -halfW, totalL, halfW * 2, 11);
  ctx.fill();
  ctx.stroke();

  // Greenhouse / cabin proportions matching Sedan vs Hatchback vs Wagon
  const cabinRear =
    vehicle.bodyStyle === 'sedan'
      ? rearX + totalL * 0.21
      : vehicle.bodyStyle === 'hatchback'
        ? rearX + totalL * 0.13
        : rearX + totalL * 0.08;
  const cabinFront = frontX - totalL * 0.28;
  const cabinW = halfW * 0.76;

  // Windshield + rear glass
  ctx.fillStyle = '#1D2532';
  ctx.beginPath();
  ctx.roundRect(cabinRear, -cabinW, cabinFront - cabinRear, cabinW * 2, 6);
  ctx.fill();

  // Front windshield glass sheen
  ctx.fillStyle = 'rgba(130, 198, 240, 0.34)';
  ctx.beginPath();
  ctx.roundRect(cabinFront - 22, -cabinW + 3, 18, (cabinW - 3) * 2, 3);
  ctx.fill();

  // Roof panel in body color
  const roofRear = cabinRear + (vehicle.bodyStyle === 'wagon' ? 12 : 18);
  const roofFront = cabinFront - 24;
  if (roofFront > roofRear + 8) {
    ctx.fillStyle = vehicle.bodyColor;
    ctx.beginPath();
    ctx.roundRect(roofRear, -cabinW + 5, roofFront - roofRear, (cabinW - 5) * 2, 4);
    ctx.fill();
  }

  // Headlights (warm LED)
  ctx.fillStyle = '#FFF4C7';
  ctx.fillRect(frontX - 5, -halfW + 6, 4, 12);
  ctx.fillRect(frontX - 5, halfW - 18, 4, 12);

  // Subtle headlight beam cone when in 1st
  if (sim.gear === '1') {
    const beam = ctx.createLinearGradient(frontX, 0, frontX + 46, 0);
    beam.addColorStop(0, 'rgba(255, 244, 199, 0.2)');
    beam.addColorStop(1, 'rgba(255, 244, 199, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(frontX, -halfW + 8);
    ctx.lineTo(frontX + 46, -halfW - 10);
    ctx.lineTo(frontX + 46, halfW + 10);
    ctx.lineTo(frontX, halfW - 8);
    ctx.closePath();
    ctx.fill();
  }

  // Taillights (bright crimson on brake) + White Reverse Lights on R!
  ctx.fillStyle = braking ? '#FF2B1C' : '#9E1D15';
  ctx.fillRect(rearX + 1, -halfW + 6, 4, 13);
  ctx.fillRect(rearX + 1, halfW - 19, 4, 13);
  if (sim.gear === 'R') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(rearX + 1, -halfW + 19, 4, 7);
    ctx.fillRect(rearX + 1, halfW - 26, 4, 7);
  }

  // Rear axle pivot dot (pedagogical hallmark of PAR MOTOR!)
  ctx.fillStyle = '#F2B824';
  ctx.strokeStyle = '#141518';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // Unused cx/cy reference kept for clarity
  void cx;
  void cy;
}

function drawCanvasHud(ctx, challenge, vehicle, minDist, sim, scale) {
  ctx.save();
  // Bottom-left metric scale ruler (2 meters real)
  const barPx = 2 * scale;
  ctx.fillStyle = 'rgba(16, 18, 23, 0.82)';
  ctx.fillRect(12, CANVAS_H - 36, barPx + 96, 24);
  ctx.strokeStyle = 'rgba(255, 253, 249, 0.25)';
  ctx.strokeRect(12, CANVAS_H - 36, barPx + 96, 24);

  ctx.strokeStyle = '#F2B824';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(22, CANVAS_H - 24);
  ctx.lineTo(22 + barPx, CANVAS_H - 24);
  ctx.moveTo(22, CANVAS_H - 28);
  ctx.lineTo(22, CANVAS_H - 20);
  ctx.moveTo(22 + barPx, CANVAS_H - 28);
  ctx.lineTo(22 + barPx, CANVAS_H - 20);
  ctx.stroke();

  ctx.fillStyle = '#E8E3D8';
  ctx.font = '700 10px "JetBrains Mono", monospace';
  ctx.fillText('2,00 m (1:1)', 30 + barPx, CANVAS_H - 21);

  // Top-right live proximity & gear pill
  const distCm = Math.round(minDist * 100);
  const pillCol = distCm < 28 ? '#FF5A45' : distCm < 65 ? '#F2B824' : '#5AC48D';
  ctx.fillStyle = 'rgba(16, 18, 23, 0.86)';
  ctx.fillRect(CANVAS_W - 216, 12, 204, 28);
  ctx.strokeStyle = pillCol;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(CANVAS_W - 216, 12, 204, 28);
  ctx.fillStyle = pillCol;
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(
    `MARCHA ${sim.gear} · SENSOR ${distCm >= 250 ? '>2,5m' : `${distCm}cm`}`,
    CANVAS_W - 22,
    30,
  );
  ctx.restore();
}
