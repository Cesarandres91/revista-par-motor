import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { engineAudio } from '../../utils/engineAudio';

const ARCHS = {
  rwd: {
    label: 'Volvo 240 · RWD',
    title: 'Volvo 245 · Caja Manual M46 (5V · RWD)',
    finalDrive: 3.73,
    tireRadiusM: 0.308, // 185/70 R14
    massKg: 1360,
    cdA: 0.86,
    redline: 6000,
    gears: [
      { id: 'N', label: 'N', ratio: 0 },
      { id: '1', label: '1ª', ratio: 3.71 },
      { id: '2', label: '2ª', ratio: 2.16 },
      { id: '3', label: '3ª', ratio: 1.37 },
      { id: '4', label: '4ª', ratio: 1.0 },
      { id: '5', label: '5ª', ratio: 0.8 },
    ],
    torqueAtRpm: (rpm) => 170 * (0.72 + 0.36 * Math.sin(Math.min(1, Math.max(0, (rpm - 800) / 5200)) * Math.PI * 0.9)),
    insight:
      'Motor longitudinal, cardán y eje trasero. En 1ª y 2ª multiplica el par para subir pendientes de 12 % o romper tracción controlada atrás; si metes 4ª o 5ª en cuesta, el par cae por debajo de la gravedad y el motor se cala.',
  },
  fwd: {
    label: 'Mazda 3 · FWD (6V)',
    title: 'Mazda 3 Core 2.0 · Skyactiv-MT (6V · FWD)',
    finalDrive: 4.105,
    tireRadiusM: 0.326, // 205/60 R16
    massKg: 1340,
    cdA: 0.62,
    redline: 6500,
    gears: [
      { id: 'N', label: 'N', ratio: 0 },
      { id: '1', label: '1ª', ratio: 3.36 },
      { id: '2', label: '2ª', ratio: 1.95 },
      { id: '3', label: '3ª', ratio: 1.3 },
      { id: '4', label: '4ª', ratio: 1.03 },
      { id: '5', label: '5ª', ratio: 0.84 },
      { id: '6', label: '6ª', ratio: 0.68 },
    ],
    torqueAtRpm: (rpm) => 213 * (0.7 + 0.38 * Math.sin(Math.min(1, Math.max(0, (rpm - 800) / 5700)) * Math.PI * 0.94)),
    insight:
      'Relaciones reales Skyactiv-MT de 6 velocidades + mejor aerodinámica (CdA 0,62). La 6ª sobremarcha (0,68) relaja las RPM en autopista reduciendo ruido y consumo.',
  },
  ev: {
    label: 'Eléctrico / Robot',
    title: 'Tren Eléctrico Brushless (BLDC)',
    finalDrive: 8.5,
    tireRadiusM: 0.326,
    massKg: 1580,
    cdA: 0.58,
    redline: 13000,
    gears: [{ id: 'D', label: 'Directa', ratio: 1.0 }],
    torqueAtRpm: (rpm) => (rpm < 5500 ? 310 : Math.max(120, 310 * (5500 / rpm))),
    insight:
      'Par máximo instantáneo desde 0 RPM sin embrague ni calado. Puedes alternar entre motor trasero único con reductor 8,5:1 o Dual-Motor AWD / robótico.',
  },
};

