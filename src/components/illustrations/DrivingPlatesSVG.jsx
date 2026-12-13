import React, { useEffect, useRef, useState } from 'react';

/**
 * Láminas animadas editoriales PAR MOTOR (reemplazo vectorial de alta nitidez para los 4 GIFs heredados):
 * - Cero marcas de agua de proyectos previos ("MI MAZDA 3").
 * - Adaptables a modo Papel (claro) y modo Taller (oscuro).
 * - Pausa automática fuera de pantalla vía IntersectionObserver.
 */
export default function DrivingPlatesSVG({ kind, className = '' }) {
  const wrapRef = useRef(null);
  const [phase, setPhase] = useState(0); // normalized 0..1 loop
  const [paused, setPaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    let visible = true;
    const obs = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.1 },
    );
    obs.observe(el);

    let rafId = 0;
    let last = performance.now();
    const durations = {
      'motor-4t': 5200,
      curva: 5600,
      suspension: 5000,
      paralelo: 8400,
    };
    const period = durations[kind] || 5500;
    let acc = 0;

    const tick = (now) => {
      const dt = Math.max(0, Math.min(80, now - last));
      last = now;
      if (visible && !pausedRef.current) {
        acc = ((acc + dt) % period + period) % period;
        setPhase(acc / period);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, [kind]);

  return (
    <div ref={wrapRef} className={`driving-plate-host ${className}`}>
      {kind === 'motor-4t' && <OttoFourStrokePlate t={phase} />}
      {kind === 'curva' && <CorneringLinePlate t={phase} />}
      {kind === 'suspension' && <SuspensionRollPlate t={phase} />}
      {kind === 'paralelo' && <ParallelParkingPlate t={phase} />}
      <button
        type="button"
        className="driving-plate-ctrl"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? 'Reanudar animación de lámina' : 'Pausar animación de lámina'}
      >
        {paused ? '▶ Reanudar' : '❚❚ Pausa'}
      </button>
    </div>
  );
}

