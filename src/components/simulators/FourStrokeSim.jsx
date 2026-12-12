import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { engineAudio } from '../../utils/engineAudio';

const STROKES = [
  {
    id: 'admision',
    name: '1. Admisión',
    range: [0, 180],
    color: '#4BA3DF',
    desc: 'El pistón baja aspirando carga fresca. En el Volvo 240 entra mezcla aire-gasolina desde el carburador; en el Mazda 3 entra aire puro y a baja carga puede retrasar el cierre (ciclo Miller).',
  },
  {
    id: 'compresion',
    name: '2. Compresión',
    range: [180, 360],
    color: '#E0A33A',
    desc: 'Válvulas cerradas: la presión sube siguiendo compresión politrópica. La chispa SIEMPRE salta ANTES del PMS (APMS, 325°–350°) para compensar el tiempo de propagación de llama.',
  },
  {
    id: 'explosion',
    name: '3. Combustión / Expansión',
    range: [360, 540],
    color: '#F04E32',
    desc: 'La combustión (curva de Wiebe) alcanza su pico máximo de presión ~10°–15° DESPUÉS del PMS (370°–375°), empujando el pistón con fuerza útil hacia abajo.',
  },
  {
    id: 'escape',
    name: '4. Escape',
    range: [540, 720],
    color: '#9BA3B0',
    desc: 'Se abre la válvula de escape y el pistón barre los gases hacia el múltiple (4-2-1 en Skyactiv-G) y la Sonda Lambda O₂.',
  },
];

function getStrokeInfo(deg) {
  const norm = ((deg % 720) + 720) % 720;
  if (norm < 180) return STROKES[0];
  if (norm < 360) return STROKES[1];
  if (norm < 540) return STROKES[2];
  return STROKES[3];
}

// Dynamic spark timing BTDC (advances from ~10° at idle to ~34° at 6000 RPM)
function getSparkDeg(rpm) {
  const advance = 10 + ((Math.max(600, Math.min(6000, rpm)) - 600) / 5400) * 24;
  return 360 - advance;
}

// Continuous crank-slider volume & polytropic + Wiebe thermodynamics (zero discontinuities!)
function computeThermo(deg, rpm, load, fuelMode) {
  const norm = ((deg % 720) + 720) % 720;
  const rad = (norm * Math.PI) / 180;
  const cr = fuelMode === 'volvo' ? 9.3 : 13.0;
  const dispCc = fuelMode === 'volvo' ? 532 : 499; // per cylinder (2127cc / 1998cc)
  const strokeMm = fuelMode === 'volvo' ? 80 : 91.2;
  const rodRatio = 3.4;

  // Exact piston displacement ratio s in [0 (TDC), 1 (BDC)]
  const s = 0.5 * (1 - Math.cos(rad) + rodRatio - Math.sqrt(rodRatio * rodRatio - Math.sin(rad) * Math.sin(rad)));
  const vc = dispCc / (cr - 1);
  const vInst = vc + s * dispCc;
  const vMax = vc + dispCc;

  const sparkDeg = getSparkDeg(rpm);
  const nPoly = 1.32;
  const pIntake = 0.42 + 0.56 * load; // manifold pressure (bar)
  const pAtm = 1.02;

  // Wiebe combustion burn fraction xb(theta) starting at sparkDeg, duration ~44°
  const burnDur = 44;
  let xb = 0;
  if (norm >= sparkDeg && norm < 540) {
    const u = Math.min(1, (norm - sparkDeg) / burnDur);
    xb = 1 - Math.exp(-5 * Math.pow(u, 3));
  }

  let pressure = pIntake;
  let tempC = 65;

  if (norm < 180) {
    // Intake smooth transition from residual exhaust pressure
    const blend = Math.min(1, norm / 28);
    pressure = pAtm * (1 - blend) + pIntake * blend;
    tempC = 190 * (1 - blend) + 72 * blend;
  } else if (norm < 540) {
    // Compression + Wiebe heat release + Expansion (100% continuous across 360°!)
    const pMotor = pIntake * Math.pow(vMax / vInst, nPoly);
    const maxCombBoost = (fuelMode === 'volvo' ? 37 : 54) * (0.48 + 0.52 * load);
    // Heat release concentrated around ~372° then expands smoothly with (vc/vInst)^nPoly
    const combPressure = maxCombBoost * xb * Math.pow(vc / vInst, 1.15);
    pressure = pMotor + combPressure;

    const tMotor = (72 + 273) * Math.pow(vMax / vInst, nPoly - 1) - 273;
    const tComb = (fuelMode === 'volvo' ? 1480 : 1620) * xb * Math.pow(vc / vInst, 0.32) * (0.65 + 0.35 * load);
    tempC = tMotor + tComb;

    // Exhaust blowdown smooth ramp 515° -> 540°
    if (norm > 515) {
      const b = (norm - 515) / 25;
      pressure = pressure * (1 - b) + 1.25 * b;
      tempC = tempC * (1 - b) + 520 * b;
    }
  } else {
    // Exhaust stroke smooth decay
    const t = (norm - 540) / 180;
    pressure = 1.25 - 0.18 * t;
    tempC = 520 - 110 * t;
  }

  return {
    deg: Math.round(norm),
    stroke: getStrokeInfo(norm),
    sparkDeg: Math.round(sparkDeg),
    advanceDeg: Math.round(360 - sparkDeg),
    volumeCc: Math.round(vInst),
    pistonMm: (s * strokeMm).toFixed(1),
    pressure: pressure.toFixed(1),
    temp: Math.round(tempC),
  };
}

