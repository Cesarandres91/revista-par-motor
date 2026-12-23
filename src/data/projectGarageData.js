/**
 * PAR MOTOR — GARAJE DE AUTOS PROYECTO, TUNING CON COMPROMISOS REALES (DYNO)
 * Y PERSONALIZACIÓN VISUAL TUERCA (#2, #6, #8)
 */

export const PROJECT_CARS = [
  {
    id: 'mazda3-bp',
    spriteKey: 'mazda3_sedan',
    name: 'Mazda 3 Sedán BP 2.0 Skyactiv-G',
    shortName: 'Mazda 3 BP',
    tagline: 'Tu Auto Base · FWD Equilibrado con G-Vectoring',
    origin: 'Hiroshima, Japón',
    drivetrain: 'fwd',
    drivetrainLabel: 'FWD · 6MT Skyactiv',
    unlockPrice: 0,
    starter: true,
    bayKey: 'mazda',
    bodyStyle: 'sedan',
    length: 4.66,
    width: 1.795,
    mirrorWidth: 2.028,
    wheelbase: 2.725,
    frontOverhang: 0.94,
    rearOverhang: 0.995,
    track: 1.57,
    maxSteerDeg: 35.0,
    steerRatio: 13.5,
    bodyColor: '#C22520',
    bodyHighlight: '#EA4A42',
    bodyDark: '#7C1411',
    basePaintHue: 2, // Soul Red base hue in sprite
    paintMode: 'hue_shift',
    accentBadge: 'M3',
    hasPopups: false,
    hasPandaHood: false,
    baseMassKg: 1350,
    basePowerHp: 155,
    baseTorqueNm: 200,
    baseMu: 0.93,
    baseBrakeDecel: 8.6,
    baseFadeTempC: 245,
    baseTurnResponse: 7.4,
    gears: ['1', '2', '3', '4', '5', '6'],
    baseGearMaxKmh: [44, 76, 110, 142, 174, 205],
    idleRpm: 750,
    torquePeakLow: 3300,
    torquePeakHigh: 5700,
    baseRedlineRpm: 6500,
    engineBrakeFactor: 0.88,
    gvcEnabled: true,
    kenjiNote:
      '“Noble, predecible y con alta compresión 13:1. En subida fuerte si aceleras a fondo doblando saturarás el tren delantero: ajusta el reparto de frenos para ayudar a rotar la cola entrando.”',
  },
  {
    id: 'volvo-245-turbo',
    spriteKey: 'volvo_245',
    name: 'Volvo 245 "Ladrillo Sueco" Redblock',
    shortName: 'Volvo 245 RWD',
    tagline: 'Casco Clásico · Tracción Trasera + Caja M46 con Overdrive',
    origin: 'Gotemburgo, Suecia',
    drivetrain: 'rwd',
    drivetrainLabel: 'RWD · M46 (4V + OD)',
    unlockPrice: 420,
    starter: false,
    bayKey: 'volvo',
    bodyStyle: 'wagon',
    length: 4.79,
    width: 1.71,
    mirrorWidth: 1.94,
    wheelbase: 2.64,
    frontOverhang: 0.91,
    rearOverhang: 1.24,
    track: 1.43,
    maxSteerDeg: 38.5,
    steerRatio: 15.5,
    bodyColor: '#CBB994',
    bodyHighlight: '#E6D9BC',
    bodyDark: '#877656',
    basePaintHue: 38, // Champagne Beige base hue
    paintMode: 'beige_shift',
    accentBadge: '245',
    hasPopups: false,
    hasPandaHood: false,
    baseMassKg: 1330,
    basePowerHp: 118,
    baseTorqueNm: 175,
    baseMu: 0.89,
    baseBrakeDecel: 8.1,
    baseFadeTempC: 235,
    baseTurnResponse: 6.5,
    gears: ['1', '2', '3', '4', 'OD'],
    baseGearMaxKmh: [40, 70, 106, 144, 182],
    idleRpm: 800,
    torquePeakLow: 2700,
    torquePeakHigh: 5000,
    baseRedlineRpm: 6000,
    engineBrakeFactor: 0.94,
    gvcEnabled: false,
    kenjiNote:
      '“Su bloque B21 de hierro fundido nació para aguantar un Turbo Grupo A gigante. Con turbo grande tendrás lag abajo de 3.400 RPM, pero cuando infle en subida te va a pegar al respaldo.”',
  },
  {
    id: 'miata-na',
    spriteKey: 'miata_na',
    name: 'Roadster NA 1.8 Lightweight (Miata)',
    shortName: 'Roadster NA',
    tagline: 'Pluma 50:50 · Doble Horquilla en las 4 Ruedas & Faros Pop-Up',
    origin: 'Hiroshima, Japón',
    drivetrain: 'rwd',
    drivetrainLabel: 'RWD · 5MT Relación Corta',
    unlockPrice: 680,
    starter: false,
    bayKey: 'chassis',
    bodyStyle: 'coupe',
    length: 3.95,
    width: 1.675,
    mirrorWidth: 1.86,
    wheelbase: 2.265,
    frontOverhang: 0.77,
    rearOverhang: 0.915,
    track: 1.41,
    maxSteerDeg: 36.5,
    steerRatio: 13.0,
    bodyColor: '#1E6BD6',
    bodyHighlight: '#4D94F7',
    bodyDark: '#124085',
    basePaintHue: 211, // Mariner Blue base hue
    paintMode: 'hue_shift',
    accentBadge: 'NA',
    hasPopups: true,
    hasPandaHood: false,
    baseMassKg: 990,
    basePowerHp: 131,
    baseTorqueNm: 152,
    baseMu: 0.97,
    baseBrakeDecel: 9.2,
    baseFadeTempC: 265,
    baseTurnResponse: 9.1,
    gears: ['1', '2', '3', '4', '5'],
    baseGearMaxKmh: [46, 78, 112, 146, 184],
    idleRpm: 850,
    torquePeakLow: 3800,
    torquePeakHigh: 6500,
    baseRedlineRpm: 7200,
    engineBrakeFactor: 0.92,
    gvcEnabled: false,
    kenjiNote:
      '“Con 990 kg cambia de apoyo como un bisturí. Si le montas un Compresor Volumétrico sale disparado de horquillas lentas; con ITBs grita hasta 8.000 RPM como un auto de carrera.”',
  },
  {
    id: 'ae86-trueno',
    spriteKey: 'ae86_trueno',
    name: 'Hachi-Roku AE86 GT-Apex 4A-GE',
    shortName: 'AE86 Trueno',
    tagline: 'Leyenda del Touge · 940 kg, Twin-Cam & Pintura Panda',
    origin: 'Tahara, Japón',
    drivetrain: 'rwd',
    drivetrainLabel: 'RWD · 5MT T50 Touge',
    unlockPrice: 950,
    starter: false,
    bayKey: 'turbo',
    bodyStyle: 'hatchback',
    length: 4.18,
    width: 1.625,
    mirrorWidth: 1.82,
    wheelbase: 2.4,
    frontOverhang: 0.83,
    rearOverhang: 0.95,
    track: 1.355,
    maxSteerDeg: 37.5,
    steerRatio: 13.2,
    bodyColor: '#ECEAE4',
    bodyHighlight: '#FFFFFF',
    bodyDark: '#B7B4AC',
    basePaintHue: 0,
    paintMode: 'panda_white',
    accentBadge: '86',
    hasPopups: true,
    hasPandaHood: true,
    baseMassKg: 940,
    basePowerHp: 130,
    baseTorqueNm: 149,
    baseMu: 0.96,
    baseBrakeDecel: 9.3,
    baseFadeTempC: 270,
    baseTurnResponse: 9.4,
    gears: ['1', '2', '3', '4', '5'],
    baseGearMaxKmh: [48, 82, 118, 152, 190],
    idleRpm: 900,
    torquePeakLow: 4400,
    torquePeakHigh: 7100,
    baseRedlineRpm: 7600,
    engineBrakeFactor: 1.0,
    gvcEnabled: false,
    kenjiNote:
      '“Con los 4 cuerpos independientes (ITBs 20V Grupo A) pierde fuerza abajo de 4.200 RPM, pero estira hasta casi 8.500 RPM con respuesta telepática al pie derecho en pleno descenso.”',
  },
];

