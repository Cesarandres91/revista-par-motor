import React, { useEffect, useRef, useState } from 'react';
import { Activity, AlertTriangle, RotateCcw, Zap } from 'lucide-react';

const CONTROL_MODES = {
  open: {
    label: 'Lazo Abierto (Volvo fijo)',
    short: 'Lazo Abierto Real (sin retorno)',
    color: '#9BA3B0',
    sensor: 'NINGUNO (Flecha rota)',
    brain: 'Pedal / Carburador fijo',
    actuator: 'Mariposa fija sin corrección',
    kp: 0,
    ki: 0,
    kd: 0,
    delayMs: 0,
    summary:
      'Verdadero lazo abierto: si fijas el acelerador o el carburador sin sensor O₂, al entrar en una subida sostenida del 12 % la velocidad cae y JAMÁS vuelve sola a 80 km/h.',
  },
  human: {
    label: 'Humano (~400 ms)',
    short: 'Lazo Cerrado Humano (alta latencia)',
    color: '#E0A33A',
    sensor: 'Ojo y velocímetro',
    brain: 'Reflejos humanos (~400 ms)',
    actuator: 'Pie sobre cable mecánico',
    kp: 0.72,
    ki: 0.14,
    kd: 0.18,
    delayMs: 400,
    summary:
      'Aquí SÍ hay lazo cerrado (human-in-the-loop), pero con ~400 ms de retardo neuromuscular: reaccionas tarde ante la subida y provocas oscilación antes de estabilizar.',
  },
  mazda: {
    label: 'ECU Mazda 3 (1 ms)',
    short: 'Lazo Cerrado Mecatrónico · ECU',
    color: '#F04E32',
    sensor: 'MAF + O₂ + Ruedas + Volante',
    brain: 'ECU 32-bit (1.000 Hz)',
    actuator: 'Inyectores GDI + Acelerador elec.',
    kp: 1.9,
    ki: 0.95,
    kd: 0.55,
    delayMs: 10,
    summary:
      'La ECU corrige 1.000 veces por segundo mediante la red CAN-bus: elimina el error estacionario en subida casi sin que notes la caída de velocidad.',
  },
  robot: {
    label: 'Robot PID',
    short: 'Control PID con Anti-Windup',
    color: '#5AC48D',
    sensor: 'LiDAR + IMU + Encoders 10 kHz',
    brain: 'Planificador IA + PID Real',
    actuator: 'Servos BLDC / Torque Vectoring',
    kp: 2.8,
    ki: 1.5,
    kd: 0.95,
    delayMs: 0,
    summary:
      'Controlador PID completo (Proporcional + Integral + Derivativo con anti-windup). En Modo Ingeniería puedes mover Kp, Ki, Kd y latencia para experimentar qué pasa si Ki = 0.',
  },
};

