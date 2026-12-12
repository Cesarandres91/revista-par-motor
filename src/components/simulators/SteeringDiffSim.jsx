import React, { useEffect, useRef, useState } from 'react';

export default function SteeringDiffSim() {
  const canvasRef = useRef(null);
  const [steerDeg, setSteerDeg] = useState(22); // -34 to +34 deg
  const [diffMode, setDiffMode] = useState('open'); // 'open' | 'locked'
  const [speedKmh, setSpeedKmh] = useState(40);

  const leftRearPhase = useRef(0);
  const rightRearPhase = useRef(0);
  const frontPhase = useRef(0);

  // Real Ackermann steering geometry (wheelbase L=2.64m, track W=1.42m for Volvo 240!)
  const L = 2.64;
  const track = 1.42;
  const absDeg = Math.abs(steerDeg);
  let leftWheelDeg = 0;
  let rightWheelDeg = 0;
  let innerRpmFactor = 1;
  let outerRpmFactor = 1;
  let turnRadius = Infinity;

  if (absDeg > 0.5) {
    const rad = (absDeg * Math.PI) / 180;
    turnRadius = L / Math.tan(rad);
    const innerRad = Math.atan(L / Math.max(0.6, turnRadius - track / 2));
    const outerRad = Math.atan(L / (turnRadius + track / 2));
    const innerDeg = (innerRad * 180) / Math.PI;
    const outerDeg = (outerRad * 180) / Math.PI;

    if (steerDeg > 0) {
      // Turning right: right wheel is inner (sharper angle!)
      rightWheelDeg = innerDeg;
      leftWheelDeg = outerDeg;
    } else {
      // Turning left: left wheel is inner
      leftWheelDeg = -innerDeg;
      rightWheelDeg = -outerDeg;
    }
    const rInner = Math.max(0.5, turnRadius - track / 2);
    const rOuter = turnRadius + track / 2;
    innerRpmFactor = rInner / turnRadius;
    outerRpmFactor = rOuter / turnRadius;
  }

  const baseRpm = Math.round((speedKmh * 1000) / (60 * 2.0));
  const leftRearRpm =
    diffMode === 'locked'
      ? baseRpm
      : Math.round(baseRpm * (steerDeg >= 0 ? outerRpmFactor : innerRpmFactor));
  const rightRearRpm =
    diffMode === 'locked'
      ? baseRpm
      : Math.round(baseRpm * (steerDeg >= 0 ? innerRpmFactor : outerRpmFactor));

  useEffect(() => {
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

        // Engineering grid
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

        // Divider between Top (Front Steering Rack & Ackermann) and Bottom (Rear Differential)
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(20, 224);
        ctx.lineTo(W - 20, 224);
        ctx.stroke();
        ctx.setLineDash([]);

        // ==================== TOP: RACK & PINION + FRONT WHEELS ====================
        ctx.fillStyle = '#4BA3DF';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText('1. EJE DELANTERO: CREMALLERA, PIÑÓN Y GEOMETRÍA ACKERMANN', 20, 24);

        const cx = W / 2;
        const rackY = 126;
        const rackShift = -steerDeg * 1.15; // Turning right shifts rack left to push steering arms

        // Steering Column & Pinion Gear
        ctx.strokeStyle = '#9BA3B0';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(cx, 48);
        ctx.lineTo(cx, rackY - 12);
        ctx.stroke();

        // Mini Steering Wheel at top
        ctx.save();
        ctx.translate(cx, 54);
        ctx.rotate((steerDeg * 4.5 * Math.PI) / 180);
        ctx.strokeStyle = '#F2EDE2';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(14, 0);
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 14);
        ctx.stroke();
        // Red 12-o'clock motorsport marker!
        ctx.fillStyle = '#F04E32';
        ctx.fillRect(-3, -18, 6, 5);
        ctx.restore();

        // Pinion gear meshing on rack
        ctx.save();
        ctx.translate(cx, rackY - 13);
        ctx.rotate((steerDeg * 4.5 * Math.PI) / 180);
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

        // Stationary Rack Housing Tube
        ctx.fillStyle = '#252C38';
        ctx.strokeStyle = '#536073';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cx - 112, rackY - 6, 224, 20, 4);
        ctx.fill();
        ctx.stroke();

        // Sliding Toothed Rack Bar
        ctx.fillStyle = '#CFD6E0';
        ctx.fillRect(cx - 125 + rackShift, rackY, 250, 8);
        // Rack teeth ticks
        ctx.strokeStyle = '#181C24';
        ctx.lineWidth = 1.5;
        for (let tx = cx - 55 + rackShift; tx <= cx + 55 + rackShift; tx += 7) {
          ctx.beginPath();
          ctx.moveTo(tx, rackY);
          ctx.lineTo(tx, rackY + 5);
          ctx.stroke();
        }

        // Front Left & Right Wheel Centers
        const flX = 112;
        const frX = W - 112;
        const fwY = 118;

        // Steering Knuckle Arms & Tie Rods
        const drawFrontWheel = (wx, wy, angleDeg, isInner) => {
          const rad = (angleDeg * Math.PI) / 180;
          // Knuckle pivot arm pointing rearward slightly inward
          const armLen = 30;
          const armEndX = wx + Math.sin(rad) * armLen * -0.9;
          const armEndY = wy + Math.cos(rad) * armLen;

          // Tie rod from rack end to knuckle arm
          const rackEndX = wx < cx ? cx - 122 + rackShift : cx + 122 + rackShift;
          ctx.strokeStyle = '#4BA3DF';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(rackEndX, rackY + 4);
          ctx.lineTo(armEndX, armEndY);
          ctx.stroke();

          // Ball joint dot
          ctx.fillStyle = '#E0A33A';
          ctx.beginPath();
          ctx.arc(armEndX, armEndY, 5, 0, Math.PI * 2);
          ctx.fill();

          // Wheel body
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

          // Rolling tread lines
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 2;
          const off = (frontPhase.current * 14) % 16;
          for (let ty = -34 + off; ty < 36; ty += 16) {
            ctx.beginPath();
            ctx.moveTo(-14, ty);
            ctx.lineTo(14, ty);
            ctx.stroke();
          }

          // Direction heading arrow
          ctx.strokeStyle = isInner ? '#FF7D63' : '#7BC2F0';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(0, -45);
          ctx.lineTo(0, -68);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          // Angle readout under wheel
          ctx.fillStyle = isInner ? '#FF8B73' : '#9FD4F7';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${Math.abs(angleDeg).toFixed(1)}°`, wx, wy + 68);
          ctx.fillStyle = '#8F98A8';
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.fillText(isInner && absDeg > 1 ? 'INTERIOR (GIRA MÁS)' : 'EXTERIOR', wx, wy + 82);
          ctx.textAlign = 'left';
        };

        drawFrontWheel(flX, fwY, leftWheelDeg, steerDeg < -1);
        drawFrontWheel(frX, fwY, rightWheelDeg, steerDeg > 1);

        ctx.fillStyle = '#B8C0CC';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('CREMALLERA DENTADA (EMPUJE LATERAL)', cx, rackY + 34);
        ctx.textAlign = 'left';

        // ==================== BOTTOM: REAR DIFFERENTIAL & REAR WHEELS ====================
        ctx.fillStyle = diffMode === 'open' ? '#5AC48D' : '#F04E32';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText(
          diffMode === 'open'
            ? '2. EJE TRASERO: DIFERENCIAL ABIERTO (RUEDA EXTERIOR GIRA MÁS RÁPIDO)'
            : '2. EJE TRASERO: DIFERENCIAL BLOQUEADO / DRIFT (AMBAS GIRAN IGUAL → PATINAJE)',
          20,
          248,
        );

        const ry = 328;
        // Driveshaft entering differential from top
        ctx.strokeStyle = '#9BA3B0';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(cx, 260);
        ctx.lineTo(cx, ry - 26);
        ctx.stroke();

        // Differential housing circle
        ctx.fillStyle = '#1E242F';
        ctx.strokeStyle = diffMode === 'open' ? '#5AC48D' : '#F04E32';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, ry, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Spinning internal spider gears inside differential
        const diffSpinSpeed = diffMode === 'open' ? (rightRearPhase.current - leftRearPhase.current) * 3 : 0;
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

        // Left & Right Rear Half-shafts
        ctx.strokeStyle = '#CFD6E0';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(flX + 20, ry);
        ctx.lineTo(cx - 34, ry);
        ctx.moveTo(cx + 34, ry);
        ctx.lineTo(frX - 20, ry);
        ctx.stroke();

        // Draw Rear Wheels with independent tread animation speeds!
        const drawRearWheel = (wx, phase, rpmVal, label, scrubbing) => {
          ctx.save();
          ctx.translate(wx, ry);
          ctx.fillStyle = scrubbing ? '#381A18' : '#1E222B';
          ctx.strokeStyle = scrubbing ? '#F04E32' : '#5AC48D';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-20, -40, 40, 80, 7);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = scrubbing ? '#FF8B73' : '#96F0C2';
          ctx.lineWidth = 2.2;
          const off = (phase * 15) % 16;
          for (let ty = -32 + off; ty < 34; ty += 16) {
            ctx.beginPath();
            ctx.moveTo(-15, ty);
            ctx.lineTo(15, ty);
            ctx.stroke();
          }
          ctx.restore();

          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFDF9';
          ctx.font = '700 12px "JetBrains Mono", monospace';
          ctx.fillText(`${rpmVal} RPM`, wx, ry + 58);
          ctx.fillStyle = scrubbing ? '#FF7D63' : '#9BA3B0';
          ctx.font = '600 9.5px "JetBrains Mono", monospace';
          ctx.fillText(scrubbing ? 'PATINANDO EN CURVA' : label, wx, ry + 72);
          ctx.textAlign = 'left';
        };

        const leftScrub = diffMode === 'locked' && steerDeg < -5;
        const rightScrub = diffMode === 'locked' && steerDeg > 5;
        drawRearWheel(flX, leftRearPhase.current, leftRearRpm, 'TRASERA IZQ.', leftScrub);
        drawRearWheel(frX, rightRearPhase.current, rightRearRpm, 'TRASERA DER.', rightScrub);

        ctx.fillStyle = '#9BA3B0';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          diffMode === 'open' ? 'SATÉLITES COMPENSANDO GIRO' : 'ENGRANAJES BLOQUEADOS 1:1',
          cx,
          ry + 54,
        );
        ctx.textAlign = 'left';
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [steerDeg, diffMode, leftWheelDeg, rightWheelDeg, leftRearRpm, rightRearRpm, baseRpm, absDeg]);

  return (
    <div className="sim-panel">
      <div className="sim-canvas-stage">
        <canvas
          ref={canvasRef}
          width={640}
          height={420}
          aria-label="Simulador de cremallera de dirección Ackermann y diferencial trasero"
        />

        <div className="sim-telemetry-bar">
          <div className="telemetry-box">
            <small>Ángulo Izq / Der</small>
            <strong style={{ color: '#4BA3DF' }}>
              {Math.abs(leftWheelDeg).toFixed(0)}° / {Math.abs(rightWheelDeg).toFixed(0)}°
            </strong>
          </div>
          <div className="telemetry-box">
            <small>Radio de giro</small>
            <strong>{Number.isFinite(turnRadius) ? `${turnRadius.toFixed(1)} m` : 'Recto ∞'}</strong>
          </div>
          <div className="telemetry-box">
            <small>Rueda Tras. Izq</small>
            <strong style={{ color: '#5AC48D' }}>{leftRearRpm} RPM</strong>
          </div>
          <div className="telemetry-box">
            <small>Rueda Tras. Der</small>
            <strong style={{ color: '#E0A33A' }}>{rightRearRpm} RPM</strong>
          </div>
        </div>
      </div>

      <div className="sim-controls-col">
        <div>
          <span className="dossier-block-label">Simulador 03 · Dirección y Diferencial</span>
          <h3>Cómo giran las ruedas sin arrastrarse</h3>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Gira el volante (Izquierda ↔ Derecha)</span>
            <span>{steerDeg === 0 ? 'Recto (0°)' : steerDeg > 0 ? `Derecha ${steerDeg}°` : `Izquierda ${Math.abs(steerDeg)}°`}</span>
          </div>
          <input
            type="range"
            min={-34}
            max={34}
            step={1}
            value={steerDeg}
            onChange={(e) => setSteerDeg(Number(e.target.value))}
          />
          <div className="segmented-bar">
            <button type="button" className="seg-btn" onClick={() => setSteerDeg(-28)}>
              ← Curva Izq
            </button>
            <button type="button" className="seg-btn" onClick={() => setSteerDeg(0)}>
              Recto
            </button>
            <button type="button" className="seg-btn" onClick={() => setSteerDeg(28)}>
              Curva Der →
            </button>
          </div>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Velocidad del vehículo</span>
            <span>{speedKmh} km/h</span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            step={5}
            value={speedKmh}
            onChange={(e) => setSpeedKmh(Number(e.target.value))}
          />
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Tipo de diferencial trasero</span>
          </div>
          <div className="segmented-bar">
            <button
              type="button"
              className={`seg-btn ${diffMode === 'open' ? 'active' : ''}`}
              onClick={() => setDiffMode('open')}
            >
              Abierto (Calle)
            </button>
            <button
              type="button"
              className={`seg-btn ${diffMode === 'locked' ? 'active' : ''}`}
              onClick={() => setDiffMode('locked')}
            >
              Bloqueado / Drift
            </button>
          </div>
        </div>

        <div className="phase-explain-box" style={{ borderLeftColor: diffMode === 'open' ? '#5AC48D' : '#F04E32' }}>
          <strong>
            {diffMode === 'open'
              ? 'Dos secretos mecánicos trabajando juntos'
              : 'Por qué los autos de drift bloquean el diferencial'}
          </strong>
          <p>
            {diffMode === 'open'
              ? 'Adelante, la geometría Ackermann dobla más la rueda interior porque traza un círculo más chico. Atrás, el diferencial deja que la rueda exterior gire más RPM para no romper los neumáticos.'
              : 'Con diferencial bloqueado o soldado, ambas ruedas traseras giran idénticas RPM. Al doblar cerrado la rueda interior se arrastra (chilla al estacionar), pero al acelerar fuerte en curva ambas rompen tracción juntas para sostener el derrape.'}
          </p>
        </div>
      </div>
    </div>
  );
}
