import React, { useEffect, useRef, useState } from 'react';

const GEARS = [
  { id: 'N', label: 'N', ratio: 0, note: 'Neutro: el motor gira libre, la caja desconecta las ruedas.' },
  { id: '1', label: '1ª', ratio: 3.71, note: 'Primera marcha: máxima multiplicación de torque para vencer el peso desde 0 km/h.' },
  { id: '2', label: '2ª', ratio: 2.16, note: 'Segunda: empuje fuerte para subidas y curvas cerradas (marcha reina para iniciar drift en RWD).' },
  { id: '3', label: '3ª', ratio: 1.37, note: 'Tercera: equilibrio ágil entre aceleración y velocidad urbana o de montaña.' },
  { id: '4', label: '4ª', ratio: 1.0, note: 'Cuarta directa (1:1): el cigüeñal y el árbol cardán giran exactamente a la misma velocidad.' },
  { id: '5', label: '5ª', ratio: 0.8, note: 'Quinta sobremarcha (Overdrive): las ruedas giran más rápido que el motor para viajar relajado y ahorrar gasolina.' },
];

const ARCHS = {
  rwd: {
    label: 'Volvo 240 · RWD',
    title: 'Tracción Trasera (Longitudinal)',
    finalDrive: 3.73,
    engineTorque: 170,
    insight:
      'Las ruedas delanteras solo dirigen y las traseras empujan a través del cardán y el diferencial. Por eso los autos RWD permiten equilibrar peso 50/50 y provocar sobreviraje controlado (drifting).',
  },
  fwd: {
    label: 'Mazda 3 · FWD',
    title: 'Tracción Delantera (Transversal)',
    finalDrive: 4.1,
    engineTorque: 213,
    insight:
      'Motor, caja y diferencial viven compactados adelante sin túnel central de cardán. Gana espacio interior, eficiencia y estabilidad predecible en lluvia.',
  },
  ev: {
    label: 'Eléctrico / Robot',
    title: 'Motor Brushless + Reductor Directo',
    finalDrive: 8.5,
    engineTorque: 310,
    insight:
      'Desaparecen embrague y caja de 5 cambios: un motor eléctrico entrega 100 % de torque desde 0 RPM y un reductor simple (o un motor por rueda en robótica) ejecuta vectorización exacta.',
  },
};

