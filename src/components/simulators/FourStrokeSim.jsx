import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const STROKES = [
  {
    id: 'admision',
    name: '1. Admisión',
    range: [0, 180],
    color: '#4BA3DF',
    desc: 'El pistón baja como una jeringa, la válvula de admisión se abre y succiona aire fresco (y gasolina atomizada en el Volvo a carburador).',
  },
  {
    id: 'compresion',
    name: '2. Compresión',
    range: [180, 360],
    color: '#E0A33A',
    desc: 'Ambas válvulas se cierran y el pistón sube comprimiendo la mezcla a alta presión. En el Mazda 3 Skyactiv-G la gasolina se inyecta directo aquí.',
  },
  {
    id: 'explosion',
    name: '3. Explosión',
    range: [360, 540],
    color: '#F04E32',
    desc: 'La bujía dispara un rayo de 25.000 V; la combustión rápida empuja violentamente el pistón hacia abajo y entrega torque útil al cigüeñal.',
  },
  {
    id: 'escape',
    name: '4. Escape',
    range: [540, 720],
    color: '#9BA3B0',
    desc: 'Se abre la válvula de escape y el pistón vuelve a subir barriendo los gases quemados hacia el múltiple de escape y el silenciador.',
  },
];

function getStrokeInfo(deg) {
  const norm = ((deg % 720) + 720) % 720;
  if (norm < 180) return STROKES[0];
  if (norm < 360) return STROKES[1];
  if (norm < 540) return STROKES[2];
  return STROKES[3];
}