/* ==================== 1. CICLO OTTO 4 TIEMPOS (4:3) ==================== */
function OttoFourStrokePlate({ t }) {
  const safeT = ((t % 1) + 1) % 1;
  const deg = safeT * 720;
  const rad = (deg * Math.PI) / 180;
  const strokeIdx = Math.max(0, Math.min(3, Math.floor(deg / 180)));
  const strokeMeta = [
    { num: '01', name: 'ADMISIÓN', desc: 'El pistón baja y aspira mezcla aire-combustible', color: '#1D6FA5' },
    { num: '02', name: 'COMPRESIÓN', desc: 'Válvulas cerradas: sube y comprime la carga', color: '#C4841D' },
    { num: '03', name: 'EXPLOSIÓN', desc: 'Chispa APMS: los gases empujan el pistón abajo', color: '#D9381E' },
    { num: '04', name: 'ESCAPE', desc: 'Sube el pistón y expulsa gases por el múltiple', color: '#788292' },
  ][strokeIdx];

  const crankCx = 320;
  const crankCy = 308;
  const crankR = 46;
  const rodL = 128;
  const pinX = crankCx + Math.sin(rad) * crankR;
  const pinY = crankCy - Math.cos(rad) * crankR;
  const dx = pinX - crankCx;
  const wristY = pinY - Math.sqrt(Math.max(100, rodL * rodL - dx * dx));
  const pistonTop = wristY - 26;

  // Valve lift (smooth sine lobe on stroke 0 = intake, stroke 3 = exhaust)
  const intakeLift = deg < 180 ? Math.sin((deg / 180) * Math.PI) * 14 : 0;
  const exhaustLift = deg >= 540 ? Math.sin(((deg - 540) / 180) * Math.PI) * 14 : 0;
  const sparkActive = deg >= 340 && deg <= 385;

  const gasFills = [
    'rgba(29, 111, 165, 0.34)',
    `rgba(196, 132, 29, ${0.22 + ((deg - 180) / 180) * 0.36})`,
    `rgba(217, 56, 30, ${0.65 - ((deg - 360) / 180) * 0.35})`,
    'rgba(120, 130, 146, 0.34)',
  ];

  return (
    <svg viewBox="0 0 640 480" className="driving-plate-svg" role="img" aria-label="Animación del ciclo Otto de 4 tiempos">
      <rect width="640" height="480" fill="#161920" />
      {/* Subtle blueprint grid */}
      <defs>
        <pattern id="dp-grid-4t" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="480" fill="url(#dp-grid-4t)" />

      {/* Top editorial folio */}
      <text x="24" y="28" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#9FA6B2" letterSpacing="1.1">
        PAR MOTOR · CICLO OTTO 4T (720°)
      </text>
      <text x="488" y="28" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill={strokeMeta.color}>
        {Math.round(deg)}°
      </text>

      {/* Intake & exhaust ports */}
      <path d="M 192 86 L 266 86 L 266 110 L 192 110 Z" fill="#1D6FA5" fillOpacity={intakeLift > 1 ? 0.36 : 0.14} />
      <path d="M 374 86 L 448 86 L 448 110 L 374 110 Z" fill="#788292" fillOpacity={exhaustLift > 1 ? 0.42 : 0.14} />
      <text x="226" y="76" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#4BA3DF">
        ADMISIÓN
      </text>
      <text x="414" y="76" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#A0A8B6">
        ESCAPE
      </text>

      {/* Cylinder walls */}
      <rect x="256" y="102" width="128" height="176" rx="4" fill="#1D222B" stroke="#7A8394" strokeWidth="3" />
      {/* Combustion chamber gas */}
      <rect x="259" y="105" width="122" height={Math.max(6, pistonTop - 105)} fill={gasFills[strokeIdx]} />

      {/* Intake Valve (left) */}
      <g transform={`translate(0, ${intakeLift})`}>
        <line x1="286" y1="62" x2="286" y2="105" stroke="#CBD2DC" strokeWidth="4" />
        <line x1="270" y1="105" x2="302" y2="105" stroke="#4BA3DF" strokeWidth="5.5" strokeLinecap="round" />
      </g>
      {/* Exhaust Valve (right) */}
      <g transform={`translate(0, ${exhaustLift})`}>
        <line x1="354" y1="62" x2="354" y2="105" stroke="#CBD2DC" strokeWidth="4" />
        <line x1="338" y1="105" x2="370" y2="105" stroke="#E06C53" strokeWidth="5.5" strokeLinecap="round" />
      </g>

      {/* Spark plug center */}
      <rect x="315" y="64" width="10" height="42" rx="2" fill="#F5F2EB" stroke="#2D3340" strokeWidth="1.5" />
      {sparkActive && (
        <g>
          <circle cx="320" cy="113" r="14" fill="#59C4FF" fillOpacity="0.45" />
          <path d="M 316 106 L 323 113 L 318 114 L 324 122" fill="none" stroke="#FFFDF9" strokeWidth="2.4" />
        </g>
      )}

      {/* Crankcase circle */}
      <circle cx={crankCx} cy={crankCy} r="62" fill="#1A1E26" stroke="#4B5363" strokeWidth="2.2" />
      <circle cx={crankCx} cy={crankCy} r={crankR} fill="none" stroke="#4B5363" strokeWidth="1.4" strokeDasharray="4 4" />

      {/* Connecting rod */}
      <line x1={crankCx} y1={wristY} x2={pinX} y2={pinY} stroke="#7F8899" strokeWidth="11" strokeLinecap="round" />
      <line x1={crankCx} y1={wristY} x2={pinX} y2={pinY} stroke="#D5DCE6" strokeWidth="4" strokeLinecap="round" />

      {/* Crank arm & pin */}
      <line x1={crankCx} y1={crankCy} x2={pinX} y2={pinY} stroke="#505869" strokeWidth="14" strokeLinecap="round" />
      <circle cx={crankCx} cy={crankCy} r="9" fill="#9FA8B8" stroke="#161920" strokeWidth="2" />
      <circle cx={pinX} cy={pinY} r="7.5" fill={strokeMeta.color} stroke="#FFFDF9" strokeWidth="1.6" />

      {/* Piston */}
      <rect x="261" y={pistonTop} width="118" height="44" rx="4" fill="#C4CCD8" stroke="#161920" strokeWidth="2" />
      <line x1="262" y1={pistonTop + 9} x2="378" y2={pistonTop + 9} stroke="#232832" strokeWidth="2.4" />
      <line x1="262" y1={pistonTop + 15} x2="378" y2={pistonTop + 15} stroke="#232832" strokeWidth="2.4" />
      <circle cx={crankCx} cy={wristY} r="7" fill="#323844" stroke="#F5F2EB" strokeWidth="1.5" />

      {/* Bottom 4-stroke progress strip */}
      <rect x="0" y="388" width="640" height="92" fill="#101217" />
      <line x1="0" y1="388" x2="640" y2="388" stroke="#2D323D" strokeWidth="1.5" />
      <text x="24" y="422" fontFamily="Barlow Condensed, sans-serif" fontSize="26" fontWeight="800" fill={strokeMeta.color} letterSpacing="0.8">
        {strokeMeta.num} · {strokeMeta.name}
      </text>
      <text x="24" y="446" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13.5" fill="#DCE1EA">
        {strokeMeta.desc}
      </text>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={24 + i * 150}
          y="462"
          width="138"
          height="5"
          rx="2.5"
          fill={i === strokeIdx ? strokeMeta.color : '#2A2F3A'}
        />
      ))}
    </svg>
  );
}