export default function PowertrainSim() {
  const canvasRef = useRef(null);
  const [arch, setArch] = useState('rwd');
  const [gearIdx, setGearIdx] = useState(2); // 2ª default
  const [throttle, setThrottle] = useState(55);

  const enginePhaseRef = useRef(0);
  const wheelPhaseRef = useRef(0);

  const selectedArch = ARCHS[arch];
  const selectedGear = arch === 'ev' ? { id: 'D', label: 'Directa', ratio: 1.0, note: 'Relación fija única: el motor eléctrico gira desde 0 hasta 14.000 RPM sin embrague.' } : GEARS[gearIdx];

  const engineRpm = Math.round(
    arch === 'ev' ? throttle * 95 : 850 + throttle * 48,
  );
  const totalRatio = selectedGear.ratio === 0 ? 0 : selectedGear.ratio * selectedArch.finalDrive;
  const wheelRpm = totalRatio === 0 ? 0 : engineRpm / totalRatio;
  // Tire circumference ~2.0m => km/h = wheelRpm * 2.0 * 60 / 1000
  const speedKmh = Math.round(wheelRpm * 0.12);
  const wheelTorque = totalRatio === 0 ? 0 : Math.round((selectedArch.engineTorque * (0.35 + (throttle / 100) * 0.65)) * totalRatio);

  useEffect(() => {
    let rafId;
    let last = performance.now();

    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      enginePhaseRef.current += (engineRpm / 600) * dt * 3.2;
      wheelPhaseRef.current += (wheelRpm / 120) * dt * 3.4;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#0F1218';
        ctx.fillRect(0, 0, W, H);

        // Blueprint grid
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

        // Top-down car outline (facing left -> front on left, rear on right)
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

        // Direction arrow (well above upper wheel tops)
        ctx.fillStyle = '#8F98A8';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText('← FRENTE DEL AUTO', carX + 8, carY - 34);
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

          // Animated tread stripes
          ctx.strokeStyle = driven ? '#FF8B73' : '#9CA5B4';
          ctx.lineWidth = 2;
          const offset = ((wheelPhaseRef.current * 14) % 16);
          for (let tx = -24 + offset; tx < 24; tx += 16) {
            ctx.beginPath();
            ctx.moveTo(tx, -11);
            ctx.lineTo(tx, 11);
            ctx.stroke();
          }
          ctx.restore();
        };

        const frontDriven = arch === 'fwd' || arch === 'ev';
        const rearDriven = arch === 'rwd' || arch === 'ev';
        drawWheel(frontAxleX, carY - 6, frontDriven);
        drawWheel(frontAxleX, carY + carH + 6, frontDriven);
        drawWheel(rearAxleX, carY - 6, rearDriven);
        drawWheel(rearAxleX, carY + carH + 6, rearDriven);

        // Draw animated power pulse line helper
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
            ctx.lineDashOffset = -wheelPhaseRef.current * 24;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        };

        const drawSpinningGear = (gx, gy, r, phase, color) => {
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
            ctx.moveTo(Math.cos(a) * (r * 0.35), Math.sin(a) * (r * 0.35));
            ctx.lineTo(Math.cos(a) * (r + 4), Math.sin(a) * (r + 4));
            ctx.stroke();
          }
          ctx.restore();
        };

        const isPowerFlowing = totalRatio > 0 && engineRpm > 0;

        if (arch === 'rwd') {
          // Longitudinal Engine Block (Volvo Redblock!)
          ctx.fillStyle = '#D9381E';
          ctx.beginPath();
          ctx.roundRect(frontAxleX - 24, midY - 30, 96, 60, 8);
          ctx.fill();
          ctx.fillStyle = '#FFF';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('MOTOR', frontAxleX - 8, midY - 4);
          ctx.fillText('REDBLOCK', frontAxleX - 14, midY + 12);

          // Gearbox behind engine
          ctx.fillStyle = '#334054';
          ctx.strokeStyle = '#8FA4C2';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(frontAxleX + 84, midY - 24, 72, 48, 6);
          ctx.fill();
          ctx.stroke();
          drawSpinningGear(frontAxleX + 106, midY, 13, enginePhaseRef.current, '#E0A33A');
          drawSpinningGear(frontAxleX + 136, midY, 13, -wheelPhaseRef.current * 2.2, '#4BA3DF');

          // Driveshaft (Cardán) to Rear Differential
          drawPulseShaft(frontAxleX + 158, midY, rearAxleX - 18, midY, isPowerFlowing, '#F04E32', 8);

          // Rear Differential & Rear Half-shafts
          drawPulseShaft(rearAxleX, carY + 8, rearAxleX, carY + carH - 8, isPowerFlowing, '#E0A33A', 6);
          drawSpinningGear(rearAxleX, midY, 19, wheelPhaseRef.current * 1.5, '#F04E32');

          ctx.fillStyle = '#CBD3E0';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText('CAJA', frontAxleX + 106, midY + 42);
          ctx.fillText('ÁRBOL CARDÁN', frontAxleX + 195, midY - 14);
          ctx.fillText('DIFERENCIAL', rearAxleX - 36, midY + 38);
        } else if (arch === 'fwd') {
          // Transverse Engine + Transaxle on Front Axle
          ctx.fillStyle = '#2A4F7A';
          ctx.beginPath();
          ctx.roundRect(frontAxleX - 30, midY - 58, 62, 72, 8);
          ctx.fill();
          ctx.fillStyle = '#FFF';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('SKYACTIV', frontAxleX - 24, midY - 24);
          ctx.fillText('2.0', frontAxleX - 10, midY - 8);

          // Transaxle below/beside engine
          ctx.fillStyle = '#334054';
          ctx.strokeStyle = '#4BA3DF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(frontAxleX - 26, midY + 18, 54, 42, 6);
          ctx.fill();
          ctx.stroke();
          drawSpinningGear(frontAxleX, midY + 39, 13, enginePhaseRef.current, '#4BA3DF');

          // Front Half-shafts
          drawPulseShaft(frontAxleX, carY + 8, frontAxleX, carY + carH - 8, isPowerFlowing, '#4BA3DF', 7);

          // Rear passive beam axle
          ctx.strokeStyle = '#4A5260';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(rearAxleX, carY + 10);
          ctx.lineTo(rearAxleX, carY + carH - 10);
          ctx.stroke();

          ctx.fillStyle = '#9BA6B8';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText('SIN CARDÁN (CABINA LIBRE)', carX + 190, midY + 4);
          ctx.fillText('EJE TRASERO PASIVO', rearAxleX - 58, midY + 36);
        } else {
          // EV / Robotic Architecture: Central Battery + Inverter + Dual Motors
          ctx.fillStyle = '#1E3D36';
          ctx.strokeStyle = '#5AC48D';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(carX + 160, midY - 64, 152, 128, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#98F0C2';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText('BATERÍA LITIO', carX + 188, midY - 6);
          ctx.fillText('+ BMS / INVERSOR', carX + 178, midY + 12);

          // High-voltage cables to front & rear electric drive units
          drawPulseShaft(carX + 160, midY, frontAxleX + 18, midY, isPowerFlowing, '#5AC48D', 5);
          drawPulseShaft(carX + 312, midY, rearAxleX - 18, midY, isPowerFlowing, '#5AC48D', 5);

          drawPulseShaft(frontAxleX, carY + 8, frontAxleX, carY + carH - 8, isPowerFlowing, '#5AC48D', 6);
          drawPulseShaft(rearAxleX, carY + 8, rearAxleX, carY + carH - 8, isPowerFlowing, '#5AC48D', 6);

          drawSpinningGear(frontAxleX, midY, 17, wheelPhaseRef.current * 2, '#5AC48D');
          drawSpinningGear(rearAxleX, midY, 17, wheelPhaseRef.current * 2, '#5AC48D');

          ctx.fillStyle = '#98F0C2';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText('BLDC', frontAxleX - 14, midY + 36);
          ctx.fillText('BLDC', rearAxleX - 14, midY + 36);
        }

        // Bottom caption
        ctx.fillStyle = '#9BA3B0';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(
          `ARQUITECTURA: ${selectedArch.title.toUpperCase()} · MARCHA: ${selectedGear.label.toUpperCase()}`,
          16,
          H - 14,
        );
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [arch, engineRpm, wheelRpm, totalRatio, selectedArch.title, selectedGear.label]);

  return (
    <div className="sim-panel">
      <div className="sim-canvas-stage">
        <canvas ref={canvasRef} width={640} height={410} aria-label="Simulador interactivo de cadena de potencia y marchas" />

        <div className="sim-telemetry-bar">
          <div className="telemetry-box">
            <small>Motor</small>
            <strong>{engineRpm.toLocaleString('es-419')} RPM</strong>
          </div>
          <div className="telemetry-box">
            <small>Relación total</small>
            <strong>{totalRatio === 0 ? 'Desacoplada' : `${totalRatio.toFixed(2)} : 1`}</strong>
          </div>
          <div className="telemetry-box">
            <small>Torque en ruedas</small>
            <strong style={{ color: '#F04E32' }}>{wheelTorque} Nm</strong>
          </div>
          <div className="telemetry-box">
            <small>Velocidad estimada</small>
            <strong style={{ color: '#5AC48D' }}>{speedKmh} km/h</strong>
          </div>
        </div>
      </div>

      <div className="sim-controls-col">
        <div>
          <span className="dossier-block-label">Simulador 02 · Tren Motriz</span>
          <h3>Del cigüeñal al asfalto: por qué existen las marchas</h3>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Tipo de tracción / máquina</span>
          </div>
          <div className="segmented-bar">
            {Object.entries(ARCHS).map(([key, item]) => (
              <button
                key={key}
                type="button"
                className={`seg-btn ${arch === key ? 'active' : ''}`}
                onClick={() => setArch(key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {arch !== 'ev' && (
          <div className="control-group">
            <div className="control-label-row">
              <span>Caja de cambios manual</span>
              <span>Relación: {selectedGear.ratio === 0 ? '0' : `${selectedGear.ratio}:1`}</span>
            </div>
            <div className="segmented-bar">
              {GEARS.map((g, i) => (
                <button
                  key={g.id}
                  type="button"
                  className={`seg-btn ${gearIdx === i ? 'active' : ''}`}
                  onClick={() => setGearIdx(i)}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="control-group">
          <div className="control-label-row">
            <span>Pedal del acelerador</span>
            <span>{throttle} %</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={throttle}
            onChange={(e) => setThrottle(Number(e.target.value))}
          />
        </div>

        <div className="phase-explain-box">
          <strong>{selectedGear.label} — {selectedArch.title}</strong>
          <p>{selectedGear.note}</p>
        </div>

        <p className="dossier-text" style={{ fontSize: '0.83rem' }}>
          <strong>Claves de conducción y cultura tuerca:</strong> {selectedArch.insight}
        </p>
      </div>
    </div>
  );
}