export const UPGRADE_CATEGORIES = [
  {
    id: 'tires',
    name: 'Compuesto de Neumáticos',
    icon: '🛞',
    physicsTarget: 'Círculo de Fricción (μ)',
    tiers: [
      {
        level: 0,
        name: 'Radial Calle OEM (Treadwear 420)',
        price: 0,
        badge: 'STOCK',
        muAdd: 0,
        desc: 'Compuesto duro pensado para durar 50.000 km; avisa chillando temprano cuando superas su límite lateral.',
      },
      {
        level: 1,
        name: 'Sport UHP (Pilot / Potenza TW 300)',
        price: 180,
        badge: '+0.08 μ AGARRE',
        muAdd: 0.08,
        desc: 'Hombros reforzados y sílice de alta histéresis: puedes frenar más tarde y sostener mayor velocidad en el ápice.',
      },
      {
        level: 2,
        name: 'Semi-Slick Touge 200TW',
        price: 360,
        badge: '+0.17 μ PRO',
        muAdd: 0.17,
        desc: 'Carcasa rígida de track-day que agranda el círculo de fricción un 18%, transformando el paso por curva.',
      },
    ],
  },
  {
    id: 'brakes',
    name: 'Frenos & Fluido Térmico',
    icon: '🔥',
    physicsTarget: 'Mordiente y Resistencia al Fade en Bajada',
    tiers: [
      {
        level: 0,
        name: 'Pastillas Orgánicas + Líquido OEM',
        price: 0,
        badge: 'STOCK (~245 °C)',
        brakeAdd: 0,
        fadeAddC: 0,
        coolMul: 1.0,
        desc: 'Seguros en ciudad, pero en un descenso largo de montaña sin freno motor hierven y pierden mordiente (fade).',
      },
      {
        level: 1,
        name: 'Pastillas Sport + DOT 4 Racing + Flexibles Inox',
        price: 160,
        badge: 'FADE 315 °C · +10% FRENO',
        brakeAdd: 0.9,
        fadeAddC: 70,
        coolMul: 1.22,
        desc: 'Eleva el punto de ebullición seco sobre 310 °C y elimina la esponjosidad de las mangueras de goma en caliente.',
      },
      {
        level: 2,
        name: 'Discos Ranurados Ventilados + Compuesto Touge',
        price: 340,
        badge: 'FADE 390 °C · +20% FRENO',
        brakeAdd: 1.75,
        fadeAddC: 145,
        coolMul: 1.5,
        desc: 'Evacúa gases y calor rápidamente en bajadas del -10%, permitiendo trail-braking profundo curva tras curva.',
      },
    ],
  },
  {
    id: 'suspension',
    name: 'Suspensión & Geometría',
    icon: '🔩',
    physicsTarget: 'Transferencia de Peso en S y Crestas',
    tiers: [
      {
        level: 0,
        name: 'Amortiguadores y Espirales de Fábrica',
        price: 0,
        badge: 'STOCK',
        turnAdd: 0,
        crestStab: 0,
        desc: 'Cómodos en baches, pero con rolido lento al enlazar curvas en S o coronar cambios de rasante.',
      },
      {
        level: 1,
        name: 'Monotubo Sport + Barras Estabilizadoras',
        price: 210,
        badge: '+18% AGILIDAD EN S',
        turnAdd: 1.35,
        crestStab: 0.18,
        desc: 'Controla la velocidad de transferencia lateral (bajo rolido) para que el frente obedezca al instante en chicanas.',
      },
      {
        level: 2,
        name: 'Coilovers Regulables Touge Spec',
        price: 410,
        badge: '+34% PRECISIÓN + SETUP',
        turnAdd: 2.55,
        crestStab: 0.35,
        desc: 'Baja el centro de gravedad (h_CG) y mantiene los neumáticos pegados al asfalto al coronar crestas rápidas.',
      },
    ],
  },
  {
    id: 'power',
    name: 'Bloque Motor & Flujo Base',
    icon: '⚡',
    physicsTarget: 'Base Volumétrica para el Banco Dyno',
    tiers: [
      {
        level: 0,
        name: 'Internos y Admisión Originales',
        price: 0,
        badge: 'STOCK',
        hpMul: 1.0,
        redlineAdd: 0,
        lowTorqueBoost: 0,
        desc: 'Configuración original confiable; exige elegir muy bien la marcha para no caer de vueltas en subidas.',
      },
      {
        level: 1,
        name: 'Admisión Fría + Múltiple Inox 4-2-1 + ECU',
        price: 240,
        badge: '+14% FLUJO & SONIDO',
        hpMul: 1.14,
        redlineAdd: 200,
        lowTorqueBoost: 0.08,
        desc: 'Desahoga el barrido de gases y habilita elegir Carácter de Inducción especializado en la Sala Dyno.',
      },
      {
        level: 2,
        name: 'Internos Forjados & Culata Porteada Etapa 2',
        price: 490,
        badge: '+26% BASE FORJADA',
        hpMul: 1.26,
        redlineAdd: 350,
        lowTorqueBoost: 0.14,
        desc: 'Bielas y pistones listos para soportar ITBs de 8.400 RPM o alta presión de Turbo en el Dinamómetro.',
      },
    ],
  },
  {
    id: 'drivetrain',
    name: 'Diferencial LSD & Aligeramiento',
    icon: '⚙️',
    physicsTarget: 'Tracción Saliendo de Horquillas y Relación Peso/Potencia',
    tiers: [
      {
        level: 0,
        name: 'Diferencial Abierto + Interior Completo',
        price: 0,
        badge: 'STOCK',
        massCutKg: 0,
        lsdLevel: 0,
        desc: 'En horquillas cerradas en subida, la rueda interior descargada patina y desperdicia empuje.',
      },
      {
        level: 1,
        name: 'Butaca Bucket + Volante Motor Liviano (-35 kg)',
        price: 190,
        badge: '-35 KG · RPM ÁGILES',
        massCutKg: 35,
        lsdLevel: 0.45,
        desc: 'Menos inercia rotacional para rebajes instantáneos (rev-matching) y menos masa que frenar y acelerar.',
      },
      {
        level: 2,
        name: 'Autoblocante Torsen / LSD 1.5 Vías + Dieta (-70 kg)',
        price: 350,
        badge: 'LSD 1.5W · -70 KG',
        massCutKg: 70,
        lsdLevel: 1.0,
        desc: 'Envía par a la rueda exterior apoyada: catapulta el auto hacia arriba al salir de cada vértice cerrado.',
      },
    ],
  },
];

