import React from 'react';

/**
 * Circuito de encendido clásico corregido:
 * - Batería 12 V → Llave de contacto → Terminal (+) de bobina.
 * - Terminal (– / 1) de bobina conectado EXCLUSIVAMENTE al ruptor/platinos + condensador del distribuidor
 *   que PULSA a masa (jamás conectado directo a masa o quema la bobina).
 * - Torre central de bobina (25 kV) → centro de la tapa del distribuidor → 4 bujías (1-3-4-2).
 */
export default function IgnitionSystemSVG({ className = '' }) {
  return (
    <svg
      viewBox="0 0 640 390"
      className={`tech-svg-plate ${className}`}
      role="img"
      aria-label="Esquema eléctrico de encendido clásico con negativo de bobina pulsado por platinos y condensador"
    >
      <rect width="640" height="390" fill="var(--svg-bg, #F5F2EB)" />

      {/* 12V Battery */}
      <g>
        <rect x="28" y="196" width="112" height="106" rx="6" fill="#232730" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
        <rect x="42" y="182" width="18" height="14" rx="2" fill="#D9381E" />
        <rect x="108" y="182" width="18" height="14" rx="2" fill="#6C7686" />
        <text x="51" y="176" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#D9381E">+</text>
        <text x="117" y="176" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="var(--svg-ink, #141518)">–</text>
        <text x="84" y="246" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#FFFDF9">BATERÍA</text>
        <text x="84" y="264" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#E0A33A">12,6 V DC</text>
        {/* Chassis ground symbol */}
        <path d="M 117 182 L 117 156 L 148 156 M 148 148 L 148 164 M 154 151 L 154 161 M 159 154 L 159 158" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
        <text x="116" y="142" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="var(--svg-muted, #57544D)">MASA (CHASIS)</text>
      </g>

      {/* Ignition Key Switch */}
      <g>
        <rect x="58" y="64" width="96" height="36" rx="4" fill="var(--svg-card, #FCFBF7)" stroke="#D9381E" strokeWidth="1.8" />
        <text x="106" y="86" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#D9381E">
          LLAVE CONTACTO
        </text>
        <path d="M 51 182 L 51 82 L 58 82" fill="none" stroke="#D9381E" strokeWidth="3" />
      </g>

      {/* Cylindrical Ignition Coil */}
      <g>
        <rect x="218" y="114" width="76" height="126" rx="8" fill="#2A303B" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
        {/* Copper primary & secondary windings cutaway */}
        <rect x="234" y="136" width="44" height="82" rx="3" fill="#B87B16" fillOpacity="0.45" stroke="#E0A33A" strokeWidth="1.5" />
        {/* +15 and -1 terminals */}
        <circle cx="230" cy="112" r="6" fill="#D9381E" />
        <circle cx="282" cy="112" r="6" fill="#1D6FA5" />
        <rect x="249" y="92" width="14" height="22" rx="3" fill="#141518" />
        <text x="220" y="102" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#D9381E">+15</text>
        <text x="292" y="102" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D6FA5">–1</text>
        <text x="256" y="258" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="var(--svg-ink, #141518)">
          BOBINA (25 kV)
        </text>
        {/* +12V feed from key */}
        <path d="M 154 82 L 230 82 L 230 106" fill="none" stroke="#D9381E" strokeWidth="3" />
      </g>

      {/* Mechanical Distributor with Breaker Points & Condenser */}
      <g>
        {/* Distributor Cap */}
        <path d="M 378 134 Q 422 92 466 134 L 466 172 L 378 172 Z" fill="#8C4B32" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
        {/* Lower aluminum housing showing points + condenser */}
        <rect x="382" y="172" width="80" height="92" rx="6" fill="#D9DEE6" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
        {/* Breaker points switch */}
        <line x1="398" y1="204" x2="424" y2="204" stroke="#1D6FA5" strokeWidth="3" />
        <line x1="424" y1="204" x2="444" y2="194" stroke="#D9381E" strokeWidth="3" />
        <circle cx="446" cy="204" r="4" fill="#141518" />
        <text x="422" y="226" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#141518">
          PLATINOS + COND.
        </text>
        <text x="422" y="240" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.5" fill="#1D6FA5">
          (pulsa a masa)
        </text>
        <text x="422" y="284" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="var(--svg-ink, #141518)">
          DISTRIBUIDOR
        </text>

        {/* CRITICAL WIRE: Coil negative (-1) goes ONLY to distributor points! */}
        <path d="M 282 112 L 336 112 L 336 204 L 398 204" fill="none" stroke="#1D6FA5" strokeWidth="3" strokeDasharray="6 3" />
        <rect x="272" y="294" width="218" height="44" rx="4" fill="var(--svg-card, #FCFBF7)" stroke="#1D6FA5" strokeWidth="1.4" />
        <text x="282" y="311" fontFamily="JetBrains Mono, monospace" fontSize="8.8" fontWeight="700" fill="#1D6FA5">
          NEGATIVO (–1) PULSADO POR RUPTOR
        </text>
        <text x="282" y="326" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.8" fill="var(--svg-ink, #141518)">
          Nunca va fijo a masa (quemaría la bobina).
        </text>
      </g>

      {/* High-Tension Center Cable (Coil -> Distributor Center Tower) */}
      <path d="M 256 92 C 256 36, 422 36, 422 108" fill="none" stroke="#141518" strokeWidth="4.5" />
      <text x="339" y="42" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#D9381E">
        ALTA TENSIÓN: 20.000 – 30.000 V
      </text>

      {/* 4 Spark Plugs (Order 1-3-4-2) */}
      {[1, 3, 4, 2].map((cyl, idx) => {
        const y = 96 + idx * 66;
        return (
          <g key={cyl}>
            <path d={`M 456 ${126 + idx * 8} C 500 ${y}, 512 ${y}, 534 ${y}`} fill="none" stroke="#2D323B" strokeWidth="2.8" />
            <rect x="534" y={y - 10} width="46" height="20" rx="4" fill="#FCFBF7" stroke="#141518" strokeWidth="1.6" />
            <rect x="580" y={y - 7} width="16" height="14" fill="#8C95A4" stroke="#141518" strokeWidth="1.2" />
            {idx === 0 && <circle cx="604" cy={y} r="8" fill="#4BA3DF" fillOpacity="0.85" />}
            <text x="557" y={y + 3.5} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#141518">
              CIL {cyl}
            </text>
          </g>
        );
      })}
      <text x="564" y="68" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="var(--svg-ink, #141518)">
        BUJÍAS (1–3–4–2)
      </text>

      <text x="24" y="376" fontFamily="JetBrains Mono, monospace" fontSize="9.2" fontWeight="700" fill="var(--svg-muted, #57544D)">
        EN MAZDA 3 (2026) DESAPARECEN DISTRIBUIDOR Y CABLES: 4 BOBINAS INDIVIDUALES (COIL-ON-PLUG) POR ECU
      </text>
    </svg>
  );
}