/* ==================== 2. TRAZADA EN CURVA Y VÉRTICE (4:3) ==================== */
function CorneringLinePlate({ t }) {
  const safeT = ((t % 1) + 1) % 1;
  // Exact 3-segment smooth Bezier racing line matching the dashed strokes:
  // Seg 1 (0..0.24): straight braking (136,364) -> (136,226)
  // Seg 2 (0.24..0.58): quad Bezier (136,226) ctrl(146,154) -> apex (248,186)
  // Seg 3 (0.58..1.00): quad Bezier (248,186) ctrl(368,176) -> exit (566,94)
  let cx = 136;
  let cy = 364;
  let dx = 0;
  let dy = -1;

  if (safeT < 0.24) {
    const u = safeT / 0.24;
    cx = 136;
    cy = 364 + (226 - 364) * u;
    dx = 0;
    dy = -138;
  } else if (safeT < 0.58) {
    const u = (safeT - 0.24) / 0.34;
    const om = 1 - u;
    cx = om * om * 136 + 2 * om * u * 146 + u * u * 248;
    cy = om * om * 226 + 2 * om * u * 154 + u * u * 186;
    dx = 2 * om * (146 - 136) + 2 * u * (248 - 146);
    dy = 2 * om * (154 - 226) + 2 * u * (186 - 154);
  } else {
    const u = (safeT - 0.58) / 0.42;
    const om = 1 - u;
    cx = om * om * 248 + 2 * om * u * 368 + u * u * 566;
    cy = om * om * 186 + 2 * om * u * 176 + u * u * 94;
    dx = 2 * om * (368 - 248) + 2 * u * (566 - 368);
    dy = 2 * om * (176 - 186) + 2 * u * (94 - 176);
  }
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

  const stepIdx = safeT < 0.24 ? 0 : safeT < 0.5 ? 1 : safeT < 0.72 ? 2 : 3;
  const steps = [
    { num: '01', name: 'FRENA EN RECTA', desc: 'Borde exterior: transfiere peso adelante antes de girar', color: '#D9381E' },
    { num: '02', name: 'ATAQUE PROGRESIVO', desc: 'Un solo giro limpio del volante apuntando al vértice', color: '#E0A33A' },
    { num: '03', name: 'VÉRTICE (ÁPICE)', desc: 'Roza el interior con gas parejo y mirada hacia la salida', color: '#4BA3DF' },
    { num: '04', name: 'ENDEREZA Y ACELERA', desc: 'Abre volante suavemente aprovechando todo el ancho', color: '#5AC48D' },
  ][stepIdx];

  return (
    <svg viewBox="0 0 640 480" className="driving-plate-svg" role="img" aria-label="Animación de trazada óptima en curva">
      <rect width="640" height="480" fill="#161920" />

      <text x="24" y="28" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#9FA6B2" letterSpacing="1.1">
        PAR MOTOR · TRAZADA DE CURVA (VÉRTICE)
      </text>

      {/* Road surface */}
      <path
        d="M 104 388 L 104 220 Q 104 68 256 68 L 604 68 L 604 198 L 310 198 Q 238 198 238 270 L 238 388 Z"
        fill="#2E3440"
        stroke="#4D5666"
        strokeWidth="2"
      />
      {/* Center dashed lane line */}
      <path
        d="M 171 388 L 171 236 Q 171 133 274 133 L 604 133"
        fill="none"
        stroke="rgba(255,253,249,0.28)"
        strokeWidth="2.5"
        strokeDasharray="10 10"
      />
      {/* Inner apex curb */}
      <path d="M 238 255 Q 238 198 295 198" fill="none" stroke="#D9381E" strokeWidth="7" strokeDasharray="10 8" />
      <circle cx="256" cy="216" r="6" fill="#4BA3DF" stroke="#FFFDF9" strokeWidth="2" />
      <text x="274" y="236" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#4BA3DF">
        VÉRTICE (ÁPICE)
      </text>

      {/* Color-coded racing trajectory */}
      <path d="M 136 364 L 136 226" fill="none" stroke="#D9381E" strokeWidth="4" strokeDasharray="7 5" />
      <path d="M 136 226 Q 146 154 248 186" fill="none" stroke="#E0A33A" strokeWidth="4" strokeDasharray="7 5" />
      <path d="M 248 186 Q 368 176 566 94" fill="none" stroke="#5AC48D" strokeWidth="4" strokeDasharray="7 5" />

      {/* Animated Car silhouette */}
      <g transform={`translate(${cx}, ${cy}) rotate(${angle})`}>
        <rect x="-22" y="-11" width="44" height="22" rx="6" fill="#E8DFCF" stroke="#141518" strokeWidth="2" />
        <rect x="-6" y="-8.5" width="16" height="17" rx="3" fill="#232B38" />
        <rect x="16" y="-8" width="4" height="5" rx="1" fill="#F2B824" />
        <rect x="16" y="3" width="4" height="5" rx="1" fill="#F2B824" />
        {stepIdx === 0 && (
          <>
            <rect x="-22" y="-9" width="4" height="6" fill="#FF3B24" />
            <rect x="-22" y="3" width="4" height="6" fill="#FF3B24" />
          </>
        )}
      </g>

      {/* Bottom editorial readout */}
      <rect x="0" y="388" width="640" height="92" fill="#101217" />
      <line x1="0" y1="388" x2="640" y2="388" stroke="#2D323D" strokeWidth="1.5" />
      <text x="24" y="422" fontFamily="Barlow Condensed, sans-serif" fontSize="26" fontWeight="800" fill={steps.color} letterSpacing="0.8">
        {steps.num} · {steps.name}
      </text>
      <text x="24" y="446" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13.5" fill="#DCE1EA">
        {steps.desc}
      </text>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={24 + i * 150} y="462" width="138" height="5" rx="2.5" fill={i === stepIdx ? steps.color : '#2A2F3A'} />
      ))}
    </svg>
  );
}