/**
 * #2 TUNING CON COMPROMISOS MECÁNICOS REALES (TRADE-OFFS EN EL DYNO Y EN PISTA)
 */
export const ENGINE_CHARACTERS = [
  {
    id: 'balanced_oem',
    name: 'Pleno Atmosférico / Mapa Lineal',
    price: 0,
    badge: 'EQUILIBRADO · 0 LAG',
    lowTorqueMul: 1.0,
    midTorqueMul: 1.0,
    highPowerMul: 1.0,
    redlineDelta: 0,
    turboLagSec: 0,
    hasTurboWhistle: false,
    pros: 'Curva predecible desde ralentí hasta el corte, cero lag y mínima fatiga térmica.',
    cons: 'Sin la patada explosiva de un turbo grande ni el techo de 8.400 RPM de los ITBs.',
  },
  {
    id: 'itb_highrev',
    name: 'Cuerpos Independientes (ITBs) + Levas 272°',
    price: 260,
    badge: '+750 RPM · RESPUESTA INSTANTÁNEA',
    lowTorqueMul: 0.86, // Trade-off: pierde bajos por cruce de levas!
    midTorqueMul: 0.98,
    highPowerMul: 1.18, // Explota arriba de 5.200 RPM!
    redlineDelta: 750,
    turboLagSec: 0,
    hasTurboWhistle: false,
    pros: 'Respuesta telepática al acelerador (0.00s lag) para modular derrapes y +750 RPM extra de grito agudo.',
    cons: 'Pierde 14% de par abajo de 3.800 RPM: si no rebajas marcha en subida, el motor queda vacío.',
  },
  {
    id: 'big_turbo',
    name: 'Turbocompresor Grande Grupo A + Intercooler',
    price: 320,
    badge: '+28% PATADA BOOST · TURBO LAG',
    lowTorqueMul: 0.82, // Trade-off: baja compresión fuera de boost!
    midTorqueMul: 1.24,
    highPowerMul: 1.26,
    redlineDelta: 150,
    turboLagSec: 0.55, // Tarda ~0.55s en cargar presión tras soltar el gas!
    hasTurboWhistle: true,
    pros: 'Montaña brutal de par desde media vuelta (+26% CV) que devora rectas y subidas empinadas.',
    cons: 'Sufre Turbo Lag (0.55s en cargar bar): debes anticipar el gas antes del ápice y dosificar cuando entra el golpe de boost.',
  },
  {
    id: 'supercharger_mid',
    name: 'Compresor Volumétrico Roots (Torque Inmediato)',
    price: 280,
    badge: '+24% PAR BAJO/MEDIO · TECHO CORTO',
    lowTorqueMul: 1.25, // Empuja desde el sótano!
    midTorqueMul: 1.18,
    highPowerMul: 0.96, // Trade-off: arrastre parasitario arriba!
    redlineDelta: -250,
    turboLagSec: 0.04,
    hasTurboWhistle: false,
    pros: 'Torque instantáneo desde 2.000 RPM sin esperar turbina: te saca catapultado de horquillas de 1ª y 2ª.',
    cons: 'Pierde eficiencia a muy altas RPM (-250 RPM de corte) frente a los ITBs o al Turbo grande.',
  },
];

