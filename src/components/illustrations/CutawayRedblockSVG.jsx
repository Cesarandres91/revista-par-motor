import React from 'react';

/**
 * Corte técnico anatómicamente exacto del 4 cilindros en línea SOHC Volvo Redblock:
 * - Cigüeñal plano real 0°–180°–180°–0°: Cilindros 1 y 4 arriba (PMS), Cilindros 2 y 3 abajo (PMI).
 * - Desfase explícito de 360° en su ciclo de 4 tiempos (Cil. 1 Explosión vs. Cil. 4 Fin de Escape).
 * - Capas explícitas: Tapa aluminio → Culata aluminio → Junta → Bloque hierro Redblock → Cárter.
 */
export default function CutawayRedblockSVG({ className = '' }) {
  const cyls = [
    { num: 1, x: 165, pms: true, phase: 'Explosión (360°)', color: '#D9381E', fill: 'rgba(217,56,30,0.28)' },
    { num: 2, x: 285, pms: false, phase: 'Compresión (180°)', color: '#C4841D', fill: 'rgba(196,132,29,0.22)' },
    { num: 3, x: 405, pms: false, phase: 'Admisión (180°)', color: '#1D6FA5', fill: 'rgba(29,111,165,0.22)' },
    { num: 4, x: 525, pms: true, phase: 'Fin Escape (0°/720°)', color: '#6C6961', fill: 'rgba(120,126,136,0.25)' },
  ];

  const crankY = 396;
  const crankR = 34;

  return (
    <svg
      viewBox="0 0 820 490"
      className={`tech-svg-plate ${className}`}
      role="img"
      aria-label="Esquema técnico anatómico del motor 4 en línea SOHC Volvo Redblock con cigüeñal plano 0-180-180-0 y desfase de 360 grados"
    >
      <defs>
        <pattern id="rb-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--svg-grid, rgba(20,21,24,0.06))" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="820" height="490" fill="var(--svg-bg, #F5F2EB)" />
      <rect width="820" height="490" fill="url(#rb-grid)" />

      {/* Outer Layer Callout Brackets on Left */}
      <g fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="var(--svg-muted, #57544D)">
        <line x1="88" y1="68" x2="108" y2="68" stroke="var(--svg-ink, #141518)" strokeWidth="1.2" />
        <text x="12" y="71">TAPA ALUMINIO</text>

        <line x1="88" y1="128" x2="108" y2="128" stroke="#1D6FA5" strokeWidth="1.5" />
        <text x="12" y="125" fill="#1D6FA5">CULATA ALUMINIO</text>
        <text x="12" y="137" fontSize="8.5">(8 válvulas · SOHC)</text>

        <line x1="88" y1="168" x2="108" y2="168" stroke="#C4841D" strokeWidth="1.5" />
        <text x="12" y="171" fill="#C4841D">JUNTA DE CULATA</text>

        <line x1="88" y1="262" x2="108" y2="262" stroke="#D9381E" strokeWidth="1.8" />
        <text x="12" y="259" fill="#D9381E">BLOQUE HIERRO</text>
        <text x="12" y="271" fontSize="8.5">(Volvo Redblock)</text>

        <line x1="88" y1="436" x2="108" y2="436" stroke="var(--svg-ink, #141518)" strokeWidth="1.2" />
        <text x="12" y="439">CÁRTER ACEITE</text>
      </g>

      {/* Valve Cover (Aluminum) */}
      <rect x="112" y="48" width="474" height="42" rx="10" fill="var(--svg-alu, #D9DEE6)" stroke="var(--svg-ink, #141518)" strokeWidth="2" />
      {/* Oil filler cap on front-top */}
      <rect x="498" y="34" width="44" height="14" rx="4" fill="#323741" stroke="var(--svg-ink, #141518)" strokeWidth="1.5" />
      <text x="128" y="64" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#2B303A">
        ÁRBOL DE LEVAS SUPERIOR (1 VUELTA POR CADA 2 DEL CIGÜEÑAL)
      </text>

      {/* Overhead Camshaft bar */}
      <rect x="118" y="72" width="516" height="12" rx="4" fill="#687282" stroke="var(--svg-ink, #141518)" strokeWidth="1.4" />

      {/* Aluminum Cylinder Head */}
      <rect x="112" y="90" width="474" height="74" fill="var(--svg-alu-soft, #E5E8EE)" stroke="var(--svg-ink, #141518)" strokeWidth="2" />

      {/* Head Gasket Line */}
      <rect x="110" y="164" width="478" height="7" fill="#C4841D" stroke="var(--svg-ink, #141518)" strokeWidth="1.2" />

      {/* Cast-Iron Redblock */}
      <rect x="112" y="171" width="474" height="186" fill="#D9381E" fillOpacity="0.16" stroke="#D9381E" strokeWidth="2.5" />
      {/* Outer Redblock side walls */}
      <rect x="108" y="171" width="12" height="186" fill="#D9381E" stroke="var(--svg-ink, #141518)" strokeWidth="1.4" />
      <rect x="578" y="171" width="12" height="186" fill="#D9381E" stroke="var(--svg-ink, #141518)" strokeWidth="1.4" />

      {/* Crankcase & Oil Pan */}
      <path
        d="M 112 357 L 586 357 L 586 432 Q 586 458 552 458 L 154 458 Q 112 458 112 432 Z"
        fill="var(--svg-sunk, #E3DDD0)"
        stroke="var(--svg-ink, #141518)"
        strokeWidth="2"
      />
      {/* Oil level in sump */}
      <path d="M 118 430 L 580 430 L 578 452 Q 575 456 552 456 L 154 456 Q 124 456 120 448 Z" fill="#C4841D" fillOpacity="0.32" />

      {/* 4 Cylinders in EXACT 0°–180°–180°–0° phase */}
      {cyls.map((c) => {
        const boreW = 84;
        const leftX = c.x - boreW / 2;
        const pistonTopY = c.pms ? 184 : 252;
        const wristY = pistonTopY + 30;
        const crankPinY = c.pms ? crankY - crankR : crankY + crankR;

        return (
          <g key={c.num}>
            {/* Cylinder Liner */}
            <rect x={leftX} y="171" width={boreW} height="184" fill="var(--svg-cyl, #FCFBF7)" stroke="var(--svg-ink, #141518)" strokeWidth="1.8" />
            {/* Chamber Gas Fill */}
            <rect x={leftX + 2} y="172" width={boreW - 4} height={Math.max(10, pistonTopY - 172)} fill={c.fill} />

            {/* Two Valves per cylinder (SOHC 8V) */}
            <line x1={c.x - 18} y1="84" x2={c.x - 18} y2={c.num === 3 ? 176 : 164} stroke="#363D4A" strokeWidth="3.5" />
            <line x1={c.x - 28} y1={c.num === 3 ? 176 : 164} x2={c.x - 8} y2={c.num === 3 ? 176 : 164} stroke="#1D6FA5" strokeWidth="4" />

            <line x1={c.x + 18} y1="84" x2={c.x + 18} y2={c.num === 4 ? 176 : 164} stroke="#363D4A" strokeWidth="3.5" />
            <line x1={c.x + 8} y1={c.num === 4 ? 176 : 164} x2={c.x + 28} y2={c.num === 4 ? 176 : 164} stroke="#D9381E" strokeWidth="4" />

            {/* Spark plug center on Cyl 1 flash */}
            <rect x={c.x - 4} y="116" width="8" height="48" fill="#FAF7F0" stroke="#2D323B" strokeWidth="1.2" />
            {c.num === 1 && (
              <circle cx={c.x} cy="175" r="9" fill="#59C4FF" fillOpacity="0.85" />
            )}

            {/* Piston */}
            <rect
              x={leftX + 4}
              y={pistonTopY}
              width={boreW - 8}
              height="48"
              rx="3"
              fill="#B7C0CE"
              stroke="var(--svg-ink, #141518)"
              strokeWidth="1.8"
            />
            {/* 3 Piston rings */}
            <line x1={leftX + 5} y1={pistonTopY + 8} x2={leftX + boreW - 5} y2={pistonTopY + 8} stroke="#232832" strokeWidth="2" />
            <line x1={leftX + 5} y1={pistonTopY + 14} x2={leftX + boreW - 5} y2={pistonTopY + 14} stroke="#232832" strokeWidth="2" />
            <line x1={leftX + 5} y1={pistonTopY + 20} x2={leftX + boreW - 5} y2={pistonTopY + 20} stroke="#232832" strokeWidth="2" />

            {/* Connecting Rod */}
            <line x1={c.x} y1={wristY} x2={c.x} y2={crankPinY} stroke="#6E7786" strokeWidth="11" strokeLinecap="round" />
            <line x1={c.x} y1={wristY} x2={c.x} y2={crankPinY} stroke="#CBD2DC" strokeWidth="4" strokeLinecap="round" />

            {/* Wrist pin */}
            <circle cx={c.x} cy={wristY} r="7" fill="#323844" stroke="#E8EDF5" strokeWidth="1.5" />

            {/* Crank web + pin */}
            <line x1={c.x} y1={crankY} x2={c.x} y2={crankPinY} stroke="#444C5C" strokeWidth="14" strokeLinecap="round" />
            <circle cx={c.x} cy={crankPinY} r="8" fill="#D9381E" stroke="#FFFDF9" strokeWidth="1.5" />

            {/* Phase badge above valve cover */}
            <text x={c.x} y="20" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill={c.color}>
              CIL. {c.num} · {c.pms ? 'PMS ▲' : 'PMI ▼'}
            </text>
            <text x={c.x} y="34" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700" fill="var(--svg-ink, #141518)">
              {c.phase}
            </text>
          </g>
        );
      })}

      {/* Crankshaft Main Axis Line */}
      <line x1="110" y1={crankY} x2="660" y2={crankY} stroke="#2E3440" strokeWidth="10" />
      <line x1="110" y1={crankY} x2="660" y2={crankY} stroke="#9EA7B6" strokeWidth="3" strokeDasharray="8 6" />
      {[124, 225, 345, 465, 574].map((mx) => (
        <circle key={mx} cx={mx} cy={crankY} r="9" fill="#545D6D" stroke="#FFFDF9" strokeWidth="1.5" />
      ))}

      {/* Front Timing Belt & Pulleys (2:1 exact ratio: Cam Pulley R=38 vs Crank Pulley R=19) */}
      <g>
        {/* Cam Pulley (2x teeth) */}
        <circle cx="662" cy="78" r="38" fill="#474F5E" stroke="var(--svg-ink, #141518)" strokeWidth="2.5" />
        <circle cx="662" cy="78" r="26" fill="var(--svg-bg, #F5F2EB)" stroke="var(--svg-ink, #141518)" strokeWidth="1.5" />
        <circle cx="662" cy="78" r="8" fill="#D9381E" />

        {/* Crank Pulley (1x teeth) */}
        <circle cx="662" cy={crankY} r="20" fill="#474F5E" stroke="var(--svg-ink, #141518)" strokeWidth="2.5" />
        <circle cx="662" cy={crankY} r="7" fill="#D9381E" />

        {/* Tensioner pulley */}
        <circle cx="619" cy="226" r="13" fill="#C4841D" stroke="var(--svg-ink, #141518)" strokeWidth="2" />

        {/* Toothed Timing Belt Path */}
        <path
          d="M 624 78 L 606 226 L 642 396 A 20 20 0 0 0 682 396 L 700 78 A 38 38 0 0 0 624 78 Z"
          fill="none"
          stroke="#1C1F26"
          strokeWidth="6"
          strokeDasharray="6 3"
        />

        {/* Timing Callout Box */}
        <rect x="712" y="132" width="98" height="148" rx="4" fill="var(--svg-card, #FCFBF7)" stroke="var(--svg-ink, #141518)" strokeWidth="1.2" />
        <text x="720" y="152" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#D9381E">
          CORREA 2:1
        </text>
        <text x="720" y="168" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-ink, #141518)">
          Polea superior
        </text>
        <text x="720" y="180" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-ink, #141518)">
          tiene el doble
        </text>
        <text x="720" y="192" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="var(--svg-ink, #141518)">
          de dientes.
        </text>
        <line x1="720" y1="205" x2="800" y2="205" stroke="var(--svg-rule, #D6CFC0)" />
        <text x="720" y="222" fontFamily="JetBrains Mono, monospace" fontSize="8.8" fontWeight="700" fill="#1D6FA5">
          FASE 1–4 / 2–3
        </text>
        <text x="720" y="236" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.8" fill="var(--svg-ink, #141518)">
          Suben juntos,
        </text>
        <text x="720" y="248" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.8" fill="var(--svg-ink, #141518)">
          pero desfasados
        </text>
        <text x="720" y="260" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.8" fontWeight="700" fill="#D9381E">
          360° en ciclo.
        </text>
      </g>

      {/* Bottom Engineering Spec Strip */}
      <text x="112" y="479" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="var(--svg-muted, #57544D)">
        CIGÜEÑAL PLANO 0°–180°–180°–0° · ORDEN DE ENCENDIDO 1–3–4–2 · B21A SOHC 8V (NO INTERFERENTE DE SERIE)
      </text>
    </svg>
  );
}
