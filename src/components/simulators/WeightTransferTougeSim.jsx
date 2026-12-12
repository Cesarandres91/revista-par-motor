import React, { useEffect, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { engineAudio } from '../../utils/engineAudio';

const MISSIONS = [
  {
    id: 'rain',
    label: '1. Lluvia y ABS (μ=0,45)',
    mu: 0.45,
    desc: 'Frenar y doblar a la vez en piso mojado satura el Círculo de Fricción. Practica frenar recto antes de girar y recuerda la regla ABS: ¡mantén el pedal a fondo!',
  },
  {
    id: 'cup',
    label: '2. Vaso de Agua (Jerk)',
    mu: 0.9,
    desc: 'Famoso en Initial D por física pura: lo que derrama el agua no es solo la fuerza G (a/g), sino el JERK (da/dt): mover freno o volante de golpe excita el oleaje.',
  },
  {
    id: 'touge',
    label: '3. Duelo Touge (RWD vs FWD)',
    mu: 0.85,
    desc: 'Compara Volvo 245 RWD vs. Mazda 3 FWD (+ G-Vectoring). Observa el pico de agarre real entre 4° y 8° de deriva frente al sobreviraje excesivo.',
  },
];

export default function WeightTransferTougeSim({ engMode, isVisible, onMissionComplete }) {
  const canvasRef = useRef(null);
  const [missionId, setMissionId] = useState('cup');
  const [carMode, setCarMode] = useState('rwd'); // 'rwd' | 'fwd'
  const [gvcOn, setGvcOn] = useState(true); // Mazda G-Vectoring Control Plus
  const [steerInput, setSteerInput] = useState(0); // -100..100
  const [pedalInput, setPedalInput] = useState(0); // -100 (brake) .. +100 (throttle)

  // Engineering tunable chassis geometry
  const [hCg, setHCg] = useState(0.54); // meters
  const [trackM, setTrackM] = useState(1.42);
  const [wheelbaseM, setWheelbaseM] = useState(2.64);
  const [frontRollPct, setFrontRollPct] = useState(55); // >55 understeer bias, <48 oversteer bias

  const physRef = useRef({
    ax: 0,
    ay: 0,
    prevAx: 0,
    prevAy: 0,
    sloshAngle: 0,
    sloshVel: 0,
    yawDeg: 0,
    spilled: false,
    smoothSec: 0,
    skidTrail: [],
  });

  const [hud, setHud] = useState({
    frontLoadPct: 50,
    outerLoadPct: 50,
    yawDeg: 0,
    cupStatus: 'Estable',
    behavior: 'Equilibrado',
  });

  const activeMission = MISSIONS.find((m) => m.id === missionId) || MISSIONS[0];

  useEffect(() => {
    if (!isVisible) return undefined;
    let rafId;
    let last = performance.now();
    let uiAcc = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = physRef.current;
      const g = 9.81;
      const mu = activeMission.mu;

      // Target accelerations (m/s²) from driver inputs
      const targetAx = (pedalInput / 100) * (pedalInput < 0 ? 8.8 : 4.6) * Math.min(1, mu / 0.85);
      // Mazda G-Vectoring Control Plus gently trims micro-torque on turn-in to load front axle slightly!
      const gvcPitch = carMode === 'fwd' && gvcOn && Math.abs(steerInput) > 15 ? -0.55 : 0;
      const targetAy = (steerInput / 100) * 8.2 * Math.min(1, mu / 0.85);

      // Compute Jerk (da/dt) from rapid pedal/steering transitions!
      p.prevAx = p.ax;
      p.prevAy = p.ay;
      p.ax += (targetAx + gvcPitch - p.ax) * Math.min(1, dt * 8.5);
      p.ay += (targetAy - p.ay) * Math.min(1, dt * 8.5);

      const jerkX = (p.ax - p.prevAx) / Math.max(0.008, dt);
      const jerkY = (p.ay - p.prevAy) / Math.max(0.008, dt);

      // Exact Weight Transfer Equations:
      // dW_long = (m * ax * h_CG) / L  ;  dW_lat = (m * ay * h_CG) / track
      const mass = 1350;
      const Wtotal = mass * g;
      const dWLong = (mass * p.ax * hCg) / wheelbaseM; // braking (ax < 0) increases front weight!
      const dWLat = (mass * p.ay * hCg) / trackM;

      const frontWeight = Math.max(Wtotal * 0.25, Math.min(Wtotal * 0.78, Wtotal * 0.52 - dWLong));
      const rearWeight = Wtotal - frontWeight;

      const frontRollFrac = frontRollPct / 100;
      const rearRollFrac = 1 - frontRollFrac;

      // Normal loads Fz on 4 corners (FL, FR, RL, RR)
      const fzFL = Math.max(800, frontWeight * 0.5 - dWLat * frontRollFrac);
      const fzFR = Math.max(800, frontWeight * 0.5 + dWLat * frontRollFrac);
      const fzRL = Math.max(800, rearWeight * 0.5 - dWLat * rearRollFrac);
      const fzRR = Math.max(800, rearWeight * 0.5 + dWLat * rearRollFrac);

      // Friction circle demand vs limit sqrt(Fx^2 + Fy^2) <= mu * Fz
      const fxDrive = pedalInput > 0 ? mass * p.ax : 0;
      const fxBrake = pedalInput < 0 ? mass * Math.abs(p.ax) : 0;

      const calcSat = (fz, isFront) => {
        const fx = isFront
          ? (carMode === 'fwd' ? fxDrive * 0.5 : 0) + fxBrake * 0.35
          : (carMode === 'rwd' ? fxDrive * 0.5 : 0) + fxBrake * 0.15;
        const fy = Math.abs(mass * p.ay) * (isFront ? 0.52 : 0.48);
        const demand = Math.hypot(fx, fy);
        const limit = mu * fz;
        return { fx, fy, demand, limit, ratio: demand / Math.max(1, limit) };
      };

      const sFL = calcSat(fzFL, true);
      const sFR = calcSat(fzFR, true);
      const sRL = calcSat(fzRL, false);
      const sRR = calcSat(fzRR, false);

      const frontSat = Math.max(sFL.ratio, sFR.ratio);
      const rearSat = Math.max(sRL.ratio, sRR.ratio);

      // Vehicle yaw / drift angle response (peak grip 4°–8°, oversteer >12° in RWD!)
      let targetYaw = (steerInput / 100) * 6;
      let behavior = 'Agarre óptimo (4°–8°)';
      if (rearSat > 1.0 && rearSat > frontSat) {
        targetYaw = Math.sign(steerInput || 1) * Math.min(34, 8 + (rearSat - 1) * 32);
        behavior = 'SOBREVIRAJE (Drift RWD)';
      } else if (frontSat > 1.0) {
        targetYaw = (steerInput / 100) * 3;
        behavior = 'SUBVIRAJE (Frente se abre)';
      } else if (Math.abs(steerInput) < 6) {
        behavior = 'Línea recta estable';
      }
      p.yawDeg += (targetYaw - p.yawDeg) * Math.min(1, dt * 6);

      // Dashboard Water Cup Sloshing Physics: static tilt (ay/g) + damped oscillator driven by JERK!
      const staticTilt = (p.ay / g) * 26;
      const jerkKick = (jerkY * 0.14 + Math.abs(jerkX) * 0.08 * Math.sign(p.ay || 1));
      const sloshAcc = -28 * (p.sloshAngle - staticTilt) - 4.2 * p.sloshVel + jerkKick;
      p.sloshVel += sloshAcc * dt;
      p.sloshAngle = Math.max(-42, Math.min(42, p.sloshAngle + p.sloshVel * dt));
      const spilledNow = Math.abs(p.sloshAngle) > 29;
      p.spilled = spilledNow;

      // Track smooth cornering mission completion
      if (Math.abs(steerInput) >= 35 && !spilledNow && Math.max(frontSat, rearSat) < 1.05) {
        p.smoothSec += dt;
        if (p.smoothSec > 2.2 && onMissionComplete) {
          onMissionComplete(`sim5-${missionId}`);
        }
      } else {
        p.smoothSec = Math.max(0, p.smoothSec - dt * 0.5);
      }

      // Skid marks trail when saturated
      const maxSat = Math.max(frontSat, rearSat);
      if (maxSat > 0.96) {
        p.skidTrail.push({ yaw: p.yawDeg, alpha: Math.min(0.85, (maxSat - 0.9) * 1.4) });
        if (p.skidTrail.length > 26) p.skidTrail.shift();
      } else if (p.skidTrail.length > 0) {
        p.skidTrail.shift();
      }

      engineAudio.updateEngine({
        rpm: 1600 + Math.abs(pedalInput) * 36,
        throttle: Math.max(0, pedalInput / 100),
        tireScrub: maxSat > 0.95 ? Math.min(1, (maxSat - 0.95) * 2.2) : 0,
      });

      // ==================== RENDER CANVAS ====================
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#0F1218';
        ctx.fillRect(0, 0, W, H);

        // Road surface backdrop on left 62%
        const roadW = 396;
        ctx.fillStyle = activeMission.mu < 0.6 ? '#14202C' : '#161A22';
        ctx.fillRect(14, 14, roadW, H - 28);
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.strokeRect(14, 14, roadW, H - 28);

        // Moving asphalt lane ticks
        const roadShift = (now * 0.16) % 44;
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 2;
        for (let ry = 20 + roadShift; ry < H - 24; ry += 44) {
          ctx.beginPath();
          ctx.moveTo(14 + roadW / 2, ry);
          ctx.lineTo(14 + roadW / 2, ry + 18);
          ctx.stroke();
        }

        // Skid marks under rear tires
        const carCx = 14 + roadW / 2;
        const carCy = H / 2 + 12;
        p.skidTrail.forEach((tr, i) => {
          const yPos = carCy + 56 + (p.skidTrail.length - i) * 5;
          if (yPos < H - 18) {
            ctx.fillStyle = `rgba(240, 78, 50, ${tr.alpha * 0.45})`;
            ctx.fillRect(carCx - 48 + tr.yaw * 0.7, yPos, 10, 5);
            ctx.fillRect(carCx + 38 + tr.yaw * 0.7, yPos, 10, 5);
          }
        });

        // Car Top-Down with Dynamic Yaw Angle + 4 LIVE FRICTION CIRCLES!
        ctx.save();
        ctx.translate(carCx, carCy);
        ctx.rotate((p.yawDeg * Math.PI) / 180);

        // Car body
        ctx.fillStyle = carMode === 'rwd' ? 'rgba(209, 190, 152, 0.2)' : 'rgba(75, 163, 223, 0.2)';
        ctx.strokeStyle = carMode === 'rwd' ? '#E0C79C' : '#4BA3DF';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-48, -96, 96, 192, 16);
        ctx.fill();
        ctx.stroke();

        // Windshield
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(-38, -44, 76, 32);

        // Draw 4 Wheels + Live Friction Circles (radius proportional to mu*Fz!)
        const corners = [
          { x: -56, y: -62, sat: sFL, fz: fzFL },
          { x: 56, y: -62, sat: sFR, fz: fzFR },
          { x: -56, y: 62, sat: sRL, fz: fzRL },
          { x: 56, y: 62, sat: sRR, fz: fzRR },
        ];

        corners.forEach((c) => {
          const rCircle = Math.max(14, Math.min(34, (c.sat.limit / 5000) * 28));
          const overLimit = c.sat.ratio > 1.0;

          // Tire rectangle
          ctx.fillStyle = '#242934';
          ctx.strokeStyle = overLimit ? '#F04E32' : '#9BA3B0';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(c.x - 9, c.y - 20, 18, 40, 4);
          ctx.fill();
          ctx.stroke();

          // Friction Circle around wheel
          ctx.beginPath();
          ctx.arc(c.x, c.y, rCircle, 0, Math.PI * 2);
          ctx.fillStyle = overLimit ? 'rgba(240, 78, 50, 0.24)' : 'rgba(90, 196, 141, 0.14)';
          ctx.fill();
          ctx.strokeStyle = overLimit ? '#F04E32' : '#5AC48D';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Force vector inside Friction Circle
          const vScale = rCircle / Math.max(1, c.sat.limit);
          const vx = (p.ay >= 0 ? 1 : -1) * c.sat.fy * vScale;
          const vy = (pedalInput >= 0 ? -1 : 1) * c.sat.fx * vScale;
          ctx.strokeStyle = overLimit ? '#FF7D63' : '#FFFDF9';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(c.x + Math.max(-rCircle * 1.25, Math.min(rCircle * 1.25, vx)), c.y + Math.max(-rCircle * 1.25, Math.min(rCircle * 1.25, vy)));
          ctx.stroke();
        });

        ctx.restore();

        // Road header badge
        ctx.fillStyle = '#F2EDE2';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText(
          `${carMode === 'rwd' ? 'VOLVO 245 RWD' : `MAZDA 3 FWD${gvcOn ? ' + GVC' : ''}`} · μ = ${mu.toFixed(2)}`,
          24,
          34,
        );
        ctx.fillStyle = maxSat > 1 ? '#F04E32' : '#5AC48D';
        ctx.fillText(`4 CÍRCULOS DE FRICCIÓN · GUIÑADA: ${p.yawDeg.toFixed(1)}°`, 24, H - 24);

        // ==================== RIGHT PANEL: DASHBOARD WATER CUP (INITIAL D PHYSICS!) ====================
        const cupX = 424;
        const cupW = W - cupX - 14;
        ctx.fillStyle = '#151922';
        ctx.strokeStyle = spilledNow ? '#F04E32' : 'rgba(255,255,255,0.16)';
        ctx.lineWidth = spilledNow ? 2.4 : 1.4;
        ctx.fillRect(cupX, 14, cupW, H - 28);
        ctx.strokeRect(cupX, 14, cupW, H - 28);

        const cupCx = cupX + cupW / 2;
        const cupCy = 178;

        ctx.fillStyle = '#E0A33A';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('VASO DE AGUA (a/g + JERK)', cupCx, 38);

        // Draw paper/glass cup clipped with sloshing water surface!
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cupCx - 54, cupCy - 72);
        ctx.lineTo(cupCx + 54, cupCy - 72);
        ctx.lineTo(cupCx + 40, cupCy + 68);
        ctx.lineTo(cupCx - 40, cupCy + 68);
        ctx.closePath();
        ctx.clip();

        // Water rotated by real static tilt + jerk sloshing!
        ctx.save();
        ctx.translate(cupCx, cupCy - 24);
        ctx.rotate((p.sloshAngle * Math.PI) / 180);
        ctx.fillStyle = spilledNow ? 'rgba(240, 78, 50, 0.72)' : 'rgba(75, 163, 223, 0.78)';
        ctx.fillRect(-120, 0, 240, 150);
        ctx.strokeStyle = '#B8E4FF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-120, 0);
        ctx.lineTo(120, 0);
        ctx.stroke();
        ctx.restore();
        ctx.restore();

        // Cup outline
        ctx.strokeStyle = '#E6E1D6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cupCx - 54, cupCy - 72);
        ctx.lineTo(cupCx + 54, cupCy - 72);
        ctx.lineTo(cupCx + 40, cupCy + 68);
        ctx.lineTo(cupCx - 40, cupCy + 68);
        ctx.closePath();
        ctx.stroke();

        // Spill drops outside cup rim
        if (spilledNow) {
          ctx.fillStyle = '#6ED2FF';
          const side = p.sloshAngle >= 0 ? 1 : -1;
          ctx.beginPath();
          ctx.arc(cupCx + side * 66, cupCy - 52, 5, 0, Math.PI * 2);
          ctx.arc(cupCx + side * 74, cupCy - 30, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = spilledNow ? '#FF7D63' : '#5AC48D';
        ctx.font = '700 11.5px "JetBrains Mono", monospace';
        ctx.fillText(spilledNow ? '¡AGUA DERRAMADA!' : 'AGUA INTACTA ✓', cupCx, cupCy + 98);

        ctx.fillStyle = '#9BA3B0';
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillText(`LAT: ${(p.ay / g).toFixed(2)} G · LONG: ${(p.ax / g).toFixed(2)} G`, cupCx, cupCy + 122);
        ctx.fillText(`CARGA DELANTERA: ${Math.round((frontWeight / Wtotal) * 100)} %`, cupCx, cupCy + 140);
        ctx.fillText(`DERIVA ÓPTIMA GRIP: 4°–8°`, cupCx, cupCy + 158);
        ctx.textAlign = 'left';
      }

      uiAcc += dt;
      if (uiAcc > 0.08) {
        uiAcc = 0;
        setHud({
          frontLoadPct: Math.round((frontWeight / Wtotal) * 100),
          outerLoadPct: Math.round(((fzFR + fzRR) / Wtotal) * 100),
          yawDeg: p.yawDeg.toFixed(1),
          cupStatus: spilledNow ? 'Derramado' : 'Estable ✓',
          behavior,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      engineAudio.silence();
    };
  }, [steerInput, pedalInput, carMode, gvcOn, hCg, trackM, wheelbaseM, frontRollPct, activeMission, isVisible, missionId, onMissionComplete]);

  return (
    <div className="sim-panel">
      <div className="sim-canvas-stage">
        <canvas ref={canvasRef} width={640} height={420} aria-label="Simulador de transferencia de pesos, círculos de fricción y vaso de agua en el tablero" />

        <div className="sim-telemetry-bar">
          <div className="telemetry-box">
            <small>Peso Eje Delantero</small>
            <strong>{hud.frontLoadPct} %</strong>
          </div>
          <div className="telemetry-box">
            <small>Dinámica activa</small>
            <strong style={{ color: hud.behavior.includes('SOBRE') ? '#F04E32' : '#5AC48D', fontSize: '0.8rem' }}>{hud.behavior}</strong>
          </div>
          <div className="telemetry-box">
            <small>Guiñada (Yaw)</small>
            <strong>{hud.yawDeg}°</strong>
          </div>
          <div className="telemetry-box">
            <small>Vaso de Agua</small>
            <strong style={{ color: hud.cupStatus.includes('Derram') ? '#F04E32' : '#6ED2FF' }}>{hud.cupStatus}</strong>
          </div>
        </div>
      </div>

      <div className="sim-controls-col">
        <div>
          <span className="dossier-block-label">Simulador 05 · Transferencia de Pesos y Touge Real</span>
          <h3>Círculo de fricción y física del Vaso de Agua</h3>
          <p className="dossier-text" style={{ fontSize: '0.8rem', marginTop: 4 }}>
            <strong>Touge:</strong> camino sinuoso de montaña. <strong>Drift:</strong> sobreviraje sostenido en circuito cerrado controlando transferencia de peso.
          </p>
        </div>

        <div className="control-group">
          <div className="control-label-row"><span>Misión de pista / seguridad</span></div>
          <div className="segmented-bar">
            {MISSIONS.map((m) => (
              <button key={m.id} type="button" className={`seg-btn ${missionId === m.id ? 'active' : ''}`} onClick={() => setMissionId(m.id)}>
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <div className="control-label-row"><span>Vehículo</span></div>
          <div className="segmented-bar">
            <button type="button" className={`seg-btn ${carMode === 'rwd' ? 'active' : ''}`} onClick={() => setCarMode('rwd')}>
              Volvo 245 (RWD)
            </button>
            <button type="button" className={`seg-btn ${carMode === 'fwd' ? 'active' : ''}`} onClick={() => setCarMode('fwd')}>
              Mazda 3 (FWD)
            </button>
            {carMode === 'fwd' && (
              <button type="button" className={`seg-btn ${gvcOn ? 'active' : ''}`} onClick={() => setGvcOn((v) => !v)}>
                G-Vectoring: {gvcOn ? 'ON' : 'OFF'}
              </button>
            )}
          </div>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Volante (muévelo suave para bajar el Jerk)</span>
            <span>{steerInput === 0 ? 'Recto' : steerInput > 0 ? `Der ${steerInput} %` : `Izq ${Math.abs(steerInput)} %`}</span>
          </div>
          <input type="range" min={-100} max={100} step={2} value={steerInput} onChange={(e) => setSteerInput(Number(e.target.value))} />
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Pedales: Freno (–) ↔ Acelerador (+)</span>
            <span>{pedalInput === 0 ? 'Neutro' : pedalInput < 0 ? `Freno ${Math.abs(pedalInput)} %` : `Gas ${pedalInput} %`}</span>
          </div>
          <input type="range" min={-100} max={100} step={5} value={pedalInput} onChange={(e) => setPedalInput(Number(e.target.value))} />
        </div>

        {engMode && (
          <div className="eng-drawer">
            <h4 className="dossier-block-label">Modo Ingeniería · Geometría de Chasis (ΔW = m · a · h_CG / L)</h4>
            <div className="control-group" style={{ gap: 4 }}>
              <div className="control-label-row"><span>Altura CG (h_CG)</span><span>{hCg.toFixed(2)} m</span></div>
              <input type="range" min={0.38} max={0.75} step={0.02} value={hCg} onChange={(e) => setHCg(Number(e.target.value))} />
              <div className="control-label-row"><span>Trocha (track) / Batalla (L)</span><span>{trackM.toFixed(2)} m / {wheelbaseM.toFixed(2)} m</span></div>
              <input type="range" min={1.3} max={1.65} step={0.02} value={trackM} onChange={(e) => setTrackM(Number(e.target.value))} />
              <div className="control-label-row"><span>Rigidez lateral delantera (sub ↔ sobreviraje)</span><span>{frontRollPct} %</span></div>
              <input type="range" min={40} max={70} step={2} value={frontRollPct} onChange={(e) => setFrontRollPct(Number(e.target.value))} />
            </div>
          </div>
        )}

        <div className="phase-explain-box">
          <strong>{activeMission.label}</strong>
          <p>{activeMission.desc}</p>
        </div>

        <div className="myth-reality-box">
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldAlert size={14} /> Mito del Anime vs. Física Real (solo simulador / circuito cerrado)
          </strong>
          <p>
            <strong>Real:</strong> el <em>vaso de agua</em> ilustra la suavidad de transferencia de pesos (bajar el <em>jerk</em> evita sobrecargar un neumático).{' '}
            <strong>Ficción:</strong> derrapar a 30° casi nunca es más rápido que trazar al límite de agarre (deriva óptima <strong>4°–8°</strong>); el <em>gutter hook</em> en calle revienta llantas y rótulas; y maniobras como invadir carril o apagar luces son mortales e ilegales.
          </p>
        </div>
      </div>
    </div>
  );
}