export const SETUP_PRESETS = {
  balance: [
    {
      id: 'safe',
      label: 'Estable (Seguro)',
      oversteerDelta: -0.14,
      turnAdd: -0.35,
      desc: 'Ligera convergencia trasera positiva: la cola va plantada en frenadas en apoyo, ideal para aprender.',
    },
    {
      id: 'neutral',
      label: 'Neutro (Ágil)',
      oversteerDelta: 0,
      turnAdd: 0.25,
      desc: 'Caída negativa delantera equilibrada (-1.5°): entrada limpia al ápice sin nerviosismo.',
    },
    {
      id: 'rotate',
      label: 'Rotación Touge',
      oversteerDelta: 0.22,
      turnAdd: 0.7,
      desc: 'Trasera viva que ayuda a apuntar la trompa dentro de horquillas cerradas soltando gas o con trail-braking.',
    },
  ],
  finalDrive: [
    {
      id: 'balanced',
      label: 'Relación Mixta (Ruta)',
      ratioScale: 1.0,
      accelMul: 1.0,
      desc: 'Desarrollos originales equilibrados para rectas rápidas y enlaces largos.',
    },
    {
      id: 'short',
      label: 'Grupo Corto (Montaña)',
      ratioScale: 0.89,
      accelMul: 1.11,
      desc: 'Acorta un 11% todas las marchas: multiplica el par en las ruedas para trepar subidas del +11% y usar freno motor.',
    },
  ],
};

export const FINE_TUNE_DEFAULTS = {
  boostMapPct: 0, // -10 .. +15 (%)
  brakeBiasPct: 60, // 52 .. 68 (% delantero)
  tirePsi: 31, // 26 .. 36 (PSI)
  suspStiffness: 3, // 1 .. 5
};

