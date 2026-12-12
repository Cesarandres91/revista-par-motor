import React from 'react';

/**
 * Circuito de refrigeración fiel al Volvo 240:
 * - Radiador sellado SIN tapa metálica.
 * - Depósito de expansión presurizado (~0,75–1,0 bar) donde vive la válvula de presión.
 * - Manguera superior con carcasa de termostato de cera (87–92 °C).
 * - Bomba centrífuga por correa + ventilador con tolva.
 */
export default function CoolingCircuitSVG({ className = '' }) {
  return (
    <svg
      viewBox="0 0 640 390"
      className={`tech-svg-plate ${className}`}
      role="img"
      aria-label="Esquema técnico del circuito de refrigeración presurizado del Volvo 240 con radiador sellado sin tapa y depósito de expansión presurizado"
    >
      <rect width="640" height="390" fill="var(--svg-bg, #F5F2EB)" />

      {/* Sealed Capless Radiator (Left) */}
      <g>
        <rect x="44" y="74" width="118" height="234" rx="6" fill="#2A303B" stroke="var(--svg-ink, #141518)" strokeWidth="2.2" />
        {/* Cooling fins */}
        {Array.from({ length: 11 }).map((_, idx) => (
          <line
            key={idx}
            x1="54"
            y1={92 + idx * 19}
            x2="152"
            y2={92 + idx * 19}
            stroke="#596475"
            strokeWidth="2"
          />
        ))}
        {/* Hot top tank / Cold bottom tank gradient bar */}
        <rect x="44" y="74" width="118" height="24" rx="4" fill="#D9381E" fillOpacity="0.85" />
        <rect x="44" y="284" width="118" height="24" rx="4" fill="#1D6FA5" fillOpacity="0.85" />
        <text x="103" y="64" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="var(--svg-ink, #141518)">
          RADIADOR SELLADO (SIN TAPA)
        </text>
      </g>

      {/* Mechanical Fan & Shroud */}
      <g>
        <path d="M 162 102 L 210 132 L 210 258 L 162 288 Z" fill="#464E5C" fillOpacity="0.85" stroke="var(--svg-ink, #141518)" strokeWidth="1.8" />
        <line x1="210" y1="145" x2="210" y2="245" stroke="#E0A33A" strokeWidth="6" strokeLinecap="round" />
        <text x="194" y="316" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="var(--svg-muted, #57544D)">
          TOLVA + VENTILADOR
        </text>
      </g>

      {/* Engine Block + Thermostat Housing */}
      <g>
        <rect x="292" y="102" width="166" height="190" rx="8" fill="#D9381E" fillOpacity="0.16" stroke="#D9381E" strokeWidth="2.4" />
        <text x="375" y="198" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontSize="22" fontWeight="800" fill="var(--svg-ink, #141518)">
          BLOQUE MOTOR
        </text>
        <text x="375" y="216" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="var(--svg-muted, #57544D)">
          CAMISAS DE AGUA (~90 °C)
        </text>

        {/* Wax Thermostat Capsule at top outlet */}
        <circle cx="312" cy="110" r="20" fill="#FCFBF7" stroke="#C4841D" strokeWidth="2.5" />
        <circle cx="312" cy="110" r="8" fill="#C4841D" />
        <text x="358" y="88" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#C4841D">
          TERMOSTATO DE CERA (87–92 °C)
        </text>

        {/* Centrifugal Water Pump at lower front */}
        <circle cx="312" cy="264" r="22" fill="#E3EFF7" stroke="#1D6FA5" strokeWidth="2.5" />
        <path d="M 300 264 L 324 264 M 312 252 L 312 276" stroke="#1D6FA5" strokeWidth="3.5" />
        <text x="374" y="312" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D6FA5">
          BOMBA DE AGUA CENTRÍFUGA
        </text>
      </g>

      {/* Hot Upper Hose (Engine -> Radiator) */}
      <path d="M 292 108 Q 225 68 162 86" fill="none" stroke="#D9381E" strokeWidth="11" strokeLinecap="round" />
      <text x="230" y="64" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#D9381E">
        ← CALIENTE (~92 °C)
      </text>

      {/* Cold Lower Return Hose (Radiator -> Water Pump) */}
      <path d="M 162 294 Q 230 314 290 268" fill="none" stroke="#1D6FA5" strokeWidth="11" strokeLinecap="round" />
      <text x="234" y="346" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D6FA5">
        FRÍO (~78 °C) →
      </text>

      {/* Pressurized Expansion Tank (Right) — TRUE VOLVO 240 CAP LOCATION */}
      <g>
        <rect x="506" y="102" width="90" height="114" rx="14" fill="#E0A33A" fillOpacity="0.34" stroke="#B87B16" strokeWidth="2.4" />
        {/* Liquid level MIN/MAX */}
        <rect x="510" y="154" width="82" height="58" rx="8" fill="#1D6FA5" fillOpacity="0.32" />
        <line x1="510" y1="154" x2="592" y2="154" stroke="#1D6FA5" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* Pressure valve cap on TOP of expansion tank */}
        <rect x="528" y="84" width="46" height="18" rx="4" fill="#181B22" stroke="#D9381E" strokeWidth="2" />
        <text x="551" y="62" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#D9381E">
          TAPA PRESURIZADA
        </text>
        <text x="551" y="75" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.8" fill="var(--svg-muted, #57544D)">
          (0,75–1,0 BAR · AQUÍ VIVE)
        </text>
        <text x="551" y="236" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="var(--svg-ink, #141518)">
          DEPÓSITO EXPANSIÓN
        </text>
        <text x="551" y="250" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-muted, #57544D)">
          50/50 agua destilada
        </text>
        <text x="551" y="263" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-muted, #57544D)">
          Ebullición ~126–129 °C
        </text>

        {/* Return & bleed hoses linking Expansion Tank to Lower circuit / Radiator */}
        <path d="M 550 216 L 550 282 L 334 282" fill="none" stroke="#1D6FA5" strokeWidth="5" strokeDasharray="6 3" />
        <path d="M 506 124 L 464 124" fill="none" stroke="#C4841D" strokeWidth="3.5" strokeDasharray="4 3" />
      </g>

      <text x="20" y="376" fontFamily="JetBrains Mono, monospace" fontSize="9.2" fontWeight="700" fill="var(--svg-muted, #57544D)">
        REGLA VOLVO 240: NUNCA ABRIR LA TAPA DEL DEPÓSITO EN CALIENTE · USAR REFRIGERANTE 50/50 + AGUA DESTILADA
      </text>
    </svg>
  );
}