/* ==================== 3. BALANCEO DE SUSPENSIÓN EN CURVA (4:3) ==================== */
function SuspensionRollPlate({ t }) {
  const safeT = ((t % 1) + 1) % 1;
  // Smooth bell curve of cornering load (0 -> peak -> 0)
  const load = safeT < 0.15 ? 0 : safeT < 0.75 ? Math.sin(((safeT - 0.15) / 0.6) * Math.PI) : 0;
  const softRoll = load * 6.2; // degrees
  const firmRoll = load * 2.4;

  const stepIdx = load < 0.15 ? (safeT < 0.5 ? 0 : 2) : 1;
  const meta = [
    { num: '01', name: 'RECTA · PESO EQUILIBRADO', desc: 'Ambos ejes reparten carga 50/50 entre rueda izquierda y derecha', color: '#4BA3DF' },
    { num: '02', name: 'CURVA A LA IZQUIERDA · TRANSFERENCIA LATERAL', desc: 'La inercia carga el costado derecho: el conjunto blando inclina más', color: '#E0A33A' },
    { num: '03', name: 'SALIDA · ESTABILIZACIÓN', desc: 'Los amortiguadores frenan el rebote para devolver aplomo al neumático', color: '#5AC48D' },
  ][stepIdx];

  const renderCarRear = (cx, rollDeg, label, accent, sub) => {
    // Total lateral load transfer in the same corner depends primarily on ay * hCG / track
    // (slightly higher with softer roll due to small CG lateral shift), not linearly on roll angle.
    const outerLoadPct = Math.round(50 + load * 17 + (rollDeg / 6.2) * 3);
    const innerLoadPct = 100 - outerLoadPct;
    return (
      <g transform={`translate(${cx}, 235)`}>
        <text x="0" y="-146" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill={accent}>
          {label}
        </text>
        <text x="0" y="-128" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10.5" fill="#9FA6B2">
          {sub}
        </text>

        {/* Reference vertical plumb line */}
        <line x1="0" y1="-108" x2="0" y2="80" stroke={accent} strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="5 4" />
        {/* Angle badge well above roof (zero collision!) */}
        <rect x="-34" y="-114" width="68" height="24" rx="4" fill="#101217" stroke={accent} strokeWidth="1.4" />
        <text x="0" y="-98" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="12.5" fontWeight="700" fill={accent}>
          {rollDeg.toFixed(1)}°
        </text>

        {/* Wheels touching asphalt */}
        <rect x="-86" y="42" width="32" height="44" rx="5" fill="#101217" stroke="#5E6778" strokeWidth="2" />
        <rect x="54" y="42" width="32" height="44" rx="5" fill="#101217" stroke={accent} strokeWidth="2" />

        {/* Rolling sprung body */}
        <g transform={`rotate(${rollDeg}, 0, 44)`}>
          {/* Greenhouse */}
          <path d="M -64 -16 L -48 -62 L 48 -62 L 64 -16 Z" fill="#2A3242" stroke="#D8D2C5" strokeWidth="2" />
          <path d="M -52 -20 L -40 -54 L 40 -54 L 52 -20 Z" fill="#4BA3DF" fillOpacity="0.22" />
          {/* Lower body */}
          <rect x="-86" y="-16" width="172" height="58" rx="8" fill="#323A4A" stroke="#D8D2C5" strokeWidth="2" />
          {/* Taillights */}
          <rect x="-78" y="-4" width="24" height="14" rx="2" fill="#D9381E" />
          <rect x="54" y="-4" width="24" height="14" rx="2" fill="#D9381E" />
          {/* License plate */}
          <rect x="-24" y="2" width="48" height="16" rx="2" fill="#F5F2EB" />
          <text x="0" y="13" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#141518">
            PAR-245
          </text>
        </g>

        {/* Ground line + per-wheel load bars */}
        <line x1="-112" y1="86" x2="112" y2="86" stroke="#6F7888" strokeWidth="2.5" />
        <text x="-70" y="106" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="#9FA6B2">
          IZQ {innerLoadPct}%
        </text>
        <text x="70" y="106" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill={accent}>
          DER {outerLoadPct}%
        </text>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 640 480" className="driving-plate-svg" role="img" aria-label="Comparativa de inclinación de suspensión en curva">
      <rect width="640" height="480" fill="#161920" />
      <text x="24" y="28" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#9FA6B2" letterSpacing="1.1">
        PAR MOTOR · BALANCEO EN CURVA A LA IZQUIERDA
      </text>

      {renderCarRear(175, softRoll, 'SUSPENSIÓN DE SERIE', '#E0A33A', 'Más confort · mayor balanceo')}
      <line x1="320" y1="68" x2="320" y2="352" stroke="#2D323D" strokeWidth="1.5" strokeDasharray="4 4" />
      {renderCarRear(465, firmRoll, 'SUSPENSIÓN FIRME', '#5AC48D', 'Menor balanceo · más precisa')}

      <rect x="0" y="388" width="640" height="92" fill="#101217" />
      <line x1="0" y1="388" x2="640" y2="388" stroke="#2D323D" strokeWidth="1.5" />
      <text x="24" y="422" fontFamily="Barlow Condensed, sans-serif" fontSize="25" fontWeight="800" fill={meta.color} letterSpacing="0.7">
        {meta.num} · {meta.name}
      </text>
      <text x="24" y="446" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13.5" fill="#DCE1EA">
        {meta.desc}
      </text>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={24 + i * 202} y="462" width="188" height="5" rx="2.5" fill={i === stepIdx ? meta.color : '#2A2F3A'} />
      ))}
    </svg>
  );
}