/**
 * #6 CATÁLOGO DE PERSONALIZACIÓN ESTÉTICA TUERCA (PINTURAS, LLANTAS, CÁLIPERS, FAROS Y ESCAPE/AERO)
 */
export const VISUAL_CATALOG = {
  paints: [
    { id: 'factory', name: 'Color Original de Catálogo', price: 0, swatch: null, targetHue: null },
    { id: 'classic_red', name: 'Rojo Competición / Shinriku', price: 110, swatch: '#D62420', targetHue: 3, satMul: 1.18, lumShift: -0.02 },
    { id: 'midnight_blue', name: 'Azul Medianoche Wangan', price: 120, swatch: '#1B3F8B', targetHue: 222, satMul: 1.12, lumShift: -0.1 },
    { id: 'sunburst_yellow', name: 'Amarillo Sunburst Touge', price: 130, swatch: '#EAB308', targetHue: 47, satMul: 1.25, lumShift: 0.04 },
    { id: 'gunmetal_dark', name: 'Gris Gunmetal Forjado', price: 120, swatch: '#4B5563', targetHue: 215, satMul: 0.22, lumShift: -0.12 },
    {
      id: 'trophy_brg_gold',
      name: 'Verde Racing & Oro Campeón',
      price: 0,
      bossUnlockId: 'elena-miata',
      bossLabel: 'Trofeo Jefe #4 Elena',
      swatch: '#155E3B',
      targetHue: 152,
      satMul: 1.05,
      lumShift: -0.11,
    },
  ],
  rims: [
    { id: 'oem', name: 'Aleación Original OEM', price: 0, rimCol: '#9CA3AF', spokeStyle: 'oem' },
    { id: 'watanabe', name: 'RS Watanabe 8-Rayos Gunmetal', price: 130, rimCol: '#374151', lipCol: '#D1D5DB', spokeStyle: 'eight' },
    { id: 'te37', name: 'Volk Racing TE37 Bronce Forjado', price: 170, rimCol: '#92613A', lipCol: '#C58F63', spokeStyle: 'six' },
    {
      id: 'bbs_gold',
      name: 'BBS Super RS Malla Dorada',
      price: 0,
      bossUnlockId: 'ramiro-wrx',
      bossLabel: 'Trofeo Jefe #3 Ramiro',
      rimCol: '#EAB308',
      lipCol: '#F3F4F6',
      spokeStyle: 'mesh',
    },
  ],
  calipers: [
    { id: 'silver', name: 'Cáliper Hierro/Plata OEM', price: 0, color: '#9CA3AF' },
    { id: 'brembo_red', name: 'Rojo Brembo Competición', price: 65, color: '#EF4444' },
    { id: 'endless_blue', name: 'Azul Endless Japón', price: 75, color: '#38BDF8' },
    { id: 'spoon_gold', name: 'Oro Anodizado Nissin/Endless', price: 80, color: '#FACC15' },
  ],
  headlights: [
    { id: 'warm_oem', name: 'Halógenos Cálidos de Época', price: 0, beamRgba: '255, 245, 192', fogYellow: false },
    {
      id: 'jdm_yellow',
      name: 'Neblineros Amarillos JDM 90s',
      price: 95,
      bossUnlockId: 'lucas-vtec',
      bossLabel: 'Gratis al vencer Jefe #1 (o $95)',
      beamRgba: '255, 214, 46',
      fogYellow: true,
    },
    { id: 'xenon_ice', name: 'Proyectores HID 6000K Hielo', price: 115, beamRgba: '190, 236, 255', fogYellow: false },
  ],
  exhaustAero: [
    { id: 'oem', name: 'Escape y Parachoques Original', price: 0, hasCannon: false, hasBackfire: false, hasAero: false },
    {
      id: 'jdm_cannon',
      name: 'Cañón Inox JDM + Fogonazo Backfire',
      price: 140,
      bossUnlockId: 'sofia-gti',
      bossLabel: 'Gratis al vencer Jefe #2 (o $140)',
      hasCannon: true,
      hasBackfire: true,
      hasAero: false,
    },
    {
      id: 'touge_aero',
      name: 'Kit Touge Carbono (Splitter + Alerón GT + Escape Flama)',
      price: 260,
      bossUnlockId: 'hector-944',
      bossLabel: 'Trofeo Jefe Final #5 (o $260)',
      hasCannon: true,
      hasBackfire: true,
      hasAero: true,
    },
  ],
};

export const DEFAULT_VISUAL_SPEC = {
  paintId: 'factory',
  rimsId: 'oem',
  caliperId: 'silver',
  headlightId: 'warm_oem',
  exhaustAeroId: 'oem',
};

