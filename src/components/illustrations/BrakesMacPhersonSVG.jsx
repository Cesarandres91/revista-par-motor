import React from 'react';

/**
 * Lámina técnica editorial anatómicamente exacta (Volvo 245 RWD):
 * - Izquierda: Servofreno por vacío + cilindro maestro tándem + doble circuito triangular (2 cañerías independientes al cáliper delantero de 4 pistones) sobre disco ventilado LISO de calle (sin perforaciones racing).
 * - Derecha: Columna delantera MacPherson RWD pura con maza delantera NO motriz (punta de eje con tapa guardapolvo — CERO estrías ni palier homocinético).
 */
export default function BrakesMacPhersonSVG({ className = '' }) {
  return (
    <svg
      viewBox="0 0 720 450"
      className={`tech-svg-plate ${className}`}
      role="img"
      aria-label="Esquema técnico anatómico del servofreno con doble circuito triangular, disco ventilado liso y columna delantera MacPherson tracción trasera sin palier"
    >
      <defs>
        <pattern id="bm-grid" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M 22 0 L 0 0 0 22" fill="none" stroke="var(--svg-grid, rgba(20,21,24,0.06))" strokeWidth="1" />
        </pattern>
        <linearGradient id="bm-steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DCE2EB" />
          <stop offset="55%" stopColor="#A6B0BE" />
          <stop offset="100%" stopColor="#6D7686" />
        </linearGradient>
        <linearGradient id="bm-iron" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#464E5D" />
          <stop offset="100%" stopColor="#232832" />
        </linearGradient>
        <linearGradient id="bm-fluid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2DA8E" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#C4841D" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      <rect width="720" height="450" fill="var(--svg-bg, #F5F2EB)" />
      <rect width="720" height="450" fill="url(#bm-grid)" />

      {/* Center vertical divider */}
      <line x1="372" y1="24" x2="372" y2="410" stroke="var(--svg-rule, #D6CFC0)" strokeWidth="1.5" strokeDasharray="5 5" />

      {/* ================= LEFT: SERVOFRENO + DOBLE CIRCUITO + DISCO VENTILADO LISO ================= */}
      <text x="20" y="28" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#D9381E">
        A · SERVOFRENO + CIRCUITO TRIANGULAR (3+3)
      </text>

      {/* Pedal pushrod */}
      <line x1="22" y1="114" x2="68" y2="114" stroke="#4D5564" strokeWidth="6" strokeLinecap="round" />
      <circle cx="22" cy="114" r="5" fill="#141518" />

      {/* Vacuum Booster Drum (cutaway) */}
      <ellipse cx="108" cy="114" rx="44" ry="62" fill="url(#bm-iron)" stroke="var(--svg-ink, #141518)" strokeWidth="2.2" />
      <ellipse cx="114" cy="114" rx="34" ry="50" fill="#2E3542" stroke="#8C96A6" strokeWidth="1.2" />
      {/* Internal diaphragm & return spring */}
      <path d="M 102 72 Q 112 114 102 156" fill="none" stroke="#E0A33A" strokeWidth="4.5" />
      <path d="M 112 96 L 142 96 M 112 106 L 142 106 M 112 122 L 142 122 M 112 132 L 142 132" stroke="#9FA8B8" strokeWidth="2" />
      <text x="108" y="191" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.8" fontWeight="700" fill="var(--svg-ink, #141518)">
        TAMBOR VACÍO (4×–5×)
      </text>

      {/* Tandem Master Cylinder */}
      <rect x="148" y="96" width="136" height="36" rx="6" fill="url(#bm-steel)" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
      {/* Dual internal pistons */}
      <rect x="166" y="104" width="28" height="20" rx="3" fill="#464E5D" />
      <rect x="224" y="104" width="28" height="20" rx="3" fill="#464E5D" />
      {/* DOT 4 Reservoir */}
      <rect x="172" y="46" width="84" height="44" rx="6" fill="#FAF7EE" stroke="var(--svg-ink, #141518)" strokeWidth="1.8" />
      <rect x="176" y="64" width="76" height="23" rx="3" fill="url(#bm-fluid)" />
      <rect x="196" y="36" width="36" height="11" rx="2" fill="#1D222B" />
      <text x="214" y="80" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#141518">
        DOT 4
      </text>
      <text x="268" y="66" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="var(--svg-muted, #57544D)">
        BOMBA DOBLE
      </text>

      {/* Dual independent hydraulic lines (Circuito 1 & Circuito 2 -> 4-piston Volvo front caliper!) */}
      <path d="M 192 132 C 192 184, 280 166, 280 242" fill="none" stroke="#C4841D" strokeWidth="3.2" />
      <path d="M 244 132 C 244 174, 294 176, 294 256" fill="none" stroke="#D9381E" strokeWidth="3.2" />
      <text x="278" y="198" fontFamily="JetBrains Mono, monospace" fontSize="8.2" fontWeight="700" fill="#C4841D">
        2 LÍNEAS INDEP.
      </text>

      {/* Smooth Street Ventilated Brake Disc (ZERO drilled racing holes!) */}
      <g transform="translate(186, 304)">
        {/* Outer ventilated rim edge hint */}
        <circle r="86" fill="#5D6675" stroke="var(--svg-ink, #141518)" strokeWidth="2.2" />
        {/* Radial cooling vent notches visible strictly on outer perimeter edge */}
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i * 15 * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={Math.cos(a) * 80}
              y1={Math.sin(a) * 80}
              x2={Math.cos(a) * 86}
              y2={Math.sin(a) * 86}
              stroke="#1E232B"
              strokeWidth="2.4"
            />
          );
        })}
        {/* Smooth machined street friction ring (zero holes!) */}
        <circle r="79" fill="url(#bm-steel)" stroke="#4A5260" strokeWidth="1.6" />
        <circle r="60" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
        {/* Center hat & 5-bolt RWD hub with sealed dust cap */}
        <circle r="40" fill="#4B5362" stroke="var(--svg-ink, #141518)" strokeWidth="1.8" />
        <circle r="15" fill="#8C96A6" stroke="#141518" strokeWidth="1.6" />
        {Array.from({ length: 5 }).map((_, i) => {
          const a = ((i * 72 - 90) * Math.PI) / 180;
          return <circle key={i} cx={Math.cos(a) * 26} cy={Math.sin(a) * 26} r="4" fill="#DCE2EB" stroke="#141518" strokeWidth="1.2" />;
        })}
      </g>

      {/* Classic 4-Piston Fixed Cast-Iron Caliper (two independent hydraulic inputs) */}
      <path
        d="M 244 236 Q 294 246 306 296 Q 308 342 268 370 L 236 350 Q 262 326 260 296 Q 258 268 232 254 Z"
        fill="url(#bm-iron)"
        stroke="var(--svg-ink, #141518)"
        strokeWidth="2.2"
      />
      <rect x="274" y="242" width="12" height="10" rx="2" fill="#C4841D" />
      <rect x="288" y="256" width="12" height="10" rx="2" fill="#D9381E" />
      <text x="186" y="408" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.8" fontWeight="700" fill="var(--svg-ink, #141518)">
        DISCO VENTILADO LISO + PINZA 4 PISTONES
      </text>

      {/* ================= RIGHT: MACPHERSON DELANTERA RWD (SIN PALIER) ================= */}
      <text x="394" y="28" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#1D6FA5">
        B · COLUMNA MACPHERSON DELANTERA (RWD PURA)
      </text>

      {/* Upper Strut Mount / Torreta (3 studs) */}
      <rect x="498" y="54" width="104" height="18" rx="6" fill="url(#bm-iron)" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
      {[514, 550, 586].map((sx) => (
        <rect key={sx} x={sx - 3} y="42" width="6" height="12" rx="1" fill="#A6B0BE" stroke="#141518" strokeWidth="1.2" />
      ))}

      {/* Hydraulic Telescopic Damper Tube (Cutaway center) */}
      <rect x="541" y="72" width="18" height="106" fill="url(#bm-steel)" stroke="#141518" strokeWidth="1.6" />
      <rect x="528" y="168" width="44" height="132" rx="4" fill="url(#bm-iron)" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
      {/* Internal oil chamber & valve piston cutaway */}
      <rect x="537" y="182" width="26" height="92" rx="2" fill="#2A313D" />
      <rect x="539" y="220" width="22" height="52" fill="url(#bm-fluid)" />
      <rect x="538" y="212" width="24" height="10" fill="#DCE2EB" stroke="#141518" strokeWidth="1.2" />

      {/* Thick Helical Coil Spring around strut */}
      {[92, 114, 136, 158, 180, 202].map((cy) => (
        <path
          key={cy}
          d={`M 498 ${cy} C 504 ${cy - 11}, 596 ${cy - 11}, 602 ${cy + 6}`}
          fill="none"
          stroke="#1E232B"
          strokeWidth="9"
          strokeLinecap="round"
        />
      ))}
      {[92, 114, 136, 158, 180, 202].map((cy) => (
        <path
          key={`hl-${cy}`}
          d={`M 504 ${cy - 2} C 514 ${cy - 10}, 586 ${cy - 10}, 596 ${cy + 3}`}
          fill="none"
          stroke="#697485"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
      {/* Lower spring perch */}
      <path d="M 492 214 L 608 214 L 594 226 L 506 226 Z" fill="#464E5D" stroke="#141518" strokeWidth="1.8" />

      {/* Steering Knuckle & PURE RWD NON-DRIVEN SPINDLE (Solid dust cap, NO CV axle hole!) */}
      <path
        d="M 526 286 L 574 286 L 606 322 L 606 358 L 548 370 L 516 336 Z"
        fill="url(#bm-steel)"
        stroke="var(--svg-ink, #141518)"
        strokeWidth="2"
      />
      {/* Pure RWD Spindle + Sealed Dust Cap */}
      <circle cx="614" cy="336" r="34" fill="#6D7686" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
      <circle cx="614" cy="336" r="15" fill="#DCE2EB" stroke="#141518" strokeWidth="1.8" />
      <circle cx="614" cy="336" r="7" fill="#464E5D" />

      {/* Lower Control Arm + Ball Joint */}
      <path d="M 412 364 L 544 364 L 544 382 L 412 388 Z" fill="#464E5D" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
      <circle cx="424" cy="375" r="10" fill="#8C96A6" stroke="#141518" strokeWidth="1.8" />
      <circle cx="546" cy="372" r="9" fill="#E0A33A" stroke="#141518" strokeWidth="1.8" />

      {/* Callouts */}
      <g fontFamily="JetBrains Mono, monospace" fontSize="8.6" fontWeight="700" fill="var(--svg-muted, #57544D)">
        <text x="614" y="106" fill="var(--svg-ink, #141518)">ESPIRAL</text>
        <text x="614" y="118">(CARGA PESO)</text>

        <text x="614" y="252" fill="#C4841D">AMORTIGUADOR</text>
        <text x="614" y="264">(FRENA REBOTE)</text>

        <text x="410" y="346" fill="#E0A33A">BRAZO + RÓTULA</text>

        <text x="588" y="394" textAnchor="middle" fill="#1D7A4C">
          MAZA RWD CIEGA (SIN PALIER)
        </text>
      </g>

      <text x="20" y="436" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="var(--svg-muted, #57544D)">
        ARQUITECTURA REAL VOLVO 240: CERO HOMOCINÉTICAS ADELANTE · DISCOS VENTILADOS LISOS · 2 LÍNEAS POR PINZA
      </text>
    </svg>
  );
}