export default function FourStrokeSim() {
  const canvasRef = useRef(null);
  const angleRef = useRef(45);
  const [rpm, setRpm] = useState(1400);
  const [playing, setPlaying] = useState(true);
  const [fuelMode, setFuelMode] = useState('volvo'); // 'volvo' | 'mazda'
  const [telemetry, setTelemetry] = useState({ deg: 45, stroke: STROKES[0], pressure: 1.0, temp: 95 });

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();
    let uiTick = 0;

    const draw = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (playing) {
        // Scale angular speed visually so 600–6000 RPM is clear and smooth to study
        const degPerSec = 55 + (rpm / 6000) * 580;
        angleRef.current = (angleRef.current + degPerSec * dt) % 720;
      }

      const deg = angleRef.current;
      const rad = (deg * Math.PI) / 180;
      const stroke = getStrokeInfo(deg);

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);

        // Background subtle engineering grid
        ctx.fillStyle = '#0F1218';
        ctx.fillRect(0, 0, W, H);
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

        // Exact crank-slider geometry
        const cx = W * 0.5;
        const crankY = H * 0.74;
        const crankR = 54;
        const rodL = 136;
        const boreW = 148;
        const cylTop = H * 0.22;
        const tdcY = crankY - crankR - rodL; // top dead center wrist pin

        const crankPinX = cx + Math.sin(rad) * crankR;
        const crankPinY = crankY - Math.cos(rad) * crankR;
        const dx = crankPinX - cx;
        const pinY = crankPinY - Math.sqrt(Math.max(1, rodL * rodL - dx * dx));
        const pistonTopY = pinY - 34;
        const pistonH = 58;

        // Valve lift curves
        const intakeLift = deg < 180 ? Math.sin((deg / 180) * Math.PI) * 18 : 0;
        const exhaustLift = deg >= 540 ? Math.sin(((deg - 540) / 180) * Math.PI) * 18 : 0;

        // Intake and Exhaust Ports
        ctx.fillStyle = '#1B212C';
        // Left intake channel
        ctx.beginPath();
        ctx.roundRect(cx - boreW / 2 - 120, cylTop - 32, 130, 34, 6);
        ctx.fill();
        ctx.strokeStyle = '#3B4659';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Right exhaust channel
        ctx.beginPath();
        ctx.roundRect(cx + boreW / 2 - 10, cylTop - 32, 130, 34, 6);
        ctx.fill();
        ctx.stroke();

        // Fuel delivery visual: Volvo Carburetor Venturi vs Mazda Direct Injector
        if (fuelMode === 'volvo') {
          // Carburetor venturi throat on left intake port
          ctx.fillStyle = '#C9A25B';
          ctx.fillRect(cx - boreW / 2 - 86, cylTop - 56, 36, 26);
          ctx.strokeStyle = '#F2E5C6';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(cx - boreW / 2 - 86, cylTop - 56, 36, 26);
          ctx.fillStyle = '#F2E5C6';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText('CARBURADOR', cx - boreW / 2 - 110, cylTop + 20);

          // Animated fuel droplets entering intake during intake stroke
          if (deg < 180) {
            ctx.fillStyle = 'rgba(75, 163, 223, 0.85)';
            for (let i = 0; i < 6; i++) {
              const p = ((deg / 180) * 1.4 + i * 0.17) % 1;
              const px = cx - boreW / 2 - 80 + p * 110;
              const py = cylTop - 16 + Math.sin(p * 8) * 5;
              ctx.beginPath();
              ctx.arc(px, py, 3.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else {
          // Mazda 3 Skyactiv-G Direct Injector angled into cylinder head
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
          ctx.fillText('INYECCIÓN DIRECTA', cx - boreW / 2 - 134, cylTop + 20);

          // High-pressure spray mist right inside cylinder during compression
          if (deg > 210 && deg < 345) {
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

        // Combustion chamber fluid fill
        const chamberTop = cylTop;
        const chamberHeight = Math.max(8, pistonTopY - chamberTop);
        let chamberColor = 'rgba(75, 163, 223, 0.28)';
        if (deg < 180) {
          const t = deg / 180;
          chamberColor = `rgba(75, 163, 223, ${0.15 + t * 0.35})`;
        } else if (deg < 360) {
          const t = (deg - 180) / 180;
          const r = Math.round(75 + t * 175);
          const g = Math.round(163 - t * 20);
          const b = Math.round(223 - t * 180);
          chamberColor = `rgba(${r}, ${g}, ${b}, ${0.3 + t * 0.45})`;
        } else if (deg < 540) {
          const t = (deg - 360) / 180;
          const intensity = Math.max(0.18, 1 - t * 0.85);
          chamberColor = `rgba(240, 82, 42, ${intensity * 0.82})`;
        } else {
          const t = (deg - 540) / 180;
          chamberColor = `rgba(148, 156, 168, ${0.42 * (1 - t * 0.55)})`;
        }

        ctx.fillStyle = chamberColor;
        ctx.fillRect(cx - boreW / 2 + 4, chamberTop, boreW - 8, chamberHeight);

        // Exhaust puff moving right during exhaust stroke
        if (deg >= 540) {
          ctx.fillStyle = 'rgba(180, 186, 196, 0.55)';
          for (let i = 0; i < 6; i++) {
            const p = (((deg - 540) / 180) * 1.4 + i * 0.17) % 1;
            const px = cx + boreW / 2 - 6 + p * 118;
            const py = cylTop - 16 + Math.cos(p * 7) * 5;
            ctx.beginPath();
            ctx.arc(px, py, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Cylinder cast-iron block walls (Redblock exterior accent!)
        const wallW = 16;
        ctx.fillStyle = '#363C47';
        ctx.fillRect(cx - boreW / 2 - wallW, cylTop, wallW, crankY - cylTop - 16);
        ctx.fillRect(cx + boreW / 2, cylTop, wallW, crankY - cylTop - 16);
        // Signature Redblock outer paint stripe
        ctx.fillStyle = fuelMode === 'volvo' ? '#D9381E' : '#5E6878';
        ctx.fillRect(cx - boreW / 2 - wallW - 5, cylTop + 18, 5, crankY - cylTop - 42);
        ctx.fillRect(cx + boreW / 2 + wallW, cylTop + 18, 5, crankY - cylTop - 42);

        // Cylinder head top cap
        ctx.fillStyle = '#4B5361';
        ctx.fillRect(cx - boreW / 2 - wallW, cylTop - 12, boreW + wallW * 2, 12);

        // Spark Plug at center top
        ctx.fillStyle = '#ECE7DA';
        ctx.fillRect(cx - 7, cylTop - 52, 14, 34);
        ctx.fillStyle = '#9BA3B0';
        ctx.fillRect(cx - 9, cylTop - 22, 18, 12);
        ctx.fillStyle = '#D7DCE4';
        ctx.fillRect(cx - 3, cylTop - 10, 6, 12);

        // Spark Flash near 355°–385°
        if (deg >= 352 && deg <= 395) {
          const sparkAlpha = 1 - Math.abs(deg - 365) / 30;
          const grad = ctx.createRadialGradient(cx, cylTop + 8, 2, cx, cylTop + 14, 46);
          grad.addColorStop(0, `rgba(255, 255, 255, ${Math.max(0, sparkAlpha)})`);
          grad.addColorStop(0.35, `rgba(110, 210, 255, ${Math.max(0, sparkAlpha * 0.9)})`);
          grad.addColorStop(1, 'rgba(240, 78, 50, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cylTop + 14, 46, 0, Math.PI * 2);
          ctx.fill();
        }

        // Intake Valve (left)
        const ivx = cx - 40;
        ctx.strokeStyle = '#D2D8E0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(ivx, cylTop - 56 + intakeLift);
        ctx.lineTo(ivx, cylTop + 2 + intakeLift);
        ctx.stroke();
        ctx.fillStyle = intakeLift > 1 ? '#4BA3DF' : '#CFD6E0';
        ctx.beginPath();
        ctx.moveTo(ivx - 16, cylTop + 2 + intakeLift);
        ctx.lineTo(ivx + 16, cylTop + 2 + intakeLift);
        ctx.lineTo(ivx + 11, cylTop - 3 + intakeLift);
        ctx.lineTo(ivx - 11, cylTop - 3 + intakeLift);
        ctx.closePath();
        ctx.fill();

        // Exhaust Valve (right)
        const evx = cx + 40;
        ctx.strokeStyle = '#D2D8E0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(evx, cylTop - 56 + exhaustLift);
        ctx.lineTo(evx, cylTop + 2 + exhaustLift);
        ctx.stroke();
        ctx.fillStyle = exhaustLift > 1 ? '#E0A33A' : '#CFD6E0';
        ctx.beginPath();
        ctx.moveTo(evx - 16, cylTop + 2 + exhaustLift);
        ctx.lineTo(evx + 16, cylTop + 2 + exhaustLift);
        ctx.lineTo(evx + 11, cylTop - 3 + exhaustLift);
        ctx.lineTo(evx - 11, cylTop - 3 + exhaustLift);
        ctx.closePath();
        ctx.fill();

        // Crankcase circle housing
        ctx.strokeStyle = '#2B313C';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, crankY, crankR + 28, 0, Math.PI * 2);
        ctx.stroke();

        // Crankshaft counterweight
        ctx.save();
        ctx.translate(cx, crankY);
        ctx.rotate(rad);
        ctx.fillStyle = '#4B5260';
        ctx.beginPath();
        ctx.arc(0, 14, 34, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#9AA3B2';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Crank arm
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

        // Crank center & crankpin bolts
        ctx.fillStyle = '#D9381E';
        ctx.beginPath();
        ctx.arc(crankPinX, crankPinY, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E5E1D8';
        ctx.beginPath();
        ctx.arc(cx, crankY, 10, 0, Math.PI * 2);
        ctx.fill();

        // Piston body
        const pGrad = ctx.createLinearGradient(cx - boreW / 2, 0, cx + boreW / 2, 0);
        pGrad.addColorStop(0, '#8A93A2');
        pGrad.addColorStop(0.45, '#E4E8EE');
        pGrad.addColorStop(1, '#798291');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.roundRect(cx - boreW / 2 + 6, pistonTopY, boreW - 12, pistonH, 4);
        ctx.fill();
        ctx.strokeStyle = '#2B303A';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Piston compression rings
        ctx.strokeStyle = '#1E222B';
        ctx.lineWidth = 2.2;
        for (let r = 0; r < 3; r++) {
          ctx.beginPath();
          ctx.moveTo(cx - boreW / 2 + 7, pistonTopY + 10 + r * 6);
          ctx.lineTo(cx + boreW / 2 - 7, pistonTopY + 10 + r * 6);
          ctx.stroke();
        }

        // Wrist pin
        ctx.fillStyle = '#333945';
        ctx.beginPath();
        ctx.arc(cx, pinY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#D7DCE4';
        ctx.beginPath();
        ctx.arc(cx, pinY, 4, 0, Math.PI * 2);
        ctx.fill();

        // Minimal canvas labels (Ports & Stroke Badge)
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#4BA3DF';
        ctx.fillText('ADMISIÓN →', cx - boreW / 2 - 110, cylTop - 12);
        ctx.fillStyle = '#E0A33A';
        ctx.fillText('ESCAPE →', cx + boreW / 2 + 24, cylTop - 12);

        // Stroke badge top right
        ctx.fillStyle = stroke.color;
        ctx.fillRect(W - 168, 16, 150, 26);
        ctx.fillStyle = '#FFFDF9';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillText(stroke.name.toUpperCase(), W - 156, 33);

        // Compression ratio badge top left
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(16, 16, 180, 26);
        ctx.fillStyle = '#E8E3D8';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(
          fuelMode === 'volvo' ? 'VOLVO B21 · COMP. 9,3:1' : 'MAZDA SKYACTIV · 13,0:1',
          24,
          33,
        );

        // Bottom crank angle dial
        ctx.fillStyle = '#8F98A8';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText('CIGÜEÑAL (2 VUELTAS = 720° POR CICLO)', 16, H - 14);
        ctx.fillText(`PMS: ${Math.round(tdcY)}px`, W - 92, H - 14);
      }

      // Throttle React state updates to ~15fps for crisp UI telemetry
      uiTick += dt;
      if (uiTick > 0.065) {
        uiTick = 0;
        const compMult = fuelMode === 'volvo' ? 1 : 1.38;
        let pressure = 0.85;
        let temp = 90;
        if (deg < 180) {
          pressure = 0.85;
          temp = 70;
        } else if (deg < 360) {
          const t = (deg - 180) / 180;
          pressure = 1 + t * t * 11 * compMult;
          temp = 85 + t * 280;
        } else if (deg < 540) {
          const t = (deg - 360) / 180;
          pressure = Math.max(2.5, (42 * compMult) * Math.exp(-t * 3.1));
          temp = Math.max(520, 1850 * Math.exp(-t * 1.4));
        } else {
          pressure = 1.25;
          temp = 480;
        }
        setTelemetry({
          deg: Math.round(deg),
          stroke,
          pressure: pressure.toFixed(1),
          temp: Math.round(temp),
        });
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [rpm, playing, fuelMode]);

  const jumpToStroke = (startDeg) => {
    setPlaying(false);
    angleRef.current = startDeg + 55;
    const stroke = getStrokeInfo(angleRef.current);
    setTelemetry((prev) => ({ ...prev, deg: Math.round(angleRef.current), stroke }));
  };

  return (
    <div className="sim-panel">
      <div className="sim-canvas-stage">
        <canvas ref={canvasRef} width={640} height={430} aria-label="Simulador animado del ciclo Otto de 4 tiempos" />

        <div className="sim-telemetry-bar">
          <div className="telemetry-box">
            <small>Fase activa</small>
            <strong style={{ color: telemetry.stroke.color }}>{telemetry.stroke.name}</strong>
          </div>
          <div className="telemetry-box">
            <small>Ángulo cigüeñal</small>
            <strong>{telemetry.deg}° / 720°</strong>
          </div>
          <div className="telemetry-box">
            <small>Presión cámara</small>
            <strong>{telemetry.pressure} bar</strong>
          </div>
          <div className="telemetry-box">
            <small>Temp. instantánea</small>
            <strong>{telemetry.temp} °C</strong>
          </div>
        </div>
      </div>

      <div className="sim-controls-col">
        <div>
          <span className="dossier-block-label">Simulador 01 · Ciclo Otto</span>
          <h3>Cómo respira y explota un cilindro</h3>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Arquitectura de inyección</span>
          </div>
          <div className="segmented-bar">
            <button
              type="button"
              className={`seg-btn ${fuelMode === 'volvo' ? 'active' : ''}`}
              onClick={() => setFuelMode('volvo')}
            >
              Volvo 240 · Carburador
            </button>
            <button
              type="button"
              className={`seg-btn ${fuelMode === 'mazda' ? 'active' : ''}`}
              onClick={() => setFuelMode('mazda')}
            >
              Mazda 3 · Skyactiv-G
            </button>
          </div>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Régimen del motor</span>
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
            <span>Control paso a paso (congela un tiempo)</span>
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
                {st.name.split('. ')[1]}
              </button>
            ))}
          </div>
        </div>

        <div className="phase-explain-box" style={{ borderLeftColor: telemetry.stroke.color }}>
          <strong>{telemetry.stroke.name}</strong>
          <p>{telemetry.stroke.desc}</p>
        </div>

        <p className="dossier-text" style={{ fontSize: '0.82rem' }}>
          <strong>Diferencia clave al cambiar de modo:</strong> en el <strong>Volvo 240</strong> el carburador mezcla aire y gasolina afuera, antes de la válvula; en el <strong>Mazda 3 2026</strong> entra aire puro y un inyector dispara gasolina directo dentro de la cámara a enorme presión, logrando mayor compresión y eficiencia.
        </p>
      </div>
    </div>
  );
}