export const DEFAULT_GARAGE_STATE = {
  ownedCars: ['mazda3-bp'],
  activeCarId: 'mazda3-bp',
  upgrades: {
    'mazda3-bp': { tires: 0, brakes: 0, suspension: 0, power: 0, drivetrain: 0 },
  },
  engineCharacters: {
    'mazda3-bp': 'balanced_oem',
  },
  unlockedCharacters: {
    'mazda3-bp': ['balanced_oem'],
  },
  setups: {
    'mazda3-bp': { balance: 'neutral', finalDrive: 'balanced', ...FINE_TUNE_DEFAULTS },
  },
  visuals: {
    'mazda3-bp': { ...DEFAULT_VISUAL_SPEC },
  },
  unlockedVisuals: {
    'mazda3-bp': ['paint:factory', 'rims:oem', 'calipers:silver', 'headlights:warm_oem', 'exhaustAero:oem'],
  },
};

export function normalizeGarageState(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_GARAGE_STATE;
  const owned = Array.from(new Set(['mazda3-bp', ...(Array.isArray(raw.ownedCars) ? raw.ownedCars : [])]));
  const activeCarId = owned.includes(raw.activeCarId) ? raw.activeCarId : 'mazda3-bp';
  return {
    ownedCars: owned,
    activeCarId,
    upgrades: typeof raw.upgrades === 'object' && raw.upgrades ? raw.upgrades : DEFAULT_GARAGE_STATE.upgrades,
    unlockedUpgrades: typeof raw.unlockedUpgrades === 'object' && raw.unlockedUpgrades ? raw.unlockedUpgrades : {},
    engineCharacters:
      typeof raw.engineCharacters === 'object' && raw.engineCharacters
        ? raw.engineCharacters
        : DEFAULT_GARAGE_STATE.engineCharacters,
    unlockedCharacters:
      typeof raw.unlockedCharacters === 'object' && raw.unlockedCharacters
        ? raw.unlockedCharacters
        : DEFAULT_GARAGE_STATE.unlockedCharacters,
    setups: typeof raw.setups === 'object' && raw.setups ? raw.setups : DEFAULT_GARAGE_STATE.setups,
    visuals: typeof raw.visuals === 'object' && raw.visuals ? raw.visuals : DEFAULT_GARAGE_STATE.visuals,
    unlockedVisuals:
      typeof raw.unlockedVisuals === 'object' && raw.unlockedVisuals
        ? raw.unlockedVisuals
        : DEFAULT_GARAGE_STATE.unlockedVisuals,
  };
}

/**
 * Evalúa el multiplicador real de par motor a un RPM dado según el Carácter de Inducción elegido.
 * Se usa IDÉNTICO en los rodillos del Banco Dyno y en la simulación física a 60 FPS en pista!
 */
export function evaluateTorqueShapeAtRpm(rpm, spec) {
  const idle = spec.idleRpm || 800;
  const lowPeak = spec.torquePeakLow || 3400;
  const highPeak = spec.torquePeakHigh || 5800;
  const redline = spec.redlineRpm || 6600;
  const charObj =
    ENGINE_CHARACTERS.find((c) => c.id === spec.engineCharacterId) || ENGINE_CHARACTERS[0];

  // Base volumetric efficiency bell curve
  let baseCurve = 0.72;
  if (rpm <= lowPeak) {
    const u = Math.max(0, (rpm - idle) / Math.max(400, lowPeak - idle));
    baseCurve = 0.62 + (spec.lowTorqueBoost || 0) * 0.4 + 0.38 * Math.sin(u * (Math.PI / 2));
  } else if (rpm <= highPeak) {
    const u = (rpm - lowPeak) / Math.max(400, highPeak - lowPeak);
    baseCurve = 1.0 + 0.03 * Math.sin(u * Math.PI);
  } else {
    const u = Math.min(1.15, (rpm - highPeak) / Math.max(300, redline - highPeak));
    baseCurve = Math.max(0.76, 1.0 - u * 0.16);
  }

  // Apply chosen Induction Character shape (ITB top-end scream vs Big Turbo mid/top surge vs Supercharger low grunt!)
  const rpmNorm = Math.max(0, Math.min(1, (rpm - idle) / Math.max(1000, redline - idle)));
  let charMul = 1.0;
  if (rpmNorm < 0.38) {
    const t = rpmNorm / 0.38;
    charMul = charObj.lowTorqueMul * (1 - t) + charObj.midTorqueMul * t;
  } else if (rpmNorm < 0.72) {
    const t = (rpmNorm - 0.38) / 0.34;
    charMul = charObj.midTorqueMul * (1 - t * 0.3) + charObj.highPowerMul * (t * 0.3);
  } else {
    const t = (rpmNorm - 0.72) / 0.28;
    charMul = charObj.midTorqueMul * 0.2 * (1 - t) + charObj.highPowerMul * (0.8 + 0.2 * t);
  }

  // Map / Boost ECU fine-tune slider (-10% .. +15%)
  const mapBoostMul = 1 + ((spec.fineTune?.boostMapPct || 0) / 100) * 0.75;
  return baseCurve * charMul * mapBoostMul;
}

/**
 * Genera la curva completa para el Banco de Rodillos (Dyno): Par (Nm) y Potencia (CV) cada 200 RPM.
 */
