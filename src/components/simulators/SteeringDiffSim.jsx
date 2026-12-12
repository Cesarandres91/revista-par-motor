import React, { useEffect, useRef, useState } from 'react';
import { TechnicalMiniSVG } from '../illustrations/TechnicalMiniSVGs';

export default function SteeringDiffSim({ engMode, isVisible, onMissionComplete }) {
  const canvasRef = useRef(null);
  const [wheelSteerDeg, setWheelSteerDeg] = useState(22); // Front wheels average angle -34°..+34°
  const [diffMode, setDiffMode] = useState('open'); // 'open' | 'lsd' | 'locked'
  const [lsdType, setLsdType] = useState('clutch'); // 'clutch' (preloaded) | 'torsen'
  const [surface, setSurface] = useState('dry'); // 'dry' | 'split-ice'
  const [speedKmh, setSpeedKmh] = useState(40);
  const [showAlignLayer, setShowAlignLayer] = useState(false);

  const leftRearPhase = useRef(0);
  const rightRearPhase = useRef(0);
  const frontPhase = useRef(0);

  // Real 16:1 steering ratio: ±34° front wheels = ±544° steering wheel (~1.5 turns each way)
  const steeringWheelDeg = Math.round(wheelSteerDeg * 16);

  // Real Volvo 240 Ackermann geometry (L = 2.64m, track = 1.42m)
  const L = 2.64;
  const track = 1.42;
  const absDeg = Math.abs(wheelSteerDeg);
  let leftWheelDeg = 0;
  let rightWheelDeg = 0;
  let innerFactor = 1;
  let outerFactor = 1;
  let turnRadius = Infinity;

  if (absDeg > 0.5) {
    const rad = (absDeg * Math.PI) / 180;
    turnRadius = L / Math.tan(rad);
    const innerDeg = (Math.atan(L / Math.max(0.6, turnRadius - track / 2)) * 180) / Math.PI;
    const outerDeg = (Math.atan(L / (turnRadius + track / 2)) * 180) / Math.PI;
    if (wheelSteerDeg > 0) {
      rightWheelDeg = innerDeg;
      leftWheelDeg = outerDeg;
    } else {
      leftWheelDeg = -innerDeg;
      rightWheelDeg = -outerDeg;
    }
    innerFactor = Math.max(0.5, turnRadius - track / 2) / turnRadius;
    outerFactor = (turnRadius + track / 2) / turnRadius;
  }

  const baseRpm = Math.round((speedKmh * 1000) / (60 * 2.0));

  // Asymmetric ice physics on right rear tire (mu ≈ 0.05) vs dry asphalt left (mu ≈ 0.9)
  let leftRearRpm = baseRpm;
  let rightRearRpm = baseRpm;
  let leftTorquePct = 50;
  let rightTorquePct = 50;
  let tractionVerdict = '';
  let slipDeltaPct = 0;

  if (surface === 'split-ice') {
    if (diffMode === 'open') {
      // Open diff splits torque 50/50 capped by lowest grip (ice ~0 Nm) -> right wheel spins wildly, left sits dead!
      leftRearRpm = 0;
      rightRearRpm = baseRpm * 2;
      leftTorquePct = 5;
      rightTorquePct = 5;
      tractionVerdict = 'ATASCADO: el diferencial abierto iguala el par (50/50) al límite casi nulo del hielo. La rueda en hielo patina libre y el auto no avanza.';
    } else if (diffMode === 'lsd' && lsdType === 'torsen') {
      // Torsen multiplies torque bias (e.g. 3:1), but 3 × 0 ≈ 0 without preload unless lightly braking!
      leftRearRpm = Math.round(baseRpm * 0.15);
      rightRearRpm = Math.round(baseRpm * 1.85);
      leftTorquePct = 14;
      rightTorquePct = 5;
      tractionVerdict = 'CASO BORDE TORSEN: sin precarga, 3 × (casi cero en hielo) sigue siendo casi cero. Requiere un leve toque de freno/freno de mano para generar resistencia inicial.';
    } else if (diffMode === 'lsd' && lsdType === 'clutch') {
      // Preloaded Clutch-Pack LSD transfers strong startup torque to dry asphalt!
      leftRearRpm = baseRpm;
      rightRearRpm = Math.round(baseRpm * 1.15);
      leftTorquePct = 82;
      rightTorquePct = 18;
      tractionVerdict = '¡TRACCIONA!: los discos con precarga transfieren el 82 % del par hacia la rueda en asfalto seco y sacan el auto del hielo.';
    } else {
      // Locked / Welded diff forces 1:1 RPM -> full traction on dry wheel
      leftRearRpm = baseRpm;
      rightRearRpm = baseRpm;
      leftTorquePct = 95;
      rightTorquePct = 5;
      tractionVerdict = 'BLOQUEADO 1:1: ambas ruedas giran idénticas y la rueda en asfalto seco saca el auto sin dudar.';
    }
  } else {
    // Dry asphalt turning
    if (diffMode === 'locked') {
      leftRearRpm = baseRpm;
      rightRearRpm = baseRpm;
      slipDeltaPct = Math.round(((outerFactor - innerFactor) / 2) * 100);
      tractionVerdict =
        absDeg > 4
          ? `ESFUERZO TORSIONAL EN AMBAS RUEDAS: al girar 1:1, la interior va sobre-impulsada (+${slipDeltaPct} %) y la exterior arrastrada (-${slipDeltaPct} %), chillando al estacionar o facilitando el drift al acelerar.`
          : 'En línea recta un diferencial bloqueado rueda igual que uno abierto.';
    } else if (diffMode === 'lsd') {
      // Mild progressive lock allowing smooth cornering
      const blend = 0.25;
      const openL = baseRpm * (wheelSteerDeg >= 0 ? outerFactor : innerFactor);
      const openR = baseRpm * (wheelSteerDeg >= 0 ? innerFactor : outerFactor);
      leftRearRpm = Math.round(openL * (1 - blend) + baseRpm * blend);
      rightRearRpm = Math.round(openR * (1 - blend) + baseRpm * blend);
      tractionVerdict =
        lsdType === 'clutch'
          ? 'LSD de discos: permite diferenciar giro en curvas suaves y bloquea progresivamente al acelerar fuerte (favorito en drift/track).'
          : 'LSD Torsen helicoidal: progresivo, sin desgaste de discos y excelente en asfalto seco/mojado (pero sensible a μ ≈ 0 en hielo puro).';
    } else {
      leftRearRpm = Math.round(baseRpm * (wheelSteerDeg >= 0 ? outerFactor : innerFactor));
      rightRearRpm = Math.round(baseRpm * (wheelSteerDeg >= 0 ? innerFactor : outerFactor));
      tractionVerdict = 'Diferencial abierto en asfalto seco: compensa suavemente las RPM entre rueda exterior e interior sin arrastrar los neumáticos.';
    }
  }

  useEffect(() => {
    if (!isVisible) return undefined;
    let rafId;
    let last = performance.now();

    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      leftRearPhase.current += (leftRearRpm / 120) * dt * 4;
      rightRearPhase.current += (rightRearRpm / 120) * dt * 4;
      frontPhase.current += (baseRpm / 120) * dt * 4;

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

        // Ice patch visual on right rear tire when split-ice is active!
        if (surface === 'split-ice') {
          ctx.fillStyle = 'rgba(105, 205, 255, 0.22)';
          ctx.strokeStyle = '#6ED2FF';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(W - 166, 268, 114, 134, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#8FE0FF';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('HIELO (μ≈0,05)', W - 109, 284);
          ctx.textAlign = 'left';
        }

        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(20, 224);
        ctx.lineTo(W - 20, 224);
        ctx.stroke();
        ctx.setLineDash([]);

        // ==================== TOP: RACK & PINION + REAL 16:1 STEERING WHEEL ====================
        ctx.fillStyle = '#4BA3DF';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText(`1. DIRECCIÓN 16:1 · VOLANTE: ${steeringWheelDeg}° → RUEDAS: ${wheelSteerDeg}° (ACKERMANN)`, 20, 22);

        const cx = W / 2;
        const rackY = 126;
        const rackShift = -wheelSteerDeg * 1.15;

        ctx.strokeStyle = '#9BA3B0';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx, 52);
        ctx.lineTo(cx, rackY - 12);
        ctx.stroke();

        // Real 16:1 rotating steering wheel!
        ctx.save();
        ctx.translate(cx, 56);
        ctx.rotate((steeringWheelDeg * Math.PI) / 180);
        ctx.strokeStyle = '#F2EDE2';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-15, 0);
        ctx.lineTo(15, 0);
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 15);
        ctx.stroke();
        ctx.fillStyle = '#F04E32';
        ctx.fillRect(-3, -19, 6, 5);
        ctx.restore();

        // Pinion gear
        ctx.save();
        ctx.translate(cx, rackY - 13);
        ctx.rotate((steeringWheelDeg * Math.PI) / 180);
        ctx.fillStyle = '#E0A33A';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#141518';
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
          ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = '#252C38';
        ctx.strokeStyle = '#536073';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cx - 112, rackY - 6, 224, 20, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#CFD6E0';
        ctx.fillRect(cx - 125 + rackShift, rackY, 250, 8);
        ctx.strokeStyle = '#181C24';
        ctx.lineWidth = 1.5;
        for (let tx = cx - 55 + rackShift; tx <= cx + 55 + rackShift; tx += 7) {
          ctx.beginPath();
          ctx.moveTo(tx, rackY);
          ctx.lineTo(tx, rackY + 5);
          ctx.stroke();
        }

        const flX = 112;
        const frX = W - 112;
        const fwY = 118;

        const drawFrontWheel = (wx, wy, angleDeg, isInner) => {
          const rad = (angleDeg * Math.PI) / 180;
          const armEndX = wx + Math.sin(rad) * -27;
          const armEndY = wy + Math.cos(rad) * 30;
          const rackEndX = wx < cx ? cx - 122 + rackShift : cx + 122 + rackShift;

          ctx.strokeStyle = '#4BA3DF';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(rackEndX, rackY + 4);
          ctx.lineTo(armEndX, armEndY);
          ctx.stroke();
          ctx.fillStyle = '#E0A33A';
          ctx.beginPath();
          ctx.arc(armEndX, armEndY, 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.translate(wx, wy);
          ctx.rotate(rad);
          ctx.fillStyle = '#1E222B';
          ctx.strokeStyle = isInner ? '#F04E32' : '#4BA3DF';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-18, -42, 36, 84, 7);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 2;
          const off = (frontPhase.current * 14) % 16;
          for (let ty = -34 + off; ty < 36; ty += 16) {
            ctx.beginPath();
            ctx.moveTo(-14, ty);
            ctx.lineTo(14, ty);
            ctx.stroke();
          }

          // Projected Ackermann trajectory arc
          ctx.strokeStyle = isInner ? '#FF7D63' : '#7BC2F0';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(0, -45);
          ctx.lineTo(0, -74);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          ctx.fillStyle = isInner ? '#FF8B73' : '#9FD4F7';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${Math.abs(angleDeg).toFixed(1)}°`, wx, wy + 68);
          ctx.fillStyle = '#8F98A8';
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.fillText(isInner && absDeg > 1 ? 'INTERIOR (MÁS ÁNGULO)' : 'EXTERIOR', wx, wy + 82);
          ctx.textAlign = 'left';
        };

        drawFrontWheel(flX, fwY, leftWheelDeg, wheelSteerDeg < -1);
        drawFrontWheel(frX, fwY, rightWheelDeg, wheelSteerDeg > 1);

        // ==================== BOTTOM: REAR DIFFERENTIAL ====================
        const diffColor = diffMode === 'open' ? '#5AC48D' : diffMode === 'lsd' ? '#E0A33A' : '#F04E32';
        ctx.fillStyle = diffColor;
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText(
          `2. DIFERENCIAL ${diffMode === 'open' ? 'ABIERTO' : diffMode === 'lsd' ? `AUTOBLOCANTE (${lsdType.toUpperCase()})` : 'BLOQUEADO / SOLDADO'} · PAR: ${leftTorquePct}% IZQ / ${rightTorquePct}% DER`,
          20,
          248,
        );

        const ry = 330;
        ctx.strokeStyle = '#9BA3B0';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(cx, 260);
        ctx.lineTo(cx, ry - 26);
        ctx.stroke();

        ctx.fillStyle = '#1E242F';
        ctx.strokeStyle = diffColor;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, ry, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const diffSpinSpeed = diffMode === 'locked' ? 0 : (rightRearPhase.current - leftRearPhase.current) * 3;
        ctx.save();
        ctx.translate(cx, ry);
        ctx.rotate(diffSpinSpeed);
        ctx.strokeStyle = '#E0A33A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-16, 0);
        ctx.lineTo(16, 0);
        ctx.moveTo(0, -16);
        ctx.lineTo(0, 16);
        ctx.stroke();
        ctx.fillStyle = '#E0A33A';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = '#CFD6E0';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(flX + 20, ry);
        ctx.lineTo(cx - 34, ry);
        ctx.moveTo(cx + 34, ry);
        ctx.lineTo(frX - 20, ry);
        ctx.stroke();

        const drawRearWheel = (wx, phase, rpmVal, tag, stress) => {
          ctx.save();
          ctx.translate(wx, ry);
          ctx.fillStyle = stress ? '#381A18' : '#1E222B';
          ctx.strokeStyle = stress ? '#F04E32' : '#5AC48D';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-20, -38, 40, 76, 7);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = stress ? '#FF8B73' : '#96F0C2';
          ctx.lineWidth = 2.2;
          const off = (phase * 15) % 16;
          for (let ty = -30 + off; ty < 32; ty += 16) {
            ctx.beginPath();
            ctx.moveTo(-15, ty);
            ctx.lineTo(15, ty);
            ctx.stroke();
          }
          ctx.restore();

          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFDF9';
          ctx.font = '700 11.5px "JetBrains Mono", monospace';
          ctx.fillText(`${rpmVal} RPM`, wx, ry + 56);
          ctx.fillStyle = stress ? '#FF7D63' : '#9BA3B0';
          ctx.font = '600 9px "JetBrains Mono", monospace';
          ctx.fillText(tag, wx, ry + 70);
          ctx.textAlign = 'left';
        };

        const bothLockedScrub = surface === 'dry' && diffMode === 'locked' && absDeg > 4;
        const leftTag =
          bothLockedScrub
            ? wheelSteerDeg > 0
              ? `ARRASTRE -${slipDeltaPct}%`
              : `SOBRE-IMPULSO +${slipDeltaPct}%`
            : surface === 'split-ice' && diffMode === 'open'
              ? 'SIN PAR (CLAVADA)'
              : 'TRASERA IZQ.';
        const rightTag =
          bothLockedScrub
            ? wheelSteerDeg > 0
              ? `SOBRE-IMPULSO +${slipDeltaPct}%`
              : `ARRASTRE -${slipDeltaPct}%`
            : surface === 'split-ice' && (diffMode === 'open' || (diffMode === 'lsd' && lsdType === 'torsen'))
              ? 'PATINANDO EN HIELO'
              : 'TRASERA DER.';

        drawRearWheel(flX, leftRearPhase.current, leftRearRpm, leftTag, bothLockedScrub);
        drawRearWheel(
          frX,
          rightRearPhase.current,
          rightRearRpm,
          rightTag,
          bothLockedScrub || (surface === 'split-ice' && diffMode === 'open'),
        );
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [
    wheelSteerDeg,
    steeringWheelDeg,
    diffMode,
    lsdType,
    surface,
    leftWheelDeg,
    rightWheelDeg,
    leftRearRpm,
    rightRearRpm,
    leftTorquePct,
    rightTorquePct,
    baseRpm,
    absDeg,
    slipDeltaPct,
    isVisible,
  ]);

  return (
    <div className="sim-panel">
      <div className="sim-canvas-stage">
        <canvas ref={canvasRef} width={640} height={420} aria-label="Simulador de dirección 16:1 Ackermann y diferenciales Abierto, LSD y Bloqueado" />

        <div className="sim-telemetry-bar">
          <div className="telemetry-box">
            <small>Volante (16:1)</small>
            <strong>{steeringWheelDeg}°</strong>
          </div>
          <div className="telemetry-box">
            <small>Ruedas Izq / Der</small>
            <strong style={{ color: '#4BA3DF' }}>
              {Math.abs(leftWheelDeg).toFixed(1)}° / {Math.abs(rightWheelDeg).toFixed(1)}°
            </strong>
          </div>
          <div className="telemetry-box">
            <small>Radio giro</small>
            <strong>{Number.isFinite(turnRadius) ? `${turnRadius.toFixed(1)} m` : 'Recto ∞'}</strong>
          </div>
          <div className="telemetry-box">
            <small>Tras. Izq / Der</small>
            <strong style={{ color: '#5AC48D' }}>
              {leftRearRpm} / {rightRearRpm}
            </strong>
          </div>
        </div>
      </div>

      <div className="sim-controls-col">
        <div>
          <span className="dossier-block-label">Simulador 03 · Dirección 16:1 y Diferenciales</span>
          <h3>Ackermann, Autoblocante (LSD) y prueba en hielo</h3>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Ángulo de ruedas delanteras (Volante {steeringWheelDeg}°)</span>
            <span>{wheelSteerDeg === 0 ? 'Recto' : `${wheelSteerDeg > 0 ? 'Der' : 'Izq'} ${Math.abs(wheelSteerDeg)}°`}</span>
          </div>
          <input type="range" min={-34} max={34} step={1} value={wheelSteerDeg} onChange={(e) => setWheelSteerDeg(Number(e.target.value))} />
          <div className="segmented-bar">
            <button type="button" className="seg-btn" onClick={() => setWheelSteerDeg(-28)}>← Curva Izq</button>
            <button type="button" className="seg-btn" onClick={() => setWheelSteerDeg(0)}>Recto</button>
            <button type="button" className="seg-btn" onClick={() => setWheelSteerDeg(28)}>Curva Der →</button>
          </div>
        </div>

        <div className="control-group">
          <div className="control-label-row"><span>Tipo de diferencial trasero</span></div>
          <div className="segmented-bar">
            <button type="button" className={`seg-btn ${diffMode === 'open' ? 'active' : ''}`} onClick={() => setDiffMode('open')}>
              Abierto (Calle)
            </button>
            <button
              type="button"
              className={`seg-btn ${diffMode === 'lsd' ? 'active' : ''}`}
              onClick={() => {
                setDiffMode('lsd');
                if (onMissionComplete) onMissionComplete('sim3-lsd');
              }}
            >
              Autoblocante (LSD)
            </button>
            <button type="button" className={`seg-btn ${diffMode === 'locked' ? 'active' : ''}`} onClick={() => setDiffMode('locked')}>
              Bloqueado / Drift
            </button>
          </div>
          {diffMode === 'lsd' && (
            <div className="segmented-bar">
              <button type="button" className={`seg-btn ${lsdType === 'clutch' ? 'active' : ''}`} onClick={() => setLsdType('clutch')}>
                Discos con precarga (Drift)
              </button>
              <button type="button" className={`seg-btn ${lsdType === 'torsen' ? 'active' : ''}`} onClick={() => setLsdType('torsen')}>
                Torsen helicoidal
              </button>
            </div>
          )}
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Superficie de prueba</span>
            <span>Velocidad: {speedKmh} km/h</span>
          </div>
          <div className="segmented-bar">
            <button type="button" className={`seg-btn ${surface === 'dry' ? 'active' : ''}`} onClick={() => setSurface('dry')}>
              Asfalto seco
            </button>
            <button
              type="button"
              className={`seg-btn ${surface === 'split-ice' ? 'active' : ''}`}
              onClick={() => {
                setSurface('split-ice');
                setWheelSteerDeg(0);
              }}
            >
              Rueda der. en hielo (μ≈0)
            </button>
          </div>
        </div>

        <div className="phase-explain-box" style={{ borderLeftColor: diffMode === 'open' ? '#5AC48D' : diffMode === 'lsd' ? '#E0A33A' : '#F04E32' }}>
          <strong>Diagnóstico de tracción en vivo</strong>
          <p>{tractionVerdict}</p>
        </div>

        {engMode && (
          <div className="eng-drawer">
            <div className="control-label-row" style={{ marginBottom: 8 }}>
              <span className="dossier-block-label" style={{ margin: 0 }}>Modo Ingeniería · Geometría de Alineación</span>
              <button type="button" className="seg-btn" style={{ flex: '0 0 auto', padding: '4px 9px' }} onClick={() => setShowAlignLayer((v) => !v)}>
                {showAlignLayer ? 'Ocultar esquema' : 'Ver Toe / Camber / Caster'}
              </button>
            </div>
            {showAlignLayer ? (
              <TechnicalMiniSVG kind="alignment-geo" />
            ) : (
              <p className="dossier-text" style={{ fontSize: '0.8rem' }}>
                Activa el esquema de alineación para ver cómo el <strong>Caster</strong> hace volver el volante solo al centro, el <strong>Camber negativo</strong> planta la goma en curvas fuertes y la <strong>Convergencia (Toe)</strong> evita comerse los neumáticos.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