export default function PowertrainSim({ engMode, isVisible, onMissionComplete }) {
  const canvasRef = useRef(null);
  const [arch, setArch] = useState('rwd');
  const [evLayout, setEvLayout] = useState('single'); // 'single' | 'dual'
  const [gearIdx, setGearIdx] = useState(1); // 1ª
  const [throttle, setThrottle] = useState(45);
  const [gradePct, setGradePct] = useState(0); // 0% | 12%
  const [missionDone, setMissionDone] = useState(false);

  const dynRef = useRef({
    speedMs: 0,
    engineRpm: 850,
    stalled: false,
    revCut: false,
    enginePhase: 0,
    wheelPhase: 0,
    wheelTorque: 0,
  });

  const [hud, setHud] = useState({ rpm: 850, kmh: 0, torque: 0, stalled: false, revCut: false, shiftLight: false });

  const cfg = ARCHS[arch];
  const safeGearIdx = Math.min(gearIdx, cfg.gears.length - 1);
  const activeGear = cfg.gears[safeGearIdx];

  const resetCar = () => {
    dynRef.current = { speedMs: 0, engineRpm: arch === 'ev' ? 0 : 850, stalled: false, revCut: false, enginePhase: 0, wheelPhase: 0, wheelTorque: 0 };
    setGearIdx(arch === 'ev' ? 0 : 1);
    setHud({ rpm: arch === 'ev' ? 0 : 850, kmh: 0, torque: 0, stalled: false, revCut: false, shiftLight: false });
  };

  useEffect(() => {
    resetCar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arch]);

  useEffect(() => {
    if (!isVisible) return undefined;
    let rafId;
    let last = performance.now();
    let uiAcc = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const d = dynRef.current;
      const g = cfg.gears[Math.min(gearIdx, cfg.gears.length - 1)];
      const totalRatio = g.ratio === 0 ? 0 : g.ratio * cfg.finalDrive;
      const th = throttle / 100;
      const evMult = arch === 'ev' && evLayout === 'dual' ? 1.65 : 1.0;

      // Longitudinal physics: F_net = F_drive - F_drag(v^2) - F_roll - F_grade
      const gradeRad = Math.atan(gradePct / 100);
      const fGravity = cfg.massKg * 9.81 * Math.sin(gradeRad);
      const fRoll = d.speedMs > 0.1 ? cfg.massKg * 9.81 * 0.013 : 0;
      const fAero = 0.5 * 1.225 * cfg.cdA * d.speedMs * d.speedMs;

      if (d.stalled && arch !== 'ev') {
        d.engineRpm = 0;
        d.wheelTorque = 0;
        d.speedMs = Math.max(0, d.speedMs - (fGravity + fRoll + fAero) / cfg.massKg * dt - 1.5 * dt);
      } else if (totalRatio === 0) {
        // Neutral: engine revs freely, vehicle coasts against drag & grade
        const targetIdle = 850 + th * (cfg.redline - 950);
        d.engineRpm += (targetIdle - d.engineRpm) * Math.min(1, dt * 5);
        d.revCut = d.engineRpm >= cfg.redline - 120;
        if (d.revCut) d.engineRpm = cfg.redline - 260;
        d.wheelTorque = 0;
        const decel = (fGravity + fRoll + fAero) / cfg.massKg;
        d.speedMs = Math.max(0, d.speedMs - decel * dt);
      } else {
        // Coupled gear dynamics with clutch slip zone below ~1100 RPM for smooth launch from 0 km/h
        const wheelRadS = d.speedMs / cfg.tireRadiusM;
        const coupledRpm = (wheelRadS * 60) / (2 * Math.PI) * totalRatio;

        let effectiveRpm = coupledRpm;
        let clutchSlip = false;
        if (arch !== 'ev') {
          const minLaunchRpm = 850 + th * 1150;
          if (coupledRpm < minLaunchRpm && d.speedMs < 5.5 && g.id === '1') {
            effectiveRpm = minLaunchRpm;
            clutchSlip = true;
          } else {
            effectiveRpm = Math.max(400, coupledRpm);
          }

          // Engine STALL if lugged in high gear on steep grade or too slow!
          if (!clutchSlip && coupledRpm < 620 && (gradePct > 0 || safeGearIdx >= 3)) {
            d.stalled = true;
          }
        }

        d.revCut = effectiveRpm >= cfg.redline;
        const rawEngineTorque = d.revCut ? 0 : cfg.torqueAtRpm(effectiveRpm) * (0.12 + 0.88 * th) * evMult;
        // Engine braking when throttle = 0
        const driveTorqueWheel = th < 0.03 ? -28 * totalRatio * (d.speedMs > 0.5 ? 1 : 0) : rawEngineTorque * totalRatio * 0.9;
        const fDrive = driveTorqueWheel / cfg.tireRadiusM;

        const accel = (fDrive - fAero - fRoll - fGravity) / cfg.massKg;
        d.speedMs = Math.max(0, d.speedMs + accel * dt);

        if (arch === 'ev') {
          d.engineRpm = Math.min(cfg.redline, (d.speedMs / cfg.tireRadiusM) * (60 / (2 * Math.PI)) * totalRatio);
        } else {
          const updatedCoupled = (d.speedMs / cfg.tireRadiusM) * (60 / (2 * Math.PI)) * totalRatio;
          d.engineRpm = clutchSlip ? effectiveRpm : Math.min(cfg.redline + 100, updatedCoupled);
        }
        d.wheelTorque = Math.max(0, Math.round(driveTorqueWheel));
      }

      const wheelRpm = (d.speedMs / (2 * Math.PI * cfg.tireRadiusM)) * 60;
      d.enginePhase += (d.engineRpm / 600) * dt * 3.0;
      d.wheelPhase += (wheelRpm / 120) * dt * 3.5;

      engineAudio.updateEngine({
        rpm: d.engineRpm,
        throttle: th,
        revCut: d.revCut,
        electric: arch === 'ev',
        tireScrub: 0,
      });

      // Check Touge Hill Mission: 12% grade, reach >= 55 km/h without stalling
      const kmhNow = d.speedMs * 3.6;
      if (gradePct === 12 && kmhNow >= 55 && !d.stalled && !missionDone) {
        setMissionDone(true);
        if (onMissionComplete) onMissionComplete('sim2-touge-hill');
      }

      // Draw Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#0F1218';
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 0; y < H; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }

        const carX = 86;
        const carY = 82;
        const carW = 468;
        const carH = 246;

        ctx.strokeStyle = 'rgba(245, 242, 235, 0.28)';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(carX, carY, carW, carH, 34);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#8F98A8';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText('← FRENTE DEL AUTO', carX + 8, carY - 34);
        ctx.fillText(gradePct > 0 ? `CUESTA TOUGE +${gradePct} % ▲` : 'TERRENO PLANO 0 %', carX + 186, carY - 34);
        ctx.fillText('EJE TRASERO →', carX + carW - 102, carY - 34);

        const frontAxleX = carX + 94;
        const rearAxleX = carX + carW - 94;
        const midY = carY + carH / 2;

        const drawWheel = (wx, wy, driven) => {
          ctx.save();
          ctx.translate(wx, wy);
          ctx.fillStyle = driven ? '#2D1B18' : '#1E232B';
          ctx.strokeStyle = driven ? '#F04E32' : '#7C8594';
          ctx.lineWidth = driven ? 3 : 2;
          ctx.beginPath();
          ctx.roundRect(-30, -14, 60, 28, 6);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = driven ? '#FF8B73' : '#9CA5B4';
          ctx.lineWidth = 2;
          const offset = (d.wheelPhase * 14) % 16;
          for (let tx = -24 + offset; tx < 24; tx += 16) {
            ctx.beginPath();
            ctx.moveTo(tx, -11);
            ctx.lineTo(tx, 11);
            ctx.stroke();
          }
          ctx.restore();
        };

        const frontDriven = arch === 'fwd' || (arch === 'ev' && evLayout === 'dual');
        const rearDriven = arch === 'rwd' || arch === 'ev';
        drawWheel(frontAxleX, carY - 6, frontDriven);
        drawWheel(frontAxleX, carY + carH + 6, frontDriven);
        drawWheel(rearAxleX, carY - 6, rearDriven);
        drawWheel(rearAxleX, carY + carH + 6, rearDriven);

        const drawPulseShaft = (x1, y1, x2, y2, active, color = '#F04E32', width = 7) => {
          ctx.strokeStyle = active ? color : '#3A414E';
          ctx.lineWidth = width;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          if (active && wheelRpm > 1) {
            ctx.strokeStyle = '#FFFDF9';
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 12]);
            ctx.lineDashOffset = -d.wheelPhase * 24;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        };

        const drawGear = (gx, gy, r, phase, color) => {
          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(phase);
          ctx.strokeStyle = color;
          ctx.fillStyle = '#191E27';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.35);
            ctx.lineTo(Math.cos(a) * (r + 4), Math.sin(a) * (r + 4));
            ctx.stroke();
          }
          ctx.restore();
        };

        const flowing = totalRatio > 0 && !d.stalled && d.engineRpm > 50;

        if (arch === 'rwd') {
          ctx.fillStyle = d.stalled ? '#4A2520' : '#D9381E';
          ctx.beginPath();
          ctx.roundRect(frontAxleX - 24, midY - 30, 96, 60, 8);
          ctx.fill();
          ctx.fillStyle = '#FFF';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText(d.stalled ? 'CALADO' : 'REDBLOCK', frontAxleX - 14, midY + 4);

          ctx.fillStyle = '#334054';
          ctx.strokeStyle = '#8FA4C2';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(frontAxleX + 84, midY - 24, 72, 48, 6);
          ctx.fill();
          ctx.stroke();
          drawGear(frontAxleX + 106, midY, 13, d.enginePhase, '#E0A33A');
          drawGear(frontAxleX + 136, midY, 13, -d.wheelPhase * 2.2, '#4BA3DF');

          drawPulseShaft(frontAxleX + 158, midY, rearAxleX - 18, midY, flowing, '#F04E32', 8);
          drawPulseShaft(rearAxleX, carY + 8, rearAxleX, carY + carH - 8, flowing, '#E0A33A', 6);
          drawGear(rearAxleX, midY, 19, d.wheelPhase * 1.5, '#F04E32');
        } else if (arch === 'fwd') {
          ctx.fillStyle = d.stalled ? '#3A3E4A' : '#2A4F7A';
          ctx.beginPath();
          ctx.roundRect(frontAxleX - 30, midY - 56, 64, 68, 8);
          ctx.fill();
          ctx.fillStyle = '#FFF';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.fillText(d.stalled ? 'CALADO' : 'SKYACTIV', frontAxleX - 24, midY - 24);
          ctx.fillText('6V MT', frontAxleX - 16, midY - 8);

          ctx.fillStyle = '#334054';
          ctx.strokeStyle = '#4BA3DF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(frontAxleX - 26, midY + 18, 54, 42, 6);
          ctx.fill();
          ctx.stroke();
          drawGear(frontAxleX, midY + 39, 13, d.enginePhase, '#4BA3DF');

          drawPulseShaft(frontAxleX, carY + 8, frontAxleX, carY + carH - 8, flowing, '#4BA3DF', 7);
          ctx.strokeStyle = '#4A5260';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(rearAxleX, carY + 10);
          ctx.lineTo(rearAxleX, carY + carH - 10);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#1E3D36';
          ctx.strokeStyle = '#5AC48D';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(carX + 160, midY - 60, 152, 120, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#98F0C2';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillText('BATERÍA LITIO', carX + 188, midY - 6);
          ctx.fillText(evLayout === 'dual' ? 'DUAL BLDC AWD' : 'MONO-MOTOR RWD', carX + 180, midY + 12);

          if (evLayout === 'dual') {
            drawPulseShaft(carX + 160, midY, frontAxleX + 18, midY, flowing, '#5AC48D', 5);
            drawPulseShaft(frontAxleX, carY + 8, frontAxleX, carY + carH - 8, flowing, '#5AC48D', 6);
            drawGear(frontAxleX, midY, 17, d.wheelPhase * 2, '#5AC48D');
          }
          drawPulseShaft(carX + 312, midY, rearAxleX - 18, midY, flowing, '#5AC48D', 5);
          drawPulseShaft(rearAxleX, carY + 8, rearAxleX, carY + carH - 8, flowing, '#5AC48D', 6);
          drawGear(rearAxleX, midY, 17, d.wheelPhase * 2, '#5AC48D');
        }

        // RPM Shift Light & Tachometer bar along bottom of canvas
        const rpmPct = Math.min(1, d.engineRpm / cfg.redline);
        const shiftLightOn = arch !== 'ev' && rpmPct > 0.86;
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(20, H - 36, W - 40, 10);
        ctx.fillStyle = shiftLightOn ? '#F04E32' : rpmPct > 0.68 ? '#E0A33A' : '#5AC48D';
        ctx.fillRect(20, H - 36, (W - 40) * rpmPct, 10);

        if (d.stalled) {
          ctx.fillStyle = 'rgba(217, 56, 30, 0.92)';
          ctx.fillRect(W / 2 - 175, H / 2 - 22, 350, 44);
          ctx.fillStyle = '#FFF';
          ctx.font = '700 12px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('MOTOR CALADO: BAJA A 1ª/2ª Y REINICIA', W / 2, H / 2 + 5);
          ctx.textAlign = 'left';
        } else if (shiftLightOn) {
          ctx.fillStyle = '#F04E32';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText(d.revCut ? '● CORTE DE COMBUSTIBLE · ¡SUBE MARCHA!' : '● SHIFT LIGHT · SUBE MARCHA', 20, H - 44);
        }

        ctx.fillStyle = '#9BA3B0';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(
          `${cfg.title.toUpperCase()} · MARCHA: ${g.label} (${totalRatio.toFixed(2)}:1) · ARRASTRE AERO: ${Math.round(fAero)} N`,
          20,
          H - 10,
        );
      }

      uiAcc += dt;
      if (uiAcc > 0.08) {
        uiAcc = 0;
        setHud({
          rpm: Math.round(d.engineRpm),
          kmh: Math.round(d.speedMs * 3.6),
          torque: d.wheelTorque,
          stalled: d.stalled,
          revCut: d.revCut,
          shiftLight: arch !== 'ev' && d.engineRpm > cfg.redline * 0.86,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      engineAudio.silence();
    };
  }, [arch, evLayout, gearIdx, throttle, gradePct, isVisible, cfg, safeGearIdx, missionDone, onMissionComplete]);

  const shiftGear = (delta) => {
    const next = Math.max(0, Math.min(cfg.gears.length - 1, safeGearIdx + delta));
    setGearIdx(next);
    engineAudio.playClick();
  };

  return (
    <div className="sim-panel">
      <div className="sim-canvas-stage">
        <canvas ref={canvasRef} width={640} height={420} aria-label="Simulador dinámico de tren motriz, marchas y cuesta 12%" />

        <div className="sim-telemetry-bar">
          <div className="telemetry-box">
            <small>Motor</small>
            <strong style={{ color: hud.shiftLight ? '#F04E32' : '#FFFDF9' }}>
              {hud.stalled ? 'CALADO' : `${hud.rpm.toLocaleString('es-419')} RPM`}
            </strong>
          </div>
          <div className="telemetry-box">
            <small>Velocidad real</small>
            <strong style={{ color: '#5AC48D' }}>{hud.kmh} km/h</strong>
          </div>
          <div className="telemetry-box">
            <small>Par en rueda</small>
            <strong style={{ color: '#E0A33A' }}>{hud.torque} N·m</strong>
          </div>
          <div className="telemetry-box">
            <small>Relación total</small>
            <strong>{activeGear.ratio === 0 ? 'Neutro' : `${(activeGear.ratio * cfg.finalDrive).toFixed(2)}:1`}</strong>
          </div>
        </div>
      </div>

      <div className="sim-controls-col">
        <div>
          <span className="dossier-block-label">Simulador 02 · Dinámica Longitudinal Real</span>
          <h3>Del cigüeñal al asfalto: inercia, marchas y cuesta</h3>
        </div>

        <div className="mission-pill">
          <strong>Misión Touge {missionDone ? '✓ Completada' : ''}:</strong> Activa <strong>Cuesta 12 %</strong>, acelera en 1ª y sube marchas con la <em>Shift Light</em> hasta superar <strong>55 km/h</strong> sin calar el motor.
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Arquitectura</span>
            <span>Pendiente</span>
          </div>
          <div className="segmented-bar">
            {Object.entries(ARCHS).map(([key, item]) => (
              <button key={key} type="button" className={`seg-btn ${arch === key ? 'active' : ''}`} onClick={() => setArch(key)}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="segmented-bar">
            <button type="button" className={`seg-btn ${gradePct === 0 ? 'active' : ''}`} onClick={() => setGradePct(0)}>
              Plano (0 %)
            </button>
            <button type="button" className={`seg-btn ${gradePct === 12 ? 'active' : ''}`} onClick={() => setGradePct(12)}>
              Cuesta Touge (12 %)
            </button>
            <button type="button" className="seg-btn" onClick={resetCar} title="Reiniciar desde 0 km/h">
              <RotateCcw size={13} style={{ verticalAlign: 'middle' }} /> Reiniciar
            </button>
          </div>
        </div>

        {arch === 'ev' ? (
          <div className="control-group">
            <div className="control-label-row"><span>Configuración de motores BLDC</span></div>
            <div className="segmented-bar">
              <button type="button" className={`seg-btn ${evLayout === 'single' ? 'active' : ''}`} onClick={() => setEvLayout('single')}>
                Motor único trasero (8,5:1)
              </button>
              <button type="button" className={`seg-btn ${evLayout === 'dual' ? 'active' : ''}`} onClick={() => setEvLayout('dual')}>
                Dual-Motor AWD / Robótico
              </button>
            </div>
          </div>
        ) : (
          <div className="control-group">
            <div className="control-label-row">
              <span>Caja manual ({cfg.gears.length - 1} marchas reales)</span>
              <span>Activa: {activeGear.label}</span>
            </div>
            <div className="segmented-bar">
              <button type="button" className="seg-btn" onClick={() => shiftGear(-1)} aria-label="Bajar marcha">
                <Minus size={14} style={{ verticalAlign: 'middle' }} /> Bajar
              </button>
              {cfg.gears.map((g, i) => (
                <button
                  key={g.id}
                  type="button"
                  className={`seg-btn ${safeGearIdx === i ? 'active' : ''}`}
                  onClick={() => {
                    setGearIdx(i);
                    engineAudio.playClick();
                  }}
                >
                  {g.label}
                </button>
              ))}
              <button type="button" className="seg-btn" onClick={() => shiftGear(1)} aria-label="Subir marcha">
                Subir <Plus size={14} style={{ verticalAlign: 'middle' }} />
              </button>
            </div>
          </div>
        )}

        <div className="control-group">
          <div className="control-label-row">
            <span>Pedal del acelerador</span>
            <span>{throttle} %</span>
          </div>
          <input type="range" min={0} max={100} step={5} value={throttle} onChange={(e) => setThrottle(Number(e.target.value))} />
        </div>

        <div className="phase-explain-box">
          <strong>{cfg.title}</strong>
          <p>{cfg.insight}</p>
        </div>

        {engMode && (
          <div className="eng-drawer">
            <h4 className="dossier-block-label">Modo Ingeniería · Ecuación de Balance de Fuerzas</h4>
            <p className="dossier-text" style={{ fontSize: '0.8rem' }}>
              a = (F_rueda − ½·ρ·CdA·v² − m·g·sen θ − Cr·m·g) / m. Radio rueda: <strong>{cfg.tireRadiusM} m</strong> · Grupo final: <strong>{cfg.finalDrive}:1</strong> · Masa: <strong>{cfg.massKg} kg</strong>. Prueba meter 5ª/6ª en la cuesta de 12 % a baja velocidad para provocar el calado real.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
