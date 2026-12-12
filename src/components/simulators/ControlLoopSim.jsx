import React, { useEffect, useRef, useState } from 'react';
import { Zap } from 'lucide-react';

const CONTROL_MODES = {
  volvo: {
    label: 'Volvo 240 (1978)',
    short: 'Lazo abierto mecánico',
    color: '#E0A33A',
    sensor: 'Ojo y pie del conductor',
    brain: 'Reflejos humanos (~400 ms)',
    actuator: 'Cable mecánico + Carburador',
    kp: 0.42,
    kd: 0.14,
    lag: 14,
    summary:
      'Cuando llega una pendiente o un cambio brusco, el auto no se corrige solo: cae la velocidad hasta que tú lo notas y pisas más el acelerador, generando oscilación.',
  },
  mazda: {
    label: 'Mazda 3 (2026)',
    short: 'Lazo cerrado · ECU',
    color: '#F04E32',
    sensor: 'MAF + O₂ + Ruedas + Volante',
    brain: 'ECU 32-bit (1.000 Hz)',
    actuator: 'Inyectores + Acelerador electrónico',
    kp: 1.55,
    kd: 0.85,
    lag: 3,
    summary:
      'Decenas de sensores miden la caída en milisegundos; la ECU recalcula mezcla, chispa y par motor antes de que siquiera percibas el tirón.',
  },
  robot: {
    label: 'Robot / Autónomo',
    short: 'Control PID + Fusión Sensorial',
    color: '#5AC48D',
    sensor: 'LiDAR + IMU + Encoders 10 kHz',
    brain: 'Planificador IA + Control PID',
    actuator: 'Servos BLDC / Torque Vectoring',
    kp: 3.1,
    kd: 1.65,
    lag: 1,
    summary:
      'El mismo principio del Mazda llevado al límite: el controlador PID combina error actual, velocidad de cambio y predicción para clavar la trayectoria sin sobreimpulso.',
  },
};

const DISTURBANCES = [
  { id: 'hill', label: 'Subida empinada (12 %)', impulse: -28 },
  { id: 'cold', label: 'Aire frío de altura', impulse: -18 },
  { id: 'wet', label: 'Asfalto resbaladizo', impulse: 24 },
];