/* ==================== 4. ESTACIONAMIENTO PARALELO 4 PASOS REALES (16:10 / 4:3) ==================== */
function ParallelParkingPlate({ t }) {
  const safeT = ((t % 1) + 1) % 1;
  // Smooth 4-stage interpolation (exact 1 -> 2 -> 3 -> 4!)
  // Stage 0 (0.00-0.22): aligned next to front car
  // Stage 1 (0.22-0.50): reverse + full right lock -> 45 deg
  // Stage 2 (0.50-0.72): wheels straight -> slide straight back into slot
  // Stage 3 (0.72-1.00): full left lock -> swing nose in & straighten
  let x = 445;
  let y = 132;
  let ang = 0;
  let wheelSteer = 0;
  let stepIdx = 0;

  const ease = (u) => u * u * (3 - 2 * u);

  if (safeT < 0.20) {
    stepIdx = 0;
    const u = ease(safeT / 0.20);
    x = 420 + u * 28;
    y = 132;
    ang = 0;
    wheelSteer = 0;
  } else if (safeT < 0.48) {
    stepIdx = 1;
    const u = ease((safeT - 0.20) / 0.28);
    x = 448 - u * 74;
    y = 132 + u * 44;
    ang = -u * 38;
    wheelSteer = 32;
  } else if (safeT < 0.72) {
    stepIdx = 2;
    const u = ease((safeT - 0.48) / 0.24);
    x = 374 - u * 52;
    y = 176 + u * 36;
    ang = -38;
    wheelSteer = 0;
  } else {
    stepIdx = 3;
    const u = ease(Math.min(1, (safeT - 0.72) / 0.22));
    x = 322 - u * 26;
    y = 212 + u * 20;
    ang = -38 * (1 - u);
    wheelSteer = u < 0.85 ? -32 : 0;
  }

  const stepMeta = [
    { num: '01', name: 'ALINÉATE EN PARALELO', desc: 'Ponte a ~50 cm del auto delantero, espejos o ejes traseros parejos', color: '#4BA3DF' },
    { num: '02', name: 'REVERSA · GIRO TOTAL A LA DERECHA', desc: 'Retrocede suave hasta ver el auto trasero completo (~40°–45°)', color: '#E0A33A' },
    { num: '03', name: 'ENDEREZA VOLANTE Y ENTRA', desc: 'Ruedas rectas hasta que tu espejo pase el parachoques delantero', color: '#D9381E' },
    { num: '04', name: 'CONTRAGIRO TOTAL Y CENTRA', desc: 'Gira a la izquierda: el eje trasero pivota y mete la trompa limpia', color: '#5AC48D' },
  ][stepIdx];

  return (
    <svg viewBox="0 0 640 400" className="driving-plate-svg" role="img" aria-label="Animación en 4 pasos de estacionamiento en paralelo">
      <rect width="640" height="400" fill="#181C24" />
      <text x="20" y="26" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#9FA6B2" letterSpacing="1.0">
        PAR MOTOR · ESTACIONAMIENTO PARALELO (EJE TRASERO = PIVOTE)
      </text>

      {/* Road area */}
      <rect x="0" y="42" width="640" height="222" fill="#2A303B" />
      {/* Dashed road centerline */}
      <line x1="0" y1="84" x2="640" y2="84" stroke="rgba(255,253,249,0.22)" strokeWidth="2" strokeDasharray="14 12" />
      {/* Curb & sidewalk (VEREDA) */}
      <rect x="0" y="264" width="640" height="44" fill="#3B414D" />
      <line x1="0" y1="264" x2="640" y2="264" stroke="#E0A33A" strokeWidth="3" />
      <text x="24" y="291" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#CBD2DC" letterSpacing="1.5">
        VEREDA / ACERA
      </text>
      <text x="616" y="291" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fill="#9FA6B2">
        ESPACIO LIBRE ≈ 6,5 – 7,0 M
      </text>

      {/* Parking bay target dashed box */}
      <rect x="220" y="206" width="166" height="52" rx="6" fill="rgba(90,196,141,0.08)" stroke="#5AC48D" strokeWidth="1.6" strokeDasharray="6 5" />

      {/* Parked Rear Car (left) */}
      <g transform="translate(115, 232)">
        <rect x="-58" y="-23" width="116" height="46" rx="9" fill="#464E5E" stroke="#141518" strokeWidth="2" />
        <rect x="-18" y="-18" width="44" height="36" rx="4" fill="#232833" />
        <text x="0" y="4" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#9FA6B2">
          AUTO ATRÁS
        </text>
      </g>

      {/* Parked Front Car (right) */}
      <g transform="translate(476, 232)">
        <rect x="-58" y="-23" width="116" height="46" rx="9" fill="#464E5E" stroke="#141518" strokeWidth="2" />
        <rect x="-18" y="-18" width="44" height="36" rx="4" fill="#232833" />
        <text x="0" y="4" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#9FA6B2">
          AUTO ADELANTE
        </text>
      </g>

      {/* Ideal S-curve trajectory path */}
      <path d="M 448 132 C 392 132, 360 226, 296 234" fill="none" stroke="#E0A33A" strokeWidth="2.6" strokeDasharray="6 5" opacity="0.7" />

      {/* Active maneuvering car with visible steerable front wheels & rear pivot dot */}
      <g transform={`translate(${x}, ${y}) rotate(${ang})`}>
        {/* Steerable front wheels (right side of car = front!) */}
        <g transform={`translate(34, -23) rotate(${wheelSteer})`}>
          <rect x="-9" y="-3.5" width="18" height="7" rx="2" fill="#101217" stroke="#E0A33A" strokeWidth="1.2" />
        </g>
        <g transform={`translate(34, 23) rotate(${wheelSteer})`}>
          <rect x="-9" y="-3.5" width="18" height="7" rx="2" fill="#101217" stroke="#E0A33A" strokeWidth="1.2" />
        </g>
        {/* Fixed rear wheels */}
        <rect x="-42" y="-26.5" width="18" height="7" rx="2" fill="#101217" stroke="#9FA6B2" strokeWidth="1" />
        <rect x="-42" y="19.5" width="18" height="7" rx="2" fill="#101217" stroke="#9FA6B2" strokeWidth="1" />

        {/* Car body */}
        <rect x="-56" y="-22" width="112" height="44" rx="9" fill="#E8DFCF" stroke="#141518" strokeWidth="2" />
        {/* Windshield (front-right) + roof */}
        <rect x="-24" y="-17" width="48" height="34" rx="4" fill="#242C3A" />
        <polygon points="18,-15 34,-13 34,13 18,15" fill="#4BA3DF" fillOpacity="0.6" />
        {/* Front arrow indicator */}
        <polygon points="40,-6 50,0 40,6" fill="#D9381E" />
        {/* Rear axle pivot point */}
        <circle cx="-33" cy="0" r="4.5" fill="#D9381E" stroke="#FFFDF9" strokeWidth="1.5" />
      </g>

      {/* Bottom editorial step readout (strictly 01 -> 02 -> 03 -> 04) */}
      <rect x="0" y="308" width="640" height="92" fill="#101217" />
      <line x1="0" y1="308" x2="640" y2="308" stroke="#2D323D" strokeWidth="1.5" />
      <text x="20" y="340" fontFamily="Barlow Condensed, sans-serif" fontSize="24" fontWeight="800" fill={stepMeta.color} letterSpacing="0.8">
        {stepMeta.num} · {stepMeta.name}
      </text>
      <text x="20" y="363" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fill="#DCE1EA">
        {stepMeta.desc}
      </text>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={20 + i * 152} y="379" width="142" height="5" rx="2.5" fill={i === stepIdx ? stepMeta.color : '#2A2F3A'} />
      ))}
    </svg>
  );
}