// Torque curve helper (N·m) for Engineering Mode Torque vs Power chart
function engineTorqueNm(rpm, mode) {
  const x = (rpm - 1000) / 5000;
  if (mode === 'volvo') {
    // Volvo B21A: ~170 N·m peak around 3000 RPM, ~107 HP @ 5250 RPM
    return Math.max(85, 170 * (0.78 + 0.44 * Math.sin(Math.min(1, x) * Math.PI * 0.88)) * (rpm > 5200 ? 1 - (rpm - 5200) / 3600 : 1));
  }
  // Mazda 3 Skyactiv-G 2.0: ~213 N·m peak @ 4000 RPM, ~155 HP @ 6000 RPM
  return Math.max(115, 213 * (0.74 + 0.36 * Math.sin(Math.min(1, x) * Math.PI * 0.94)) * (rpm > 5900 ? 1 - (rpm - 5900) / 2600 : 1));
}

export default function FourStrokeSim({ engMode, isVisible, onMissionComplete }) {
  const canvasRef = useRef(null);
  const angleRef = useRef(340);
  const [rpm, setRpm] = useState(1800);
  const [load, setLoad] = useState(0.75);
  const [playing, setPlaying] = useState(true);
  const [manualDeg, setManualDeg] = useState(340);
  const [fuelMode, setFuelMode] = useState('volvo');
  const [telemetry, setTelemetry] = useState(() => computeThermo(340, 1800, 0.75, 'volvo'));

  // Recalculate telemetry immediately whenever paused controls change!
  useEffect(() => {
    if (!playing) {
      angleRef.current = manualDeg;
      setTelemetry(computeThermo(manualDeg, rpm, load, fuelMode));
    }
  }, [playing, manualDeg, rpm, load, fuelMode]);

  useEffect(() => {
    if (!isVisible) return undefined;
    let rafId;
    let lastTime = performance.now();
    let uiTick = 0;

    const draw = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (playing) {
        const degPerSec = 55 + (rpm / 6000) * 560;
        angleRef.current = (angleRef.current + degPerSec * dt) % 720;
        engineAudio.updateEngine({ rpm, throttle: load, electric: false, tireScrub: 0 });
      } else {
        engineAudio.silence();
      }

      const deg = angleRef.current;
      const rad = (deg * Math.PI) / 180;
      const thermo = computeThermo(deg, rpm, load, fuelMode);
      const sparkDeg = thermo.sparkDeg;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#0F1218';
        ctx.fillRect(0, 0, W, H);

        // Engineering Grid
        ctx.strokeStyle = 'rgba(255,255,255,0.045)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < W; gx += 28) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, H);
          ctx.stroke();
        }
        for (let gy = 0; gy < H; gy += 28) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(W, gy);
          ctx.stroke();
        }

        const cx = W * 0.5;
        const crankY = H * 0.75;
        const crankR = 52;
        const rodL = 132;
        const boreW = 148;
        const cylTop = H * 0.22;

        const crankPinX = cx + Math.sin(rad) * crankR;
        const crankPinY = crankY - Math.cos(rad) * crankR;
        const dx = crankPinX - cx;
        const pinY = crankPinY - Math.sqrt(Math.max(1, rodL * rodL - dx * dx));
        const pistonTopY = pinY - 34;
        const pistonH = 56;

        // Valve lift: Skyactiv-G low-load Miller extends intake closing to ~212°
        const intakeClose = fuelMode === 'mazda' && load < 0.55 ? 212 : 185;
        const intakeLift = deg < intakeClose ? Math.sin((deg / intakeClose) * Math.PI) * 18 : 0;
        // Slight valve overlap around 710°–12°
        const exhaustLift = deg >= 535 ? Math.sin(((deg - 535) / 190) * Math.PI) * 18 : 0;

        // Intake & Exhaust Ports
        ctx.fillStyle = '#1B212C';
        ctx.beginPath();
        ctx.roundRect(cx - boreW / 2 - 124, cylTop - 32, 134, 34, 6);
        ctx.fill();
        ctx.strokeStyle = '#3B4659';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(cx + boreW / 2 - 10, cylTop - 32, 134, 34, 6);
        ctx.fill();
        ctx.stroke();

        // Fuel Delivery: Carburetor vs Direct Injection
        if (fuelMode === 'volvo') {
          ctx.fillStyle = '#C9A25B';
          ctx.fillRect(cx - boreW / 2 - 86, cylTop - 56, 36, 26);
          ctx.strokeStyle = '#F2E5C6';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(cx - boreW / 2 - 86, cylTop - 56, 36, 26);
          ctx.fillStyle = '#F2E5C6';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText('CARBURADOR', cx - boreW / 2 - 114, cylTop + 20);
          if (deg < 185) {
            ctx.fillStyle = 'rgba(75, 163, 223, 0.85)';
            for (let i = 0; i < 6; i++) {
              const p = ((deg / 185) * 1.4 + i * 0.17) % 1;
              ctx.beginPath();
              ctx.arc(cx - boreW / 2 - 82 + p * 112, cylTop - 16 + Math.sin(p * 8) * 4, 3.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else {
          ctx.save();
          ctx.translate(cx - 56, cylTop - 44);
          ctx.rotate(0.55);
          ctx.fillStyle = '#D9381E';
          ctx.fillRect(-7, 0, 14, 42);
          ctx.fillStyle = '#CFD6E0';
          ctx.fillRect(-4, 40, 8, 10);
          ctx.restore();
          ctx.fillStyle = '#FF8B73';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText('GDI ~200 BAR', cx - boreW / 2 - 116, cylTop + 20);

          if (deg > 215 && deg < 335) {
            const sprayGrad = ctx.createRadialGradient(cx - 32, cylTop + 8, 2, cx - 8, cylTop + 34, 48);
            sprayGrad.addColorStop(0, 'rgba(255, 195, 70, 0.95)');
            sprayGrad.addColorStop(1, 'rgba(255, 120, 40, 0)');
            ctx.fillStyle = sprayGrad;
            ctx.beginPath();
            ctx.moveTo(cx - 34, cylTop + 4);
            ctx.lineTo(cx + 16, cylTop + 42);
            ctx.lineTo(cx - 12, cylTop + 56);
            ctx.closePath();
            ctx.fill();
          }
        }

        // Combustion chamber fluid fill driven by real pressure
        const pRatio = Math.min(1, Number(thermo.pressure) / (fuelMode === 'volvo' ? 52 : 80));
        let chamberColor = 'rgba(75, 163, 223, 0.28)';
        if (deg < 180) {
          chamberColor = `rgba(75, 163, 223, ${0.18 + (deg / 180) * 0.34})`;
        } else if (deg < sparkDeg) {
          const t = (deg - 180) / Math.max(1, sparkDeg - 180);
          chamberColor = `rgba(${Math.round(75 + t * 175)}, ${Math.round(163 - t * 20)}, ${Math.round(223 - t * 180)}, ${0.28 + t * 0.44})`;
        } else if (deg < 540) {
          chamberColor = `rgba(240, ${Math.round(140 - pRatio * 80)}, 42, ${0.2 + pRatio * 0.72})`;
        } else {
          chamberColor = `rgba(148, 156, 168, ${0.42 * (1 - ((deg - 540) / 180) * 0.55)})`;
        }
        ctx.fillStyle = chamberColor;
        ctx.fillRect(cx - boreW / 2 + 4, cylTop, boreW - 8, Math.max(8, pistonTopY - cylTop));

        // Exhaust gas stream
        if (deg >= 535) {
          ctx.fillStyle = 'rgba(180, 186, 196, 0.55)';
          for (let i = 0; i < 6; i++) {
            const p = (((deg - 535) / 185) * 1.4 + i * 0.17) % 1;
            ctx.beginPath();
            ctx.arc(cx + boreW / 2 - 6 + p * 118, cylTop - 16 + Math.cos(p * 7) * 4, 4.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Cylinder block walls
        const wallW = 16;
        ctx.fillStyle = '#363C47';
        ctx.fillRect(cx - boreW / 2 - wallW, cylTop, wallW, crankY - cylTop - 16);
        ctx.fillRect(cx + boreW / 2, cylTop, wallW, crankY - cylTop - 16);
        ctx.fillStyle = fuelMode === 'volvo' ? '#D9381E' : '#5E6878';
        ctx.fillRect(cx - boreW / 2 - wallW - 5, cylTop + 18, 5, crankY - cylTop - 42);
        ctx.fillRect(cx + boreW / 2 + wallW, cylTop + 18, 5, crankY - cylTop - 42);

        // Cylinder head top cap
        ctx.fillStyle = '#4B5361';
        ctx.fillRect(cx - boreW / 2 - wallW, cylTop - 12, boreW + wallW * 2, 12);

        // Spark Plug
        ctx.fillStyle = '#ECE7DA';
        ctx.fillRect(cx - 7, cylTop - 52, 14, 34);
        ctx.fillStyle = '#9BA3B0';
        ctx.fillRect(cx - 9, cylTop - 22, 18, 12);
        ctx.fillStyle = '#D7DCE4';
        ctx.fillRect(cx - 3, cylTop - 10, 6, 12);

        // BTDC SPARK FLASH right at sparkDeg (325°–350° BEFORE TDC!)
        if (deg >= sparkDeg - 4 && deg <= sparkDeg + 22) {
          const sparkAlpha = 1 - Math.abs(deg - sparkDeg) / 22;
          const grad = ctx.createRadialGradient(cx, cylTop + 8, 2, cx, cylTop + 12, 46);
          grad.addColorStop(0, `rgba(255, 255, 255, ${Math.max(0, sparkAlpha)})`);
          grad.addColorStop(0.35, `rgba(110, 210, 255, ${Math.max(0, sparkAlpha * 0.92)})`);
          grad.addColorStop(1, 'rgba(240, 78, 50, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cylTop + 12, 46, 0, Math.PI * 2);
          ctx.fill();
        }

        // Intake & Exhaust Valves
        const drawValve = (vx, lift, openColor) => {
          ctx.strokeStyle = '#D2D8E0';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(vx, cylTop - 54 + lift);
          ctx.lineTo(vx, cylTop + 2 + lift);
          ctx.stroke();
          ctx.fillStyle = lift > 1 ? openColor : '#CFD6E0';
          ctx.beginPath();
          ctx.moveTo(vx - 16, cylTop + 2 + lift);
          ctx.lineTo(vx + 16, cylTop + 2 + lift);
          ctx.lineTo(vx + 11, cylTop - 3 + lift);
          ctx.lineTo(vx - 11, cylTop - 3 + lift);
          ctx.closePath();
          ctx.fill();
        };
        drawValve(cx - 40, intakeLift, '#4BA3DF');
        drawValve(cx + 40, exhaustLift, '#E0A33A');

        // Crankcase & Crankshaft
        ctx.strokeStyle = '#2B313C';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, crankY, crankR + 26, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, crankY);
        ctx.rotate(rad);
        ctx.fillStyle = '#4B5260';
        ctx.beginPath();
        ctx.arc(0, 14, 33, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#757E8F';
        ctx.beginPath();
        ctx.roundRect(-10, -crankR - 8, 20, crankR + 22, 8);
        ctx.fill();
        ctx.restore();

        // Connecting Rod
        ctx.strokeStyle = '#B8C0CC';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, pinY);
        ctx.lineTo(crankPinX, crankPinY);
        ctx.stroke();
        ctx.strokeStyle = '#535B69';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, pinY);
        ctx.lineTo(crankPinX, crankPinY);
        ctx.stroke();

        ctx.fillStyle = '#D9381E';
        ctx.beginPath();
        ctx.arc(crankPinX, crankPinY, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E5E1D8';
        ctx.beginPath();
        ctx.arc(cx, crankY, 10, 0, Math.PI * 2);
        ctx.fill();

        // Piston & Compression Rings
        const pGrad = ctx.createLinearGradient(cx - boreW / 2, 0, cx + boreW / 2, 0);
        pGrad.addColorStop(0, '#8A93A2');
        pGrad.addColorStop(0.45, '#E4E8EE');
        pGrad.addColorStop(1, '#798291');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.roundRect(cx - boreW / 2 + 6, pistonTopY, boreW - 12, pistonH, 4);
        ctx.fill();
        ctx.strokeStyle = '#1E222B';
        ctx.lineWidth = 2.2;
        for (let r = 0; r < 3; r++) {
          ctx.beginPath();
          ctx.moveTo(cx - boreW / 2 + 7, pistonTopY + 10 + r * 6);
          ctx.lineTo(cx + boreW / 2 - 7, pistonTopY + 10 + r * 6);
          ctx.stroke();
        }
        ctx.fillStyle = '#333945';
        ctx.beginPath();
        ctx.arc(cx, pinY, 8.5, 0, Math.PI * 2);
        ctx.fill();

        // Labels
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#4BA3DF';
        ctx.fillText('ADMISIÓN →', cx - boreW / 2 - 114, cylTop - 12);
        ctx.fillStyle = '#E0A33A';
        ctx.fillText('ESCAPE →', cx + boreW / 2 + 24, cylTop - 12);

        // Top Left & Right HUD Badges
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(14, 14, 212, 26);
        ctx.fillStyle = '#E8E3D8';
        ctx.font = '600 10.5px "JetBrains Mono", monospace';
        ctx.fillText(
          fuelMode === 'volvo' ? 'VOLVO B21 · 9,3:1 · CARBURADOR' : 'MAZDA SKYACTIV-G · 13,0:1 · GDI',
          22,
          31,
        );

        ctx.fillStyle = thermo.stroke.color;
        ctx.fillRect(W - 188, 14, 174, 26);
        ctx.fillStyle = '#FFFDF9';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText(thermo.stroke.name.toUpperCase(), W - 178, 31);

        // Spark advance callout
        ctx.fillStyle = '#6ED2FF';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(`CHISPA APMS: ${thermo.advanceDeg}° ANTES DEL PMS (${thermo.sparkDeg}°)`, 16, H - 30);

        // Bottom Physical Units (mm & cm³, NO pixels!)
        ctx.fillStyle = '#8F98A8';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(`CARRERA PISTÓN: ${thermo.pistonMm} mm · VOLUMEN INSTANTÁNEO: ${thermo.volumeCc} cm³`, 16, H - 12);
      }

      uiTick += dt;
      if (uiTick > 0.065) {
        uiTick = 0;
        setTelemetry(thermo);
        if (playing) setManualDeg(Math.round(deg));
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      engineAudio.silence();
    };
  }, [rpm, load, playing, fuelMode, isVisible]);

  const jumpToStroke = (startDeg) => {
    setPlaying(false);
    const target = startDeg === 180 ? getSparkDeg(rpm) : startDeg + 55;
    angleRef.current = target;
    setManualDeg(Math.round(target));
    setTelemetry(computeThermo(target, rpm, load, fuelMode));
  };

  // Precomputed Torque vs Power curve points for Engineering Mode SVG
  const dynoCurves = useMemo(() => {
    const pts = [];
    for (let r = 1000; r <= 6500; r += 250) {
      const tNm = engineTorqueNm(r, fuelMode);
      const tLbFt = tNm * 0.73756;
      const hp = (tLbFt * r) / 5252;
      const kw = (tNm * r) / 9549;
      pts.push({ r, tNm, tLbFt, hp, kw });
    }
    return pts;
  }, [fuelMode]);

  return (
    <div className="sim-panel">
      <div className="sim-canvas-stage">
        <canvas ref={canvasRef} width={640} height={430} aria-label="Simulador termodinámico del ciclo Otto de 4 tiempos" />

        <div className="sim-telemetry-bar">
          <div className="telemetry-box">
            <small>Fase / Ángulo</small>
            <strong style={{ color: telemetry.stroke.color }}>{telemetry.deg}° / 720°</strong>
          </div>
          <div className="telemetry-box">
            <small>Avance chispa</small>
            <strong style={{ color: '#6ED2FF' }}>{telemetry.advanceDeg}° APMS</strong>
          </div>
          <div className="telemetry-box">
            <small>Presión (Wiebe)</small>
            <strong>{telemetry.pressure} bar</strong>
          </div>
          <div className="telemetry-box">
            <small>Temp. / Volumen</small>
            <strong>
              {telemetry.temp} °C · {telemetry.volumeCc} cc
            </strong>
          </div>
        </div>
      </div>

      <div className="sim-controls-col">
        <div>
          <span className="dossier-block-label">Simulador 01 · Termodinámica Real (Wiebe)</span>
          <h3>Cómo respira, adelanta chispa y explota un cilindro</h3>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Motor de laboratorio</span>
          </div>
          <div className="segmented-bar">
            <button
              type="button"
              className={`seg-btn ${fuelMode === 'volvo' ? 'active' : ''}`}
              onClick={() => setFuelMode('volvo')}
            >
              Volvo 240 · Carburador (9,3:1)
            </button>
            <button
              type="button"
              className={`seg-btn ${fuelMode === 'mazda' ? 'active' : ''}`}
              onClick={() => {
                setFuelMode('mazda');
                if (onMissionComplete) onMissionComplete('sim1-mazda');
              }}
            >
              Mazda 3 · Skyactiv-G (13:1)
            </button>
          </div>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Régimen del motor (adelanta chispa APMS)</span>
            <span>{rpm.toLocaleString('es-419')} RPM</span>
          </div>
          <input
            type="range"
            min={600}
            max={6000}
            step={100}
            value={rpm}
            onChange={(e) => setRpm(Number(e.target.value))}
          />
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Carga / Acelerador (varía presión y ciclo Miller)</span>
            <span>{Math.round(load * 100)} %</span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            step={5}
            value={Math.round(load * 100)}
            onChange={(e) => setLoad(Number(e.target.value) / 100)}
          />
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Inspección paso a paso (0°–720° · paso 1°)</span>
            <span>{playing ? 'En marcha' : `Pausado en ${manualDeg}°`}</span>
          </div>
          <div className="segmented-bar">
            <button type="button" className="seg-btn" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={13} style={{ verticalAlign: 'middle' }} /> : <Play size={13} style={{ verticalAlign: 'middle' }} />}{' '}
              {playing ? 'Pausar' : 'Reanudar'}
            </button>
            {STROKES.map((st) => (
              <button
                key={st.id}
                type="button"
                className={`seg-btn ${telemetry.stroke.id === st.id ? 'active' : ''}`}
                onClick={() => jumpToStroke(st.range[0])}
              >
                {st.name.split('. ')[1].split(' ')[0]}
              </button>
            ))}
          </div>
          {!playing && (
            <input
              type="range"
              min={0}
              max={719}
              step={1}
              value={manualDeg}
              onChange={(e) => setManualDeg(Number(e.target.value))}
              aria-label="Ángulo exacto del cigüeñal grado a grado"
            />
          )}
        </div>

        <div className="phase-explain-box" style={{ borderLeftColor: telemetry.stroke.color }}>
          <strong>{telemetry.stroke.name}</strong>
          <p>{telemetry.stroke.desc}</p>
        </div>

        {engMode && (
          <div className="eng-drawer">
            <h4 className="dossier-block-label">Modo Ingeniería · Curva Torque vs. Potencia (cruce 5.252 RPM) &amp; Miller</h4>
            <svg viewBox="0 0 360 132" width="100%" className="mini-dyno-svg" aria-label="Curva de Torque y Potencia con cruce exacto a 5252 RPM">
              <rect width="360" height="132" fill="#0E1117" rx="4" />
              {/* 5252 RPM Crossover Line */}
              {(() => {
                const xCross = 28 + ((5252 - 1000) / 5500) * 316;
                return (
                  <g>
                    <line x1={xCross} y1="12" x2={xCross} y2="112" stroke="#E0A33A" strokeWidth="1.2" strokeDasharray="3 3" />
                    <text x={xCross - 4} y="22" textAnchor="end" fill="#E0A33A" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                      5.252 RPM
                    </text>
                  </g>
                );
              })()}
              {/* Torque lb-ft polyline */}
              <polyline
                fill="none"
                stroke="#4BA3DF"
                strokeWidth="2.2"
                points={dynoCurves
                  .map((p) => {
                    const x = 28 + ((p.r - 1000) / 5500) * 316;
                    const y = 112 - (p.tLbFt / 200) * 92;
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ')}
              />
              {/* Power HP polyline */}
              <polyline
                fill="none"
                stroke="#F04E32"
                strokeWidth="2.2"
                points={dynoCurves
                  .map((p) => {
                    const x = 28 + ((p.r - 1000) / 5500) * 316;
                    const y = 112 - (p.hp / 200) * 92;
                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                  })
                  .join(' ')}
              />
              <text x="32" y="125" fill="#4BA3DF" fontSize="8.5" fontFamily="JetBrains Mono, monospace">■ TORQUE (lb·ft)</text>
              <text x="148" y="125" fill="#F04E32" fontSize="8.5" fontFamily="JetBrains Mono, monospace">■ POTENCIA (HP)</text>
              <text x="274" y="125" fill="#8F98A8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">1k → 6,5k RPM</text>
            </svg>
            <p className="dossier-text" style={{ fontSize: '0.79rem', marginTop: 6 }}>
              <strong>Cruce de válvulas (~720°/0°) vs. Ciclo Miller (~180°–220°):</strong> el cruce ocurre en PMS al final del escape para barrer gases; el <strong>cierre tardío de admisión (Miller)</strong> en el Skyactiv-G a baja carga deja abierta la admisión tras el PMI reduciendo compresión efectiva sin detonación, sumado al enfriamiento por evaporación GDI y al múltiple 4-2-1.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