export default function ControlLoopSim() {
  const canvasRef = useRef(null);
  const [mode, setMode] = useState('volvo');
  const [disturbanceCount, setDisturbanceCount] = useState(0);

  // Physics state refs for 60fps oscilloscope
  const historyRef = useRef(Array(160).fill(80));
  const stateRef = useRef({ value: 80, vel: 0, queue: Array(16).fill(80), pulse: 0 });
  const target = 80; // Target speed 80 km/h (or stability setpoint)

  const triggerDisturbance = (impulse) => {
    stateRef.current.vel += impulse * 0.48;
    stateRef.current.value += impulse * 0.35;
    stateRef.current.pulse = 1;
    setDisturbanceCount((c) => c + 1);
  };

  useEffect(() => {
    // Reset cleanly when switching era
    stateRef.current = { value: 80, vel: -11, queue: Array(16).fill(80), pulse: 1 };
    historyRef.current = Array(160).fill(80);
  }, [mode]);

  useEffect(() => {
    let rafId;
    const cfg = CONTROL_MODES[mode];

    const stepAndDraw = () => {
      const s = stateRef.current;
      // Delayed measurement simulates human vs ECU vs Robotic latency
      s.queue.push(s.value);
      if (s.queue.length > 20) s.queue.shift();
      const sensedVal = s.queue[Math.max(0, s.queue.length - 1 - cfg.lag)];

      const err = target - sensedVal;
      const controlForce = err * cfg.kp * 0.045 - s.vel * cfg.kd * 0.12;
      s.vel = s.vel * 0.94 + controlForce;
      s.value = Math.max(25, Math.min(130, s.value + s.vel));
      s.pulse = Math.max(0, s.pulse - 0.02);

      historyRef.current.push(s.value);
      if (historyRef.current.length > 160) historyRef.current.shift();

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#0F1218';
        ctx.fillRect(0, 0, W, H);

        // TOP HALF: LIVE BLOCK DIAGRAM (SENSORES -> CEREBRO -> ACTUADOR)
        const boxes = [
          { x: 24, y: 28, w: 176, h: 74, title: '1. SENSORES', sub: cfg.sensor },
          { x: 232, y: 28, w: 176, h: 74, title: '2. CONTROLADOR', sub: cfg.brain },
          { x: 440, y: 28, w: 176, h: 74, title: '3. ACTUADORES', sub: cfg.actuator },
        ];

        // Connecting arrows with animated signal dots
        const tNow = performance.now() * 0.004;
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(200, 65);
        ctx.lineTo(232, 65);
        ctx.moveTo(408, 65);
        ctx.lineTo(440, 65);
        ctx.stroke();

        // Feedback return arrow along bottom of boxes
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = tNow * 16;
        ctx.beginPath();
        ctx.moveTo(528, 102);
        ctx.lineTo(528, 128);
        ctx.lineTo(112, 128);
        ctx.lineTo(112, 102);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#8F98A8';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText('← REALIMENTACIÓN (FEEDBACK DEL MUNDO REAL)', 202, 143);

        boxes.forEach((b) => {
          ctx.fillStyle = '#181D27';
          ctx.strokeStyle = s.pulse > 0.2 ? cfg.color : 'rgba(255,255,255,0.2)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(b.x, b.y, b.w, b.h, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = cfg.color;
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText(b.title, b.x + 12, b.y + 22);

          ctx.fillStyle = '#F2EDE2';
          ctx.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
          // Simple two-line wrap
          const words = b.sub.split(' ');
          let line1 = '';
          let line2 = '';
          words.forEach((w) => {
            if ((line1 + ' ' + w).length < 23) line1 = (line1 + ' ' + w).trim();
            else line2 = (line2 + ' ' + w).trim();
          });
          ctx.fillText(line1, b.x + 12, b.y + 44);
          if (line2) ctx.fillText(line2, b.x + 12, b.y + 60);
        });

        // BOTTOM HALF: LIVE OSCILLOSCOPE CHART
        const gx = 24;
        const gy = 164;
        const gw = W - 48;
        const gh = 222;

        ctx.fillStyle = '#0A0D12';
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 1;
        ctx.fillRect(gx, gy, gw, gh);
        ctx.strokeRect(gx, gy, gw, gh);

        // Horizontal grid lines
        for (let i = 1; i < 4; i++) {
          const ly = gy + (gh / 4) * i;
          ctx.strokeStyle = 'rgba(255,255,255,0.05)';
          ctx.beginPath();
          ctx.moveTo(gx, ly);
          ctx.lineTo(gx + gw, ly);
          ctx.stroke();
        }

        // Target Setpoint Line (80 km/h)
        const valToY = (v) => gy + gh - ((v - 20) / 120) * gh;
        const targetY = valToY(target);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(gx, targetY);
        ctx.lineTo(gx + gw, targetY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#B8C0CC';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText('OBJETIVO (80 KM/H · ESTABILIDAD)', gx + 10, targetY - 7);

        // Live Response Curve
        const hist = historyRef.current;
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        hist.forEach((v, idx) => {
          const px = gx + (idx / (hist.length - 1)) * gw;
          const py = valToY(v);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Live head dot
        const lastY = valToY(hist[hist.length - 1]);
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.arc(gx + gw, lastY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        const currentErr = Math.abs(hist[hist.length - 1] - target).toFixed(1);
        ctx.fillStyle = cfg.color;
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText(`DESVIACIÓN ACTUAL: ±${currentErr} KM/H`, gx + gw - 215, gy + 22);
      }

      rafId = requestAnimationFrame(stepAndDraw);
    };

    rafId = requestAnimationFrame(stepAndDraw);
    return () => cancelAnimationFrame(rafId);
  }, [mode, disturbanceCount]);

  const activeCfg = CONTROL_MODES[mode];

  return (
    <div className="sim-panel">
      <div className="sim-canvas-stage">
        <canvas ref={canvasRef} width={640} height={410} aria-label="Simulador de lazo de control: mecánico vs ECU vs robot" />

        <div className="sim-telemetry-bar">
          <div className="telemetry-box">
            <small>Arquitectura</small>
            <strong style={{ color: activeCfg.color }}>{activeCfg.label}</strong>
          </div>
          <div className="telemetry-box">
            <small>Latencia de reacción</small>
            <strong>{mode === 'volvo' ? '~400 ms' : mode === 'mazda' ? '1 ms' : '0,1 ms'}</strong>
          </div>
          <div className="telemetry-box">
            <small>Lazo de control</small>
            <strong>{mode === 'volvo' ? 'Humano' : mode === 'mazda' ? 'ECU / CAN' : 'PID + IA'}</strong>
          </div>
          <div className="telemetry-box">
            <small>Perturbaciones</small>
            <strong>{disturbanceCount} probadas</strong>
          </div>
        </div>
      </div>

      <div className="sim-controls-col">
        <div>
          <span className="dossier-block-label">Simulador 04 · Puente a la Robótica</span>
          <h3>Sensores → Cerebro → Actuadores</h3>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Elige la generación de control</span>
          </div>
          <div className="segmented-bar">
            {Object.entries(CONTROL_MODES).map(([key, item]) => (
              <button
                key={key}
                type="button"
                className={`seg-btn ${mode === key ? 'active' : ''}`}
                onClick={() => setMode(key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <div className="control-label-row">
            <span>Inyecta una perturbación real y observa la curva</span>
          </div>
          <div className="segmented-bar">
            {DISTURBANCES.map((d) => (
              <button
                key={d.id}
                type="button"
                className="seg-btn"
                onClick={() => triggerDisturbance(d.impulse)}
              >
                <Zap size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="phase-explain-box" style={{ borderLeftColor: activeCfg.color }}>
          <strong>{activeCfg.short}</strong>
          <p>{activeCfg.summary}</p>
        </div>

        <p className="dossier-text" style={{ fontSize: '0.83rem' }}>
          <strong>La gran revelación:</strong> un automóvil moderno como el Mazda 3 2026 ya opera exactamente con la misma arquitectura que un robot industrial —solo que sus actuadores empujan gasolina, aire y frenos en lugar de pinzas robóticas.
        </p>
      </div>
    </div>
  );
}
