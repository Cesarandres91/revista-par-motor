import React from 'react';

/**
 * Vano motor moderno Mazda 3 Core 2.0 (2026) Skyactiv-G:
 * - Lámina editorial de diseño industrial (montaje transversal FWD).
 * - Incluye tapas cotidianas seguras para principiantes (limpiaparabrisas, varilla de aceite, refrigerante)
 *   junto a la arquitectura mecatrónica moderna (ECU, MAF, 4 bobinas COP, riel GDI ~200 bar, ABS/DSC, fusibles).
 * - viewBox 1000x750 (4:3) calibrado 1:1 con los 10 nodos de src/data/mazdaModernBay.js.
 */
export default function MazdaModernBaySVG({ className = '' }) {
  return (
    <svg
      viewBox="0 0 1000 750"
      className={`tech-svg-plate ${className}`}
      role="img"
      aria-label="Mapa técnico editorial del vano motor moderno Mazda 3 Core 2.0 Skyactiv-G transversal"
    >
      <defs>
        <pattern id="mz-grid" width="25" height="25" patternUnits="userSpaceOnUse">
          <path d="M 25 0 L 0 0 0 25" fill="none" stroke="var(--svg-grid, rgba(20,21,24,0.06))" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="1000" height="750" fill="var(--svg-bg, #F5F2EB)" />
      <rect width="1000" height="750" fill="url(#mz-grid)" />

      {/* Outer Hood Bay Frame (Looking from front bumper toward windshield) */}
      <path
        d="M 76 112 L 924 112 L 946 668 L 54 668 Z"
        fill="var(--svg-sunk, #EAE4D7)"
        stroke="var(--svg-ink, #141518)"
        strokeWidth="2.4"
      />
      {/* Cowl / Windshield Base */}
      <rect x="82" y="76" width="836" height="44" rx="6" fill="#232730" stroke="#141518" strokeWidth="2" />
      <text x="500" y="102" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="12" fontWeight="700" fill="#E6E1D6">
        PARABRISAS · CORTAFUEGOS (PUERTO OBD-II BAJO VOLANTE A LA DERECHA DE ESTA VISTA)
      </text>

      {/* Left & Right Strut Towers (in front view: left=Passenger/Right of car, right=Driver/Left of car) */}
      <circle cx="164" cy="242" r="56" fill="var(--svg-card, #FCFBF7)" stroke="#141518" strokeWidth="2" />
      <circle cx="164" cy="242" r="18" fill="#5B4B8A" fillOpacity="0.25" stroke="#5B4B8A" strokeWidth="2" />
      <circle cx="836" cy="242" r="56" fill="var(--svg-card, #FCFBF7)" stroke="#141518" strokeWidth="2" />
      <circle cx="836" cy="242" r="18" fill="#5B4B8A" fillOpacity="0.25" stroke="#5B4B8A" strokeWidth="2" />

      {/* Front Radiator Support & Electric Fan */}
      <rect x="236" y="596" width="528" height="44" rx="6" fill="#232730" stroke="#141518" strokeWidth="2" />
      <text x="500" y="623" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11.5" fontWeight="700" fill="#4BA3DF">
        RADIADOR DE ALUMINIO + ELECTROVENTILADOR PWM CONTROLADO POR ECU
      </text>

      {/* ================= TRANSVERSE SKYACTIV-G 2.0 ENGINE BLOCK & ACOUSTIC COVER ================= */}
      {/* Transverse engine sits center-left (facing passenger side to gearbox on right) */}
      <rect x="236" y="252" width="336" height="236" rx="18" fill="#272C36" stroke="#141518" strokeWidth="2.6" />
      <rect x="262" y="274" width="284" height="128" rx="10" fill="#353C49" stroke="#9EA7B6" strokeWidth="1.5" />
      <text x="404" y="302" textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontSize="24" fontWeight="800" fill="#FFFDF9" letterSpacing="1.5">
        SKYACTIV-G 2.0 · TRANSVERSAL
      </text>

      {/* 4 Individual Coil-on-Plug (COP) units under cover */}
      {[296, 368, 440, 512].map((cx, i) => (
        <g key={cx}>
          <rect x={cx - 22} y="320" width="44" height="58" rx="6" fill="#D9381E" stroke="#FFFDF9" strokeWidth="1.6" />
          <text x={cx} y="353" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#FFFDF9">
            C{i + 1}
          </text>
        </g>
      ))}

      {/* High-Pressure Direct Injection GDI Rail (~200 bar) along front of cylinder head */}
      <rect x="266" y="422" width="276" height="24" rx="5" fill="#C4841D" stroke="#141518" strokeWidth="1.8" />
      <text x="404" y="438" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#141518">
        RIEL INYECCIÓN DIRECTA GDI (~200 BAR · PELIGRO ALTA PRESIÓN)
      </text>

      {/* Yellow Engine Oil Dipstick Handle (Beginner friendly!) */}
      <circle cx="316" cy="512" r="20" fill="#F2B824" stroke="#141518" strokeWidth="2.4" />
      <text x="316" y="516" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#141518">
        OIL
      </text>

      {/* Oil Filler Cap */}
      <circle cx="290" cy="306" r="18" fill="#181B22" stroke="#E0A33A" strokeWidth="2" />

      {/* ================= AIR BOX + MAF SENSOR ================= */}
      <rect x="614" y="318" width="144" height="122" rx="10" fill="#3B4352" stroke="#141518" strokeWidth="2" />
      <text x="686" y="376" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#FFFDF9">
        CAJA FILTRO
      </text>
      <text x="686" y="394" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#CBD2DC">
        DE AIRE
      </text>
      {/* Air intake duct + MAF Sensor */}
      <path d="M 614 366 L 560 366" stroke="#1D6FA5" strokeWidth="18" strokeLinecap="round" />
      <rect x="580" y="346" width="44" height="40" rx="5" fill="#1D6FA5" stroke="#FFFDF9" strokeWidth="1.8" />
      <text x="602" y="370" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#FFFDF9">
        MAF
      </text>

      {/* ================= ECU (ENGINE CONTROL UNIT) ================= */}
      <rect x="782" y="330" width="116" height="110" rx="8" fill="#182230" stroke="#4BA3DF" strokeWidth="2.5" />
      <rect x="798" y="346" width="84" height="44" rx="4" fill="#233750" stroke="#4BA3DF" strokeWidth="1.2" />
      <text x="840" y="373" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="700" fill="#4BA3DF">
        ECU 32-BIT
      </text>
      <text x="840" y="414" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="#CBD2DC">
        BUS CAN · 1000 Hz
      </text>

      {/* ================= ABS / DSC HYDRAULIC MODULE (FIREWALL DRIVER SIDE) ================= */}
      <rect x="652" y="158" width="128" height="92" rx="8" fill="#5B4B8A" fillOpacity="0.22" stroke="#5B4B8A" strokeWidth="2.4" />
      {/* 6 steel brake lines exiting ABS block */}
      {[670, 686, 702, 718, 734, 750].map((bx) => (
        <line key={bx} x1={bx} y1="158" x2={bx} y2="132" stroke="#B87B16" strokeWidth="2.5" />
      ))}
      <text x="716" y="202" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11.5" fontWeight="700" fill="#5B4B8A">
        MÓDULO ABS
      </text>
      <text x="716" y="220" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="#5B4B8A">
        + CONTROL DSC
      </text>

      {/* ================= 12V BATTERY + FUSE/RELAY BOX (FRONT DRIVER CORNER) ================= */}
      <rect x="642" y="476" width="132" height="98" rx="8" fill="#232730" stroke="#141518" strokeWidth="2" />
      <text x="708" y="520" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="12" fontWeight="700" fill="#FFFDF9">
        BATERÍA 12 V
      </text>
      <text x="708" y="540" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="#E0A33A">
        SENSOR DE CORRIENTE
      </text>

      <rect x="792" y="468" width="114" height="106" rx="8" fill="#2D323D" stroke="#C4841D" strokeWidth="2.2" />
      <text x="849" y="514" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#E0A33A">
        FUSIBLES
      </text>
      <text x="849" y="534" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#E0A33A">
        Y RELÉS
      </text>

      {/* ================= SAFE DAILY CHECKS (FRONT PASSENGER CORNER — LEFT IN VIEW) ================= */}
      {/* Coolant Expansion Tank FL22 */}
      <rect x="102" y="346" width="108" height="102" rx="14" fill="#1D6FA5" fillOpacity="0.22" stroke="#1D6FA5" strokeWidth="2.4" />
      <circle cx="156" cy="390" r="16" fill="#181B22" stroke="#1D6FA5" strokeWidth="2" />
      <text x="156" y="428" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#1D6FA5">
        REFRIG. FL22
      </text>

      {/* Blue Cap Windshield Washer Reservoir */}
      <rect x="102" y="476" width="108" height="96" rx="14" fill="#4BA3DF" fillOpacity="0.24" stroke="#4BA3DF" strokeWidth="2.4" />
      <circle cx="156" cy="518" r="20" fill="#1D6FA5" stroke="#FFFDF9" strokeWidth="2" />
      <text x="156" y="556" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#1D6FA5">
        TAPA AZUL AGUA
      </text>

      {/* Orientation Footer */}
      <text x="64" y="712" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="var(--svg-muted, #57544D)">
        VISTA FRONTAL DESDE EL PARACHOQUES · IZQUIERDA EN IMAGEN = LADO ACOMPAÑANTE · DERECHA EN IMAGEN = LADO CONDUCTOR
      </text>
    </svg>
  );
}