export function computeDynoCurve(spec) {
  const startRpm = 1200;
  const endRpm = spec.redlineRpm;
  const basePeakNm = (spec.baseTorqueNm || 170) * (spec.rawHpMul || 1);
  const points = [];
  let peakHp = 0;
  let peakHpRpm = startRpm;
  let peakNm = 0;
  let peakNmRpm = startRpm;

  for (let rpm = startRpm; rpm <= endRpm; rpm += 150) {
    const shape = evaluateTorqueShapeAtRpm(rpm, spec);
    const torqueNm = Math.round(basePeakNm * shape);
    // Potencia métrica CV = (Par_Nm * RPM) / 7023.5
    const powerHp = Math.round((torqueNm * rpm) / 7023.5);
    if (torqueNm > peakNm) {
      peakNm = torqueNm;
      peakNmRpm = rpm;
    }
    if (powerHp > peakHp) {
      peakHp = powerHp;
      peakHpRpm = rpm;
    }
    points.push({ rpm, torqueNm, powerHp });
  }

  // Ensure exact redline endpoint is included
  if (points[points.length - 1]?.rpm !== endRpm) {
    const shape = evaluateTorqueShapeAtRpm(endRpm, spec);
    const torqueNm = Math.round(basePeakNm * shape);
    const powerHp = Math.round((torqueNm * endRpm) / 7023.5);
    if (powerHp > peakHp) {
      peakHp = powerHp;
      peakHpRpm = endRpm;
    }
    points.push({ rpm: endRpm, torqueNm, powerHp });
  }

  return {
    points,
    peakHp,
    peakHpRpm,
    peakNm,
    peakNmRpm,
  };
}

