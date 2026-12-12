import React from 'react';

export function TechnicalMiniSVG({ kind, className = '' }) {
  return (
    <svg
      viewBox="0 0 560 320"
      className={`tech-svg-plate ${className}`}
      role="img"
      aria-label={`Esquema técnico anatómico: ${kind}`}
    >
      <rect width="560" height="320" fill="var(--svg-bg, #F5F2EB)" />

      {kind === 'washer-pump' && (
        <g>
          <rect x="44" y="96" width="136" height="148" rx="14" fill="#4BA3DF" fillOpacity="0.22" stroke="#1D6FA5" strokeWidth="2.4" />
          <rect x="76" y="78" width="44" height="18" rx="4" fill="#1D6FA5" />
          <text x="112" y="176" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#1D6FA5">DEPÓSITO</text>
          <text x="112" y="192" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="var(--svg-muted, #57544D)">3 – 4 LITROS</text>
          <rect x="180" y="190" width="76" height="44" rx="6" fill="#2A303B" stroke="#141518" strokeWidth="2" />
          <text x="218" y="216" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFF">BOMBA 12V</text>
          <path d="M 256 212 L 352 212 L 352 96 L 444 96" fill="none" stroke="#1D6FA5" strokeWidth="5" />
          <path d="M 444 96 L 516 58 M 444 96 L 516 88 M 444 96 L 516 118" stroke="#4BA3DF" strokeWidth="2.6" strokeDasharray="6 4" />
          <rect x="218" y="64" width="110" height="46" rx="5" fill="var(--svg-card, #FCFBF7)" stroke="#C4841D" strokeWidth="1.8" />
          <text x="273" y="84" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#C4841D">PALANCA VOLANTE</text>
          <text x="273" y="99" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="var(--svg-muted, #57544D)">Cierra circuito 12V</text>
          <path d="M 218 110 L 218 190" fill="none" stroke="#C4841D" strokeWidth="2.5" strokeDasharray="5 3" />
          <text x="480" y="148" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D6FA5">BOQUILLAS CAPÓ</text>
        </g>
      )}

      {kind === 'fuel-circuit' && (
        <g>
          {/* Rear Fuel Tank */}
          <rect x="34" y="102" width="124" height="122" rx="14" fill="#5B4B8A" fillOpacity="0.22" stroke="#5B4B8A" strokeWidth="2.4" />
          <rect x="74" y="138" width="44" height="62" rx="6" fill="#5B4B8A" stroke="#141518" strokeWidth="1.6" />
          <text x="96" y="124" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#5B4B8A">ESTANQUE (60L)</text>
          <text x="96" y="172" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#FFF">BOMBA</text>
          <text x="96" y="214" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.5" fill="#5B4B8A">Sumergida en Mazda 3</text>

          {/* Inline Fuel Filter */}
          <path d="M 158 164 L 222 164" stroke="#C4841D" strokeWidth="5" />
          <rect x="222" y="136" width="82" height="56" rx="10" fill="#E0A33A" fillOpacity="0.32" stroke="#B87B16" strokeWidth="2.2" />
          <text x="263" y="162" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#141518">FILTRO</text>
          <text x="263" y="177" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#57544D">COMBUSTIBLE</text>

          {/* Split top (Volvo Mechanical) vs bottom (Mazda GDI 200 bar) */}
          <path d="M 304 150 L 368 102" stroke="#1D6FA5" strokeWidth="4" />
          <rect x="368" y="64" width="162" height="72" rx="6" fill="var(--svg-card, #FCFBF7)" stroke="#1D6FA5" strokeWidth="2" />
          <text x="449" y="86" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D6FA5">VOLVO 240 (0,3 BAR)</text>
          <text x="449" y="103" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fill="var(--svg-ink, #141518)">Bomba mecánica en bloque</text>
          <text x="449" y="118" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fill="var(--svg-ink, #141518)">succiona → Carburador</text>

          <path d="M 304 178 L 368 224" stroke="#D9381E" strokeWidth="4.5" />
          <rect x="368" y="182" width="162" height="84" rx="6" fill="#D9381E" fillOpacity="0.12" stroke="#D9381E" strokeWidth="2.2" />
          <text x="449" y="204" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#D9381E">MAZDA 3 GDI (~200 BAR)</text>
          <text x="449" y="221" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fill="var(--svg-ink, #141518)">Bomba alta presión culata</text>
          <text x="449" y="236" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700" fill="#D9381E">¡PELIGRO INYECCIÓN CUTÁNEA!</text>
          <text x="449" y="252" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.5" fill="var(--svg-muted, #57544D)">Nunca aflojar riel con presión</text>
        </g>
      )}

      {kind === 'exhaust-o2' && (
        <g>
          <rect x="24" y="110" width="96" height="88" rx="6" fill="#D9381E" fillOpacity="0.18" stroke="#D9381E" strokeWidth="2.2" />
          <text x="72" y="152" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#D9381E">MÚLTIPLE</text>
          <text x="72" y="168" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="var(--svg-ink, #141518)">DE ESCAPE</text>

          <line x1="120" y1="154" x2="216" y2="154" stroke="#7A6A5B" strokeWidth="14" />
          {/* Pre-cat O2 Lambda Sensor */}
          <rect x="158" y="88" width="22" height="54" rx="4" fill="#1D6FA5" stroke="#141518" strokeWidth="1.6" />
          <text x="169" y="64" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D6FA5">SONDA O₂ #1</text>
          <text x="169" y="78" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.5" fill="var(--svg-muted, #57544D)">Mide mezcla → ECU</text>

          {/* Catalytic Converter */}
          <rect x="216" y="122" width="128" height="64" rx="14" fill="#C4841D" fillOpacity="0.24" stroke="#B87B16" strokeWidth="2.4" />
          <text x="280" y="152" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#141518">CATALIZADOR</text>
          <text x="280" y="168" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.8" fill="var(--svg-muted, #57544D)">CO/NOx → CO₂ + H₂O + N₂</text>

          {/* Post-cat O2 */}
          <line x1="344" y1="154" x2="408" y2="154" stroke="#7A6A5B" strokeWidth="12" />
          <rect x="366" y="102" width="18" height="44" rx="4" fill="#5B4B8A" stroke="#141518" strokeWidth="1.5" />
          <text x="375" y="92" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#5B4B8A">O₂ #2</text>

          {/* Muffler */}
          <rect x="408" y="124" width="114" height="60" rx="18" fill="#687282" fillOpacity="0.28" stroke="#141518" strokeWidth="2" />
          <text x="465" y="158" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="var(--svg-ink, #141518)">SILENCIADOR</text>

          <rect x="42" y="232" width="476" height="58" rx="6" fill="var(--svg-card, #FCFBF7)" stroke="#1D6FA5" strokeWidth="1.5" />
          <text x="58" y="254" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D6FA5">
            LAZO CERRADO (14,7:1 EN MASA) VS. ACELERADOR A FONDO WOT (~12,5:1)
          </text>
          <text x="58" y="274" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fill="var(--svg-ink, #141518)">
            La sonda Lambda lee el oxígeno sobrante y avisa a la ECU para corregir inyectores en tiempo real.
          </text>
        </g>
      )}

      {kind === 'pcv-oil' && (
        <g>
          <rect x="52" y="42" width="212" height="196" rx="10" fill="#D9381E" fillOpacity="0.14" stroke="#D9381E" strokeWidth="2.2" />
          <rect x="52" y="198" width="212" height="52" rx="8" fill="#C4841D" fillOpacity="0.34" stroke="#B87B16" strokeWidth="2" />
          <text x="158" y="229" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#141518">
            CÁRTER · BOMBA DE ACEITE
          </text>
          {/* Dipstick */}
          <line x1="226" y1="62" x2="226" y2="236" stroke="#F2B824" strokeWidth="5" />
          <circle cx="226" cy="52" r="12" fill="#F2B824" stroke="#141518" strokeWidth="2" />
          <text x="152" y="96" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#141518">VARILLA NIVEL</text>
          <text x="152" y="112" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-muted, #57544D)">MIN–MAX ≈ 1 litro</text>

          {/* Flame Trap / PCV Box */}
          <path d="M 264 148 L 332 148" stroke="#5B4B8A" strokeWidth="5" strokeDasharray="6 3" />
          <rect x="332" y="112" width="184" height="78" rx="8" fill="#5B4B8A" fillOpacity="0.16" stroke="#5B4B8A" strokeWidth="2.2" />
          <text x="424" y="138" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#5B4B8A">TRAMPA DE LLAMA / PCV</text>
          <text x="424" y="156" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.2" fill="var(--svg-ink, #141518)">Alivia presión interna del cárter</text>
          <text x="424" y="172" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.2" fill="var(--svg-ink, #141518)">Si se tapa → revienta retenes</text>

          <rect x="52" y="264" width="464" height="40" rx="5" fill="#D9381E" fillOpacity="0.12" stroke="#D9381E" strokeWidth="1.5" />
          <text x="284" y="288" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#D9381E">
            LA LUZ ROJA DE ACEITE MIDE PRESIÓN (NO NIVEL): SI ENCIENDE, APAGA EL MOTOR AL INSTANTE
          </text>
        </g>
      )}

      {kind === 'relays-ground' && (
        <g>
          {/* Battery */}
          <rect x="30" y="96" width="96" height="92" rx="6" fill="#232730" stroke="#141518" strokeWidth="2" />
          <text x="78" y="144" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#FFF">BATERÍA 12V</text>

          {/* Fuse */}
          <path d="M 126 116 L 166 116" stroke="#D9381E" strokeWidth="3.5" />
          <rect x="166" y="98" width="66" height="36" rx="4" fill="#E0A33A" fillOpacity="0.3" stroke="#B87B16" strokeWidth="2" />
          <text x="199" y="120" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#141518">FUSIBLE</text>

          {/* Relay Box */}
          <path d="M 232 116 L 284 116" stroke="#D9381E" strokeWidth="3.5" />
          <rect x="284" y="72" width="118" height="122" rx="8" fill="var(--svg-card, #FCFBF7)" stroke="#1D6FA5" strokeWidth="2.4" />
          <text x="343" y="96" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#1D6FA5">RELÉ (4–5 PINES)</text>
          <text x="343" y="116" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-ink, #141518)">Señal débil (0,2 A)</text>
          <text x="343" y="132" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-ink, #141518)">activa electroimán →</text>
          <text x="343" y="150" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fontWeight="700" fill="#D9381E">cierra carga fuerte</text>
          <text x="343" y="166" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#D9381E">(20–40 A seguros)</text>

          {/* Heavy Load */}
          <path d="M 402 116 L 444 116" stroke="#D9381E" strokeWidth="4.5" />
          <rect x="444" y="88" width="90" height="62" rx="8" fill="#1D6FA5" fillOpacity="0.2" stroke="#1D6FA5" strokeWidth="2" />
          <text x="489" y="116" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D6FA5">CARGA ALTA</text>
          <text x="489" y="133" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.8" fill="var(--svg-ink, #141518)">Ventilador / Luces</text>

          {/* Chassis Ground Bus across bottom */}
          <line x1="56" y1="246" x2="512" y2="246" stroke="#141518" strokeWidth="6" />
          <line x1="78" y1="188" x2="78" y2="246" stroke="#141518" strokeWidth="3.5" />
          <line x1="489" y1="150" x2="489" y2="246" stroke="#141518" strokeWidth="3.5" />
          <text x="284" y="274" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="var(--svg-ink, #141518)">
            CARROCERÍA METÁLICA = MASA (CABLE DE RETORNO NEGATIVO UNIVERSAl)
          </text>
        </g>
      )}

      {kind === 'auto-trans' && (
        <g>
          {[
            { x: 24, title: 'MANUAL (MT)', sub: 'Embrague seco', desc: 'Conexión mecánica 1:1', c: '#D9381E' },
            { x: 158, title: 'AUTOMÁTICA (AT)', sub: 'Convertidor de par', desc: 'Acoplamiento hidráulico', c: '#1D6FA5' },
            { x: 292, title: 'DOBLE EMBRAGUE', sub: 'DCT / DSG', desc: 'Pre-engrana la siguiente', c: '#B87B16' },
            { x: 426, title: 'CVT', sub: 'Poleas variables', desc: 'Infinitas relaciones', c: '#5B4B8A' },
          ].map((b) => (
            <g key={b.title}>
              <rect x={b.x} y="66" width="118" height="176" rx="8" fill="var(--svg-card, #FCFBF7)" stroke={b.c} strokeWidth="2.2" />
              <rect x={b.x} y="66" width="118" height="32" rx="6" fill={b.c} />
              <text x={b.x + 59} y="86" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFF">{b.title}</text>
              <circle cx={b.x + 59} cy="144" r="24" fill={b.c} fillOpacity="0.16" stroke={b.c} strokeWidth="2" />
              <text x={b.x + 59} y="192" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.8" fontWeight="700" fill="var(--svg-ink, #141518)">{b.sub}</text>
              <text x={b.x + 59} y="214" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.8" fill="var(--svg-muted, #57544D)">{b.desc}</text>
            </g>
          ))}
          <text x="280" y="284" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="var(--svg-muted, #57544D)">
            VOLVO 240: M45/M46 MANUAL O AW70 AUTOMÁTICA · MAZDA 3: SKYACTIV-MT 6V O SKYACTIV-DRIVE 6AT
          </text>
        </g>
      )}

      {kind === 'alignment-geo' && (
        <g>
          {/* Toe */}
          <g transform="translate(24, 34)">
            <rect width="160" height="236" rx="8" fill="var(--svg-card, #FCFBF7)" stroke="#D9381E" strokeWidth="2" />
            <text x="80" y="26" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#D9381E">CONVERGENCIA (TOE)</text>
            <text x="80" y="42" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-muted, #57544D)">Vista desde arriba</text>
            <rect x="34" y="72" width="22" height="72" rx="4" fill="#232730" transform="rotate(9 45 108)" />
            <rect x="104" y="72" width="22" height="72" rx="4" fill="#232730" transform="rotate(-9 115 108)" />
            <text x="80" y="180" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.2" fill="var(--svg-ink, #141518)">Mal ajustada destruye</text>
            <text x="80" y="195" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.2" fontWeight="700" fill="#D9381E">neumáticos en meses.</text>
          </g>
          {/* Camber */}
          <g transform="translate(200, 34)">
            <rect width="160" height="236" rx="8" fill="var(--svg-card, #FCFBF7)" stroke="#1D6FA5" strokeWidth="2" />
            <text x="80" y="26" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#1D6FA5">CAÍDA (CAMBER)</text>
            <text x="80" y="42" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-muted, #57544D)">Vista de frente</text>
            <line x1="20" y1="152" x2="140" y2="152" stroke="#141518" strokeWidth="2" />
            <rect x="64" y="76" width="32" height="74" rx="5" fill="#232730" transform="rotate(-11 80 148)" />
            <text x="80" y="180" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.2" fill="var(--svg-ink, #141518)">Negativo (-1° a -3°)</text>
            <text x="80" y="195" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.2" fontWeight="700" fill="#1D6FA5">planta la goma en curva.</text>
          </g>
          {/* Caster */}
          <g transform="translate(376, 34)">
            <rect width="160" height="236" rx="8" fill="var(--svg-card, #FCFBF7)" stroke="#B87B16" strokeWidth="2" />
            <text x="80" y="26" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#B87B16">AVANCE (CASTER)</text>
            <text x="80" y="42" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-muted, #57544D)">Vista lateral (pivote)</text>
            <circle cx="80" cy="116" r="34" fill="none" stroke="#232730" strokeWidth="8" />
            <line x1="94" y1="68" x2="66" y2="156" stroke="#B87B16" strokeWidth="3.5" />
            <text x="80" y="180" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.2" fill="var(--svg-ink, #141518)">Hace que el volante</text>
            <text x="80" y="195" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.2" fontWeight="700" fill="#B87B16">vuelva solo al centro.</text>
          </g>
        </g>
      )}

      {kind === 'jack-stands' && (
        <g>
          {/* Car side profile sill */}
          <rect x="34" y="76" width="492" height="58" rx="10" fill="var(--svg-card, #FCFBF7)" stroke="#141518" strokeWidth="2" />
          {/* Reinforced Pinch Weld / Frame Rail */}
          <rect x="64" y="134" width="432" height="12" fill="#1D7A4C" />
          <text x="280" y="110" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#1D7A4C">
            PESTAÑA REFORZADA DE ZÓCALO / LARGUERO ESTRUCTURAL (APOYO SEGURO)
          </text>

          {/* Left & Right Jack Stands (OK) */}
          <polygon points="108,146 138,146 154,236 92,236" fill="#1D7A4C" fillOpacity="0.25" stroke="#1D7A4C" strokeWidth="2.4" />
          <text x="123" y="256" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D7A4C">✓ CABALLETE</text>

          <polygon points="422,146 452,146 468,236 406,236" fill="#1D7A4C" fillOpacity="0.25" stroke="#1D7A4C" strokeWidth="2.4" />
          <text x="437" y="256" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D7A4C">✓ CABALLETE</text>

          {/* Forbidden Oil Pan / Floor Pan zone */}
          <rect x="218" y="146" width="124" height="32" rx="4" fill="#D9381E" fillOpacity="0.24" stroke="#D9381E" strokeWidth="2" strokeDasharray="5 3" />
          <text x="280" y="166" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#D9381E">✗ CÁRTER / CHAPA PISO</text>
          <text x="280" y="216" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10" fontWeight="700" fill="#D9381E">
            JAMÁS te metas bajo un auto sostenido solo por el gato
          </text>
          <text x="280" y="294" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.2" fill="var(--svg-muted, #57544D)">
            PROTOCOLO: TERRENO PLANO · CUÑAS EN RUEDAS · FRENO DE MANO + 1ª/P · BAJAR SOBRE CABALLETES
          </text>
        </g>
      )}
    </svg>
  );
}
