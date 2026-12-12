import React from 'react';

/**
 * Esquema técnico anatómico completo de chasis Volvo 245 (RWD puro):
 * - CERO semiejes homocinéticos adelante (tracción trasera pura).
 * - Admisión + carburador Zenith-Stromberg en lado izquierdo del auto (conductor / arriba en vista planta).
 * - Escape en lado derecho del auto (acompañante / abajo en vista planta).
 * - Radiador sellado sin tapa + depósito de expansión presurizado.
 * - Discos ventilados de calle en las 4 ruedas + tambor interno trasero de freno de mano.
 * - viewBox 1000x562.5 (16:9) calibrado 1:1 con las 15 coordenadas (x%, y%) de CHASSIS_NODES.
 */
export default function VolvoXRayChassisSVG({ className = '' }) {
  return (
    <svg
      viewBox="0 0 1000 562.5"
      className={`tech-svg-plate ${className}`}
      role="img"
      aria-label="Esquema técnico rayos X completo del chasis Volvo 245 tracción trasera pura"
    >
      <defs>
        <pattern id="ch-grid" width="25" height="25" patternUnits="userSpaceOnUse">
          <path d="M 25 0 L 0 0 0 25" fill="none" stroke="var(--svg-grid, rgba(20,21,24,0.06))" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="1000" height="562.5" fill="var(--svg-bg, #F5F2EB)" />
      <rect width="1000" height="562.5" fill="url(#ch-grid)" />

      {/* Orientation Compass Labels (car facing LEFT -> Top = Driver/Left side, Bottom = Passenger/Right side) */}
      <g fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="var(--svg-muted, #57544D)">
        <text x="24" y="28">← FRENTE DEL VEHÍCULO (PARRILLA)</text>
        <text x="688" y="28">PARTE TRASERA (VOLVO 245 WAGON) →</text>
        <text x="24" y="546">LADO DERECHO (ACOMPAÑANTE · ESCAPE / DEPÓSITO EXPANSIÓN)</text>
        <text x="582" y="546">TRACCIÓN TRASERA PURA (RWD · SIN PALIERES ADELANTE)</text>
      </g>

      {/* Ghosted Boxy Volvo 245 Station Wagon Unibody Outline */}
      <path
        d="M 102 106 L 876 106 Q 912 106 914 142 L 914 420 Q 912 456 876 456 L 102 456 Q 76 456 76 422 L 76 140 Q 76 106 102 106 Z"
        fill="var(--svg-body, rgba(204,187,154,0.16))"
        stroke="var(--svg-ink, #141518)"
        strokeWidth="2.2"
        strokeDasharray="8 4"
      />
      {/* Cabin greenhouse glass outline */}
      <rect
        x="372"
        y="128"
        width="498"
        height="306"
        rx="12"
        fill="none"
        stroke="var(--svg-muted, #76746D)"
        strokeWidth="1.4"
      />
      {/* Windshield line */}
      <line x1="398" y1="128" x2="398" y2="434" stroke="var(--svg-muted, #76746D)" strokeWidth="1.6" />
      {/* Structural Longitudinal Frame Rails */}
      <rect x="112" y="182" width="764" height="10" rx="2" fill="var(--svg-rule, #C8C1B2)" stroke="var(--svg-ink, #141518)" strokeWidth="1" />
      <rect x="112" y="370" width="764" height="10" rx="2" fill="var(--svg-rule, #C8C1B2)" stroke="var(--svg-ink, #141518)" strokeWidth="1" />

      {/* ================= 4 WHEELS & TIRES ================= */}
      {/* Front Left (Driver side - top) */}
      <g>
        <rect x="172" y="64" width="128" height="44" rx="10" fill="#232730" stroke="#141518" strokeWidth="2.5" />
        <rect x="184" y="72" width="104" height="28" rx="4" fill="#323845" />
        {/* Ventilated Street Brake Disc & Caliper (NO CV SHAFT!) */}
        <rect x="218" y="108" width="38" height="22" rx="3" fill="#B9C1CD" stroke="#141518" strokeWidth="1.6" />
        <rect x="206" y="111" width="16" height="16" rx="2" fill="#D9381E" stroke="#141518" strokeWidth="1.2" />
      </g>

      {/* Front Right (Passenger side - bottom) */}
      <g>
        <rect x="172" y="454" width="128" height="44" rx="10" fill="#232730" stroke="#141518" strokeWidth="2.5" />
        <rect x="184" y="462" width="104" height="28" rx="4" fill="#323845" />
        {/* Ventilated Street Brake Disc & Caliper (Front Right) */}
        <rect x="218" y="432" width="38" height="22" rx="3" fill="#B9C1CD" stroke="#141518" strokeWidth="1.6" />
        <rect x="206" y="435" width="16" height="16" rx="2" fill="#D9381E" stroke="#141518" strokeWidth="1.2" />
      </g>

      {/* Rear Left (Driver side - top) */}
      <g>
        <rect x="692" y="64" width="128" height="44" rx="10" fill="#232730" stroke="#141518" strokeWidth="2.5" />
        <rect x="704" y="72" width="104" height="28" rx="4" fill="#323845" />
        {/* Rear Disc + internal handbrake drum */}
        <rect x="738" y="108" width="36" height="22" rx="3" fill="#B9C1CD" stroke="#141518" strokeWidth="1.6" />
        <rect x="728" y="112" width="14" height="14" rx="2" fill="#D9381E" stroke="#141518" strokeWidth="1.2" />
      </g>

      {/* Rear Right (Passenger side - bottom) */}
      <g>
        <rect x="692" y="454" width="128" height="44" rx="10" fill="#232730" stroke="#141518" strokeWidth="2.5" />
        <rect x="704" y="462" width="104" height="28" rx="4" fill="#323845" />
        {/* Rear Disc + caliper + 5-bolt hub */}
        <rect x="738" y="432" width="36" height="22" rx="3" fill="#B9C1CD" stroke="#141518" strokeWidth="1.6" />
        <rect x="728" y="436" width="14" height="14" rx="2" fill="#D9381E" stroke="#141518" strokeWidth="1.2" />
      </g>

      {/* ================= FRONT COOLING (SEALED RADIATOR + EXPANSION TANK) ================= */}
      {/* Sealed capless radiator (#2) */}
      <rect x="116" y="200" width="26" height="162" rx="3" fill="#2E3642" stroke="#141518" strokeWidth="2" />
      <line x1="129" y1="204" x2="129" y2="358" stroke="#4BA3DF" strokeWidth="2" strokeDasharray="5 4" />
      {/* Fan shroud & fan */}
      <polygon points="142,226 168,244 168,318 142,336" fill="#464E5C" stroke="#141518" strokeWidth="1.5" />
      {/* Pressurized Expansion Tank on Right/Passenger fender (bottom in top-down view) */}
      <rect x="148" y="392" width="36" height="24" rx="6" fill="#E0A33A" fillOpacity="0.72" stroke="#141518" strokeWidth="1.6" />
      <circle cx="166" cy="404" r="5" fill="#141518" />

      {/* ================= LONGITUDINAL REDBLOCK ENGINE (#1) ================= */}
      {/* Block & Valve Cover */}
      <rect x="192" y="242" width="148" height="78" rx="8" fill="#D9381E" stroke="#141518" strokeWidth="2.2" />
      <rect x="206" y="256" width="120" height="50" rx="5" fill="#D9DEE6" stroke="#141518" strokeWidth="1.5" />
      <text x="266" y="285" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#141518">
        VOLVO REDBLOCK
      </text>

      {/* Intake Manifold + Zenith-Stromberg Carburetor on LEFT/DRIVER SIDE (TOP) */}
      <path d="M 218 242 L 218 214 L 314 214 L 314 242" fill="none" stroke="#9AA4B2" strokeWidth="8" />
      <circle cx="266" cy="206" r="16" fill="#CFD6E0" stroke="#141518" strokeWidth="1.8" />
      <text x="266" y="182" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#1D6FA5">
        ADMISIÓN + CARBURADOR (IZQ.)
      </text>

      {/* Exhaust Manifold on RIGHT/PASSENGER SIDE (BOTTOM) running back to muffler */}
      <path
        d="M 224 320 L 224 344 L 318 344 L 318 320 M 300 344 L 460 356 L 680 356 L 780 386 L 900 386"
        fill="none"
        stroke="#8C735B"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="468" y="344" width="66" height="24" rx="8" fill="#7D6C5D" stroke="#141518" strokeWidth="1.5" />
      <rect x="782" y="373" width="76" height="26" rx="8" fill="#7D6C5D" stroke="#141518" strokeWidth="1.5" />

      {/* Alternator (#3) lower front passenger side */}
      <rect x="176" y="326" width="34" height="28" rx="6" fill="#C4841D" stroke="#141518" strokeWidth="1.8" />

      {/* ================= FRONT MACPHERSON STRUTS & STEERING RACK ================= */}
      {/* Front MacPherson Strut Towers (#10) - PURE NON-DRIVEN HUBS */}
      <circle cx="236" cy="152" r="21" fill="none" stroke="#B87B16" strokeWidth="5" strokeDasharray="6 3" />
      <circle cx="236" cy="152" r="8" fill="#B87B16" stroke="#141518" strokeWidth="1.5" />

      <circle cx="236" cy="410" r="21" fill="none" stroke="#B87B16" strokeWidth="5" strokeDasharray="6 3" />
      <circle cx="236" cy="410" r="8" fill="#B87B16" stroke="#141518" strokeWidth="1.5" />

      {/* Steering Wheel & Column (#8) on Driver (Left/Top) side */}
      <ellipse cx="446" cy="196" rx="14" ry="26" fill="none" stroke="#1D6FA5" strokeWidth="5" />
      <line x1="436" y1="196" x2="296" y2="224" stroke="#1D6FA5" strokeWidth="6" strokeLinecap="round" />

      {/* Rack & Pinion Steering Gear + Tie Rods (#9) */}
      <rect x="278" y="216" width="16" height="130" rx="4" fill="#1D6FA5" stroke="#141518" strokeWidth="1.8" />
      <line x1="286" y1="216" x2="254" y2="128" stroke="#1D6FA5" strokeWidth="5" strokeLinecap="round" />
      <line x1="286" y1="346" x2="254" y2="434" stroke="#1D6FA5" strokeWidth="5" strokeLinecap="round" />
      <circle cx="254" cy="128" r="5" fill="#E0A33A" stroke="#141518" strokeWidth="1.2" />
      <circle cx="254" cy="434" r="5" fill="#E0A33A" stroke="#141518" strokeWidth="1.2" />

      {/* Brake Booster & Dual Master Cylinder on Firewall (Driver side) */}
      <circle cx="358" cy="176" r="17" fill="#2A2F38" stroke="#141518" strokeWidth="1.8" />
      <rect x="332" y="168" width="22" height="16" rx="3" fill="#E5DFC8" stroke="#141518" strokeWidth="1.4" />

      {/* ================= RWD DRIVETRAIN: CLUTCH -> GEARBOX -> CARDAN -> DIFFERENTIAL ================= */}
      {/* Clutch Bellhousing & Flywheel (#4) */}
      <polygon points="340,246 392,256 392,306 340,316" fill="#677282" stroke="#141518" strokeWidth="2" />
      {/* Manual Gearbox M46/M47 (#5) */}
      <rect x="392" y="254" width="98" height="54" rx="6" fill="#8D98A8" stroke="#141518" strokeWidth="2" />
      <line x1="414" y1="254" x2="414" y2="308" stroke="#3B424E" strokeWidth="1.5" />
      <line x1="438" y1="254" x2="438" y2="308" stroke="#3B424E" strokeWidth="1.5" />
      <line x1="462" y1="254" x2="462" y2="308" stroke="#3B424E" strokeWidth="1.5" />

      {/* Driveshaft / Cardan with U-Joints (#6) */}
      <circle cx="502" cy="281" r="9" fill="#D9381E" stroke="#141518" strokeWidth="1.8" />
      <rect x="508" y="274" width="204" height="14" rx="4" fill="#B5BDC9" stroke="#141518" strokeWidth="2" />
      <circle cx="718" cy="281" r="9" fill="#D9381E" stroke="#141518" strokeWidth="1.8" />

      {/* Rear Solid Axle & Differential Housing (#7) */}
      <rect x="748" y="128" width="16" height="306" rx="4" fill="#677282" stroke="#141518" strokeWidth="2" />
      <circle cx="756" cy="281" r="34" fill="#464E5C" stroke="#141518" strokeWidth="2.4" />
      <circle cx="756" cy="281" r="16" fill="#D9381E" stroke="#FFFDF9" strokeWidth="1.5" />

      {/* Rear Suspension Trailing Arms & Coil Springs (#13) */}
      <line x1="650" y1="188" x2="756" y2="178" stroke="#B87B16" strokeWidth="7" strokeLinecap="round" />
      <line x1="650" y1="374" x2="756" y2="384" stroke="#B87B16" strokeWidth="7" strokeLinecap="round" />
      <circle cx="756" cy="176" r="16" fill="none" stroke="#B87B16" strokeWidth="5" strokeDasharray="5 3" />
      <circle cx="756" cy="386" r="16" fill="none" stroke="#B87B16" strokeWidth="5" strokeDasharray="5 3" />

      {/* Rear Fuel Tank (#15) safely behind solid axle */}
      <rect x="814" y="198" width="76" height="156" rx="14" fill="#5B4B8A" fillOpacity="0.28" stroke="#5B4B8A" strokeWidth="2.4" />
      <text x="852" y="274" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#5B4B8A">
        ESTANQUE
      </text>
      <text x="852" y="288" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#5B4B8A">
        60 L
      </text>
    </svg>
  );
}