export default function ControlLoopSim({ engMode, isVisible, onMissionComplete }) {
  const canvasRef = useRef(null);
  const [subView, setSubView] = useState('pid'); // 'pid' | 'obd'
  const [mode, setMode] = useState('human');

  // Sustained physical loads (not fake impulses!)
  const [hillActive, setHillActive] = useState(true); // 12% sustained grade load
  const [wetRoad, setWetRoad] = useState(false); // Caps tractive force <= mu * N (NEVER adds speed!)

  // Editable Engineering PID params
  const [kp, setKp] = useState(CONTROL_MODES.human.kp);
  const [ki, setKi] = useState(CONTROL_MODES.human.ki);
  const [kd, setKd] = useState(CONTROL_MODES.human.kd);
  const [delayMs, setDelayMs] = useState(CONTROL_MODES.human.delayMs);

  // OBD-II / ECU Live state
  const [obdThrottle, setObdThrottle] = useState(25); // >82% enters Open Loop WOT (~12.5:1)
  const [obdFault, setObdFault] = useState('none'); // 'none' | 'vacuum' | 'maf' | 'o2cold'

  // Fixed-timestep ring buffer indexed by REAL milliseconds (60 / 120 / 144 Hz invariant!)
  const target = 80; // km/h
  const simRef = useRef({
    val: 80,
    vel: 0,
    integral: 0,
    prevErr: 0,
    ring: Array(120).fill(80), // 120 samples @ 10 ms = 1200 ms history!
    history: Array(160).fill(80),
    accTime: 0,
    peakOvershoot: 0,
    elapsedSinceStep: 0,
    settledSec: null,
  });

  const [metrics, setMetrics] = useState({ current: 80, steadyErr: 0, overshootPct: 0, settleSec: '—' });

  const applyPreset = (m) => {
    setMode(m);
    const c = CONTROL_MODES[m];
    setKp(c.kp);
    setKi(c.ki);
    setKd(c.kd);
    setDelayMs(c.delayMs);
    simRef.current = {
      val: 80,
      vel: 0,
      integral: 0,
      prevErr: 0,
      ring: Array(120).fill(80),
      history: Array(160).fill(80),
      accTime: 0,
      peakOvershoot: 0,
      elapsedSinceStep: 0,
      settledSec: null,
    };
  };

  useEffect(() => {
    if (!isVisible || subView !== 'pid') return undefined;
    let rafId;
    let last = performance.now();
    let uiAcc = 0;

    // Fixed 10ms physics sub-step -> 100% identical on 60Hz, 120Hz and 144Hz monitors!
    const DT_FIXED = 0.01;
    const cfg = CONTROL_MODES[mode];

    const stepPhysics = () => {
      const s = simRef.current;
      // Ring buffer sample at real millisecond delay
      const delaySteps = Math.max(0, Math.min(115, Math.round(delayMs / 10)));
      const sensedVal = s.ring[s.ring.length - 1 - delaySteps];

      // Sustained gravity load on 12% hill (real downward drag, constant while active)
      const hillDrag = hillActive ? 14.5 : 0;
      const baseCruiseForce = 12.0; // steady throttle for 80 km/h on flat road
      const aeroDrag = 0.15 * s.val; // balances baseCruiseForce at 80 km/h

      let uControl = 0;
      if (mode !== 'open') {
        const err = target - sensedVal;
        const dErr = (err - s.prevErr) / DT_FIXED;
        s.prevErr = err;

        // Integral with anti-windup clamping!
        s.integral = Math.max(-28, Math.min(28, s.integral + err * DT_FIXED));
        uControl = kp * err + ki * s.integral + kd * dErr * 0.14;
      }

      // Physical traction limit: wet/slippery road caps max deliverable forward force (mu * N)!
      const maxTractionForce = wetRoad ? 19.5 : 46.0;
      const totalDriveForce = Math.max(-18, Math.min(maxTractionForce, baseCruiseForce + uControl));

      const accel = (totalDriveForce - aeroDrag - hillDrag) * 0.85;
      s.vel = s.vel * 0.88 + accel * DT_FIXED * 4.5;
      s.val = Math.max(25, Math.min(115, s.val + s.vel));

      s.ring.push(s.val);
      if (s.ring.length > 120) s.ring.shift();

      s.elapsedSinceStep += DT_FIXED;
      const over = s.val - target;
      if (over > s.peakOvershoot) s.peakOvershoot = over;
      if (s.elapsedSinceStep > 0.6 && Math.abs(target - s.val) < 1.2 && s.settledSec === null) {
        s.settledSec = s.elapsedSinceStep;
      }
    };

    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const s = simRef.current;
      s.accTime += dt;
      while (s.accTime >= DT_FIXED) {
        stepPhysics();
        s.accTime -= DT_FIXED;
      }

      uiAcc += dt;
      if (uiAcc >= 0.04) {
        uiAcc = 0;
        s.history.push(s.val);
        if (s.history.length > 160) s.history.shift();
        setMetrics({
          current: s.val.toFixed(1),
          steadyErr: (s.val - target).toFixed(1),
          overshootPct: Math.round((s.peakOvershoot / target) * 100),
          settleSec: s.settledSec ? `${s.settledSec.toFixed(1)} s` : 'Oscilando / Caído',
        });
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#0F1218';
        ctx.fillRect(0, 0, W, H);

        // TOP HALF: BLOCK DIAGRAM
        const boxes = [
          { x: 22, y: 24, w: 176, h: 72, title: '1. SENSORES', sub: cfg.sensor },
          { x: 232, y: 24, w: 176, h: 72, title: '2. CONTROLADOR', sub: cfg.brain },
          { x: 442, y: 24, w: 176, h: 72, title: '3. ACTUADORES', sub: cfg.actuator },
        ];

        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(198, 60);
        ctx.lineTo(232, 60);
        ctx.moveTo(408, 60);
        ctx.lineTo(442, 60);
        ctx.stroke();

        // Feedback Return Arrow — VISUALLY BROKEN IN TRUE OPEN LOOP!
        if (mode === 'open') {
          ctx.strokeStyle = '#D9381E';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(530, 96);
          ctx.lineTo(530, 122);
          ctx.lineTo(360, 122);
          ctx.moveTo(280, 122);
          ctx.lineTo(110, 122);
          ctx.lineTo(110, 96);
          ctx.stroke();
          // Big red X showing broken loop!
          ctx.strokeStyle = '#F04E32';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(310, 112);
          ctx.lineTo(330, 132);
          ctx.moveTo(330, 112);
          ctx.lineTo(310, 132);
          ctx.stroke();
          ctx.fillStyle = '#FF7D63';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('SIN REALIMENTACIÓN (LAZO ABIERTO PURO)', 195, 144);
        } else {
          const tNow = performance.now() * 0.004;
          ctx.strokeStyle = 'rgba(255,255,255,0.34)';
          ctx.setLineDash([6, 6]);
          ctx.lineDashOffset = tNow * 16;
          ctx.beginPath();
          ctx.moveTo(530, 96);
          ctx.lineTo(530, 122);
          ctx.lineTo(110, 122);
          ctx.lineTo(110, 96);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#8F98A8';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText(`← LAZO CERRADO · RETARDO REAL: ${delayMs} ms (INMUNE A 120/144 Hz)`, 136, 142);
        }

        boxes.forEach((b) => {
          ctx.fillStyle = '#181D27';
          ctx.strokeStyle = mode === 'open' && b.title.startsWith('1') ? '#D9381E' : 'rgba(255,255,255,0.2)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(b.x, b.y, b.w, b.h, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = cfg.color;
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText(b.title, b.x + 10, b.y + 20);
          ctx.fillStyle = '#F2EDE2';
          ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
          const words = b.sub.split(' ');
          let l1 = '';
          let l2 = '';
          words.forEach((w) => {
            if ((l1 + ' ' + w).length < 23) l1 = (l1 + ' ' + w).trim();
            else l2 = (l2 + ' ' + w).trim();
          });
          ctx.fillText(l1, b.x + 10, b.y + 42);
          if (l2) ctx.fillText(l2, b.x + 10, b.y + 58);
        });

        // BOTTOM HALF: LIVE OSCILLOSCOPE
        const gx = 22;
        const gy = 160;
        const gw = W - 44;
        const gh = 228;
        ctx.fillStyle = '#0A0D12';
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(gx, gy, gw, gh);
        ctx.strokeRect(gx, gy, gw, gh);

        const valToY = (v) => gy + gh - ((v - 25) / 95) * gh;
        const targetY = valToY(target);

        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(gx, targetY);
        ctx.lineTo(gx + gw, targetY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#B8C0CC';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(
          `OBJETIVO: 80 KM/H · ${hillActive ? 'CARGA SOSTENIDA SUBIDA 12 %' : 'TERRENO PLANO'}${wetRoad ? ' · TRACCIÓN LIMITADA μ·N' : ''}`,
          gx + 10,
          targetY - 8,
        );

        const hist = s.history;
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

        const lastY = valToY(hist[hist.length - 1]);
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.arc(gx + gw, lastY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        if (ki === 0 && mode !== 'open' && hillActive) {
          ctx.fillStyle = '#E0A33A';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('SIN INTEGRAL (Ki=0): ERROR ESTACIONARIO PERSISTE EN SUBIDA', gx + 10, gy + gh - 12);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [mode, kp, ki, kd, delayMs, hillActive, wetRoad, isVisible, subView]);

  // Computed live OBD-II Telemetry for Sub-tab 2
  const isWot = obdThrottle >= 82;
  const obdLoopStatus = obdFault === 'o2cold' ? 'OPEN LOOP (SONDA O₂ FRÍA <300 °C)' : isWot ? 'OPEN LOOP (WOT · ENRIQUECIMIENTO)' : 'CLOSED LOOP (LAMBDA ACTIVA)';
  const mafGSec = (3.2 + (obdThrottle / 100) * 68) * (obdFault === 'maf' ? 0.72 : 1.0);
  const stftPct =
    obdFault === 'o2cold' || isWot
      ? 0.0
      : obdFault === 'vacuum'
        ? +18.4
        : obdFault === 'maf'
          ? +14.2
          : +0.8;
  const afr =
    obdFault === 'o2cold'
      ? 13.4
      : isWot
        ? 12.5
        : obdFault === 'vacuum'
          ? 15.6
          : obdFault === 'maf'
            ? 15.3
            : 14.7;
  const obdCode =
    obdFault === 'vacuum'
      ? 'P0171 — Mezcla pobre (fuga de vacío detectada por STFT > +15 %)'
      : obdFault === 'maf'
        ? 'P0101 — Rango/rendimiento sensor MAF sucio (lee menos aire real)'
        : obdFault === 'o2cold'
          ? 'P0135 — Calefactor Sonda O₂ lento (ECU forzada en OPEN LOOP)'
          : 'SIN CÓDIGOS DE FALLA (SISTEMA OK · MONITORES READY)';

  const activeCfg = CONTROL_MODES[mode];

  return (
    <div className="sim-panel">
      <div className="sim-canvas-stage">
        <div className="segmented-bar" style={{ marginBottom: 4 }}>
          <button type="button" className={`seg-btn ${subView === 'pid' ? 'active' : ''}`} onClick={() => setSubView('pid')}>
            <Zap size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Lazo de Control y PID
          </button>
          <button
            type="button"
            className={`seg-btn ${subView === 'obd' ? 'active' : ''}`}
            onClick={() => {
              setSubView('obd');
              if (onMissionComplete) onMissionComplete('sim4-obd');
            }}
          >
            <Activity size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} /> ECU y OBD-II en Vivo
          </button>
        </div>

        {subView === 'pid' ? (
          <>
            <canvas ref={canvasRef} width={640} height={405} aria-label="Osciloscopio de lazo abierto, lazo cerrado humano, ECU y PID robótico" />
            <div className="sim-telemetry-bar">
              <div className="telemetry-box">
                <small>Velocidad actual</small>
                <strong style={{ color: activeCfg.color }}>{metrics.current} km/h</strong>
              </div>
              <div className="telemetry-box">
                <small>Error estacionario</small>
                <strong>{metrics.steadyErr} km/h</strong>
              </div>
              <div className="telemetry-box">
                <small>Sobreimpulso</small>
                <strong>{metrics.overshootPct} %</strong>
              </div>
              <div className="telemetry-box">
                <small>Establecimiento</small>
                <strong>{metrics.settleSec}</strong>
              </div>
            </div>
          </>
        ) : (
          <div className="obd-console">
            <div className="obd-status-bar" data-open={obdLoopStatus.startsWith('OPEN')}>
              <span>ESTADO ECU: <strong>{obdLoopStatus}</strong></span>
              <span>BUS CAN · 500 kbps</span>
            </div>

            <div className="obd-grid">
              <div className="obd-gauge">
                <small>Sensor MAF (Aire)</small>
                <strong>{mafGSec.toFixed(1)} g/s</strong>
                <span>Balanza de masa de aire</span>
              </div>
              <div className="obd-gauge">
                <small>Relación AFR (Sonda O₂)</small>
                <strong style={{ color: Math.abs(afr - 14.7) < 0.2 ? '#5AC48D' : '#E0A33A' }}>{afr.toFixed(1)} : 1</strong>
                <span>{isWot ? 'Rica para proteger motor a fondo' : 'Meta 14,7:1 en masa'}</span>
              </div>
              <div className="obd-gauge">
                <small>Fuel Trim Corto (STFT)</small>
                <strong style={{ color: Math.abs(stftPct) > 10 ? '#F04E32' : '#5AC48D' }}>
                  {stftPct >= 0 ? `+${stftPct.toFixed(1)}` : stftPct.toFixed(1)} %
                </strong>
                <span>Corrección instantánea ECU</span>
              </div>
              <div className="obd-gauge">
                <small>Avance Chispa</small>
                <strong style={{ color: '#6ED2FF' }}>{Math.round(12 + (obdThrottle / 100) * 20)}° APMS</strong>
                <span>Calculado cada milisegundo</span>
              </div>
            </div>

            <div className={`obd-dtc-box ${obdFault !== 'none' ? 'fault' : ''}`}>
              <AlertTriangle size={16} />
              <div>
                <small>LECTURA PUERTO OBD-II</small>
                <strong>{obdCode}</strong>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: '0.8rem', color: '#B8C0CC', lineHeight: 1.5 }}>
              <strong>Puente histórico a la Robótica:</strong> el protocolo <strong>CAN-bus</strong> con el que hoy se comunican brazos industriales y robots autónomos fue inventado por Bosch en los años 80 específicamente para conectar estas ECU, módulos ABS y sensores dentro de un automóvil.
            </p>
          </div>
        )}
      </div>

      <div className="sim-controls-col">
        <div>
          <span className="dossier-block-label">Simulador 04 · Teoría de Control, ECU y Robótica</span>
          <h3>{subView === 'pid' ? 'Lazo abierto real vs. Humano vs. PID' : 'Inyecta fallas en una ECU Mazda 3 (OBD-II)'}</h3>
        </div>

        {subView === 'pid' ? (
          <>
            <div className="control-group">
              <div className="control-label-row"><span>Arquitectura de control</span></div>
              <div className="segmented-bar">
                {Object.entries(CONTROL_MODES).map(([key, item]) => (
                  <button key={key} type="button" className={`seg-btn ${mode === key ? 'active' : ''}`} onClick={() => applyPreset(key)}>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <div className="control-label-row"><span>Perturbaciones físicas sostenidas</span></div>
              <div className="segmented-bar">
                <button type="button" className={`seg-btn ${hillActive ? 'active' : ''}`} onClick={() => setHillActive((v) => !v)}>
                  {hillActive ? 'Subida 12 %: ACTIVA' : 'Activar subida 12 %'}
                </button>
                <button type="button" className={`seg-btn ${wetRoad ? 'active' : ''}`} onClick={() => setWetRoad((v) => !v)}>
                  {wetRoad ? 'Piso mojado (límite μ·N)' : 'Asfalto seco'}
                </button>
                <button type="button" className="seg-btn" onClick={() => applyPreset(mode)}>
                  <RotateCcw size={13} style={{ verticalAlign: 'middle' }} /> Reset
                </button>
              </div>
            </div>

            {engMode && mode !== 'open' && (
              <div className="eng-drawer">
                <h4 className="dossier-block-label">Modo Ingeniería · Calibración PID (prueba Ki = 0)</h4>
                <div className="control-group" style={{ gap: 4 }}>
                  <div className="control-label-row"><span>Kp (Proporcional)</span><span>{kp.toFixed(2)}</span></div>
                  <input type="range" min={0.1} max={4.5} step={0.1} value={kp} onChange={(e) => setKp(Number(e.target.value))} />
                  <div className="control-label-row"><span>Ki (Integral anti-windup)</span><span>{ki.toFixed(2)}</span></div>
                  <input type="range" min={0} max={2.5} step={0.05} value={ki} onChange={(e) => setKi(Number(e.target.value))} />
                  <div className="control-label-row"><span>Kd (Derivativo amortigua)</span><span>{kd.toFixed(2)}</span></div>
                  <input type="range" min={0} max={2.0} step={0.05} value={kd} onChange={(e) => setKd(Number(e.target.value))} />
                  <div className="control-label-row"><span>Latencia sensor-cerebro</span><span>{delayMs} ms</span></div>
                  <input type="range" min={0} max={600} step={20} value={delayMs} onChange={(e) => setDelayMs(Number(e.target.value))} />
                </div>
              </div>
            )}

            <div className="phase-explain-box" style={{ borderLeftColor: activeCfg.color }}>
              <strong>{activeCfg.short}</strong>
              <p>{activeCfg.summary}</p>
            </div>
          </>
        ) : (
          <>
            <div className="control-group">
              <div className="control-label-row">
                <span>Posición del acelerador (pasa de 82 % para WOT)</span>
                <span>{obdThrottle} %</span>
              </div>
              <input type="range" min={5} max={100} step={5} value={obdThrottle} onChange={(e) => setObdThrottle(Number(e.target.value))} />
            </div>

            <div className="control-group">
              <div className="control-label-row"><span>Inyectar falla real para diagnosticar</span></div>
              <div className="segmented-bar">
                <button type="button" className={`seg-btn ${obdFault === 'none' ? 'active' : ''}`} onClick={() => setObdFault('none')}>
                  Motor sano
                </button>
                <button type="button" className={`seg-btn ${obdFault === 'vacuum' ? 'active' : ''}`} onClick={() => setObdFault('vacuum')}>
                  Fuga de vacío
                </button>
                <button type="button" className={`seg-btn ${obdFault === 'maf' ? 'active' : ''}`} onClick={() => setObdFault('maf')}>
                  MAF sucio
                </button>
                <button type="button" className={`seg-btn ${obdFault === 'o2cold' ? 'active' : ''}`} onClick={() => setObdFault('o2cold')}>
                  Sonda O₂ fría
                </button>
              </div>
            </div>

            <div className="phase-explain-box">
              <strong>Cómo razona un diagnosticador de verdad</strong>
              <p>
                Con aceleración normal el motor opera en <strong>Closed Loop (14,7:1)</strong> gracias a la Sonda Lambda. Al pisar a fondo (<strong>WOT &gt; 82 %</strong>) la ECU pasa intencionalmente a <strong>Open Loop enriquecido (~12,5:1)</strong> para enfriar pistones y dar potencia máxima. Si la Sonda O₂ está fría (&lt;300 °C), queda atrapada en <strong>Open Loop</strong>.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