export function computeEffectiveCarSpec(carId, garageState, overridePreset = null) {
  const base = PROJECT_CARS.find((c) => c.id === carId) || PROJECT_CARS[0];
  const norm = normalizeGarageState(garageState);

  const upg = overridePreset?.upgrades || norm.upgrades?.[base.id] || {
    tires: 0,
    brakes: 0,
    suspension: 0,
    power: 0,
    drivetrain: 0,
  };
  const rawSetup = overridePreset?.setup || norm.setups?.[base.id] || {};
  const setup = {
    balance: rawSetup.balance || 'neutral',
    finalDrive: rawSetup.finalDrive || 'balanced',
    boostMapPct: rawSetup.boostMapPct ?? FINE_TUNE_DEFAULTS.boostMapPct,
    brakeBiasPct: rawSetup.brakeBiasPct ?? FINE_TUNE_DEFAULTS.brakeBiasPct,
    tirePsi: rawSetup.tirePsi ?? FINE_TUNE_DEFAULTS.tirePsi,
    suspStiffness: rawSetup.suspStiffness ?? FINE_TUNE_DEFAULTS.suspStiffness,
  };

  const engineCharacterId =
    overridePreset?.engineCharacterId || norm.engineCharacters?.[base.id] || 'balanced_oem';
  const charObj =
    ENGINE_CHARACTERS.find((c) => c.id === engineCharacterId) || ENGINE_CHARACTERS[0];

  const visualRaw = overridePreset?.visuals || norm.visuals?.[base.id] || DEFAULT_VISUAL_SPEC;
  const visuals = { ...DEFAULT_VISUAL_SPEC, ...visualRaw };

  const getTier = (catId, lvl) => {
    const cat = UPGRADE_CATEGORIES.find((c) => c.id === catId);
    if (!cat) return {};
    return cat.tiers[Math.max(0, Math.min(cat.tiers.length - 1, lvl || 0))] || cat.tiers[0];
  };

  const tTire = getTier('tires', upg.tires);
  const tBrake = getTier('brakes', upg.brakes);
  const tSusp = getTier('suspension', upg.suspension);
  const tPow = getTier('power', upg.power);
  const tDrv = getTier('drivetrain', upg.drivetrain);

  const balOpt = SETUP_PRESETS.balance.find((b) => b.id === setup.balance) || SETUP_PRESETS.balance[1];
  const fdOpt = SETUP_PRESETS.finalDrive.find((f) => f.id === setup.finalDrive) || SETUP_PRESETS.finalDrive[0];

  // Fine-tune PSI & Stiffness effects!
  const psiOffset = setup.tirePsi - 31; // +PSI = sharper response, slightly less wet/crest compliance
  const stiffOffset = setup.suspStiffness - 3; // -2 .. +2
  const aeroVisual = VISUAL_CATALOG.exhaustAero.find((e) => e.id === visuals.exhaustAeroId);
  const aeroDownforceMu = aeroVisual?.hasAero ? 0.02 : 0;

  const massKg = Math.max(820, base.baseMassKg - (tDrv.massCutKg || 0));
  const mu = Number((base.baseMu + (tTire.muAdd || 0) + aeroDownforceMu - Math.abs(psiOffset) * 0.0025).toFixed(3));
  const weightFactor = base.baseMassKg / massKg;

  // Brake bias away from ideal 60% slightly trims straight-line max stop if extreme, while rear bias (<58%) adds trail-brake rotation!
  const biasDiffFrom60 = setup.brakeBiasPct - 60;
  const biasStopFactor = 1 - Math.abs(biasDiffFrom60) * 0.004;
  const brakeDecel = Number(
    ((base.baseBrakeDecel + (tBrake.brakeAdd || 0)) * Math.sqrt(weightFactor) * biasStopFactor).toFixed(2),
  );
  // Aggressive ECU boost map (+15%) lowers thermal headroom slightly (trade-off!)
  const fadeTempC = Math.round(base.baseFadeTempC + (tBrake.fadeAddC || 0) - Math.max(0, setup.boostMapPct) * 1.2);
  const coolingMul = tBrake.coolMul || 1.0;

  const turnResponse = Number(
    (
      base.baseTurnResponse +
      (tSusp.turnAdd || 0) +
      balOpt.turnAdd +
      psiOffset * 0.14 +
      stiffOffset * 0.42
    ).toFixed(2),
  );
  const crestStability = Math.max(0, (tSusp.crestStab || 0) - stiffOffset * 0.06);
  const redlineRpm = Math.max(5400, base.baseRedlineRpm + (tPow.redlineAdd || 0) + charObj.redlineDelta);
  const lowTorqueBoost = tPow.lowTorqueBoost || 0;
  const lsdLevel = tDrv.lsdLevel || 0;
  const rawHpMul = tPow.hpMul || 1.0;

  // Rearward brake bias (<58%) helps rotate tail under trail-braking!
  const brakeRotationBoost = Math.max(-0.12, Math.min(0.22, (60 - setup.brakeBiasPct) * 0.024));
  const baseOversteer = base.drivetrain === 'rwd' ? 0.24 : -0.1;
  const oversteerBias =
    baseOversteer +
    balOpt.oversteerDelta +
    brakeRotationBoost +
    stiffOffset * 0.03 +
    (base.drivetrain === 'rwd' ? lsdLevel * 0.08 : 0);

  const prelimSpec = {
    ...base,
    massKg,
    mu,
    brakeDecel,
    fadeTempC,
    coolingMul,
    turnResponse,
    crestStability,
    redlineRpm,
    lowTorqueBoost,
    lsdLevel,
    rawHpMul,
    engineCharacterId: charObj.id,
    engineCharacter: charObj,
    turboLagSec: charObj.turboLagSec,
    hasTurboWhistle: charObj.hasTurboWhistle || base.id === 'volvo-245-turbo' && (upg.power || 0) >= 2,
    fineTune: setup,
    visuals,
  };

  // Compute exact Dyno Power & Torque peaks from the shared torque curve!
  const dyno = computeDynoCurve(prelimSpec);
  const powerHp = dyno.peakHp;
  const torqueNm = dyno.peakNm;

  // Scale top speed of gears proportionally to new redlineRpm vs baseRedlineRpm AND finalDrive ratio!
  const rpmRatio = redlineRpm / base.baseRedlineRpm;
  const gearMaxKmh = base.baseGearMaxKmh.map((v) => Math.round(v * fdOpt.ratioScale * rpmRatio));
  const powerToWeight = powerHp / (massKg / 1000);
  const peakAccelMs2 = Number(((2.65 + powerToWeight * 0.0255) * fdOpt.accelMul).toFixed(2));

  const ratings = {
    grip: Math.min(100, Math.max(15, Math.round(((mu - 0.82) / 0.35) * 100))),
    braking: Math.min(100, Math.max(15, Math.round(((brakeDecel - 7.5) / 4.3) * 55 + ((fadeTempC - 220) / 210) * 45))),
    agility: Math.min(100, Math.max(15, Math.round(((turnResponse - 5.6) / 7.2) * 100))),
    climb: Math.min(
      100,
      Math.max(15, Math.round(((powerToWeight - 78) / 130) * 84 + (fdOpt.id === 'short' ? 11 : 0) + lsdLevel * 8)),
    ),
  };

  const totalUpgradeLevels =
    (upg.tires || 0) + (upg.brakes || 0) + (upg.suspension || 0) + (upg.power || 0) + (upg.drivetrain || 0);

  return {
    ...prelimSpec,
    powerHp,
    torqueNm,
    peakHpRpm: dyno.peakHpRpm,
    peakNmRpm: dyno.peakNmRpm,
    dynoPoints: dyno.points,
    powerToWeight: Math.round(powerToWeight),
    gearMaxKmh,
    peakAccelMs2,
    oversteerBias,
    brakeRotationBoost,
    upgrades: upg,
    setup,
    totalUpgradeLevels,
    specClass:
      totalUpgradeLevels >= 7 || charObj.id !== 'balanced_oem'
        ? 'TOUGE SPEC'
        : totalUpgradeLevels >= 3
          ? 'CALLE PRO'
          : 'STOCK',
    ratings,
  };
}
