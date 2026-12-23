/**
 * PAR MOTOR — GARAJE DE AUTOS PROYECTO & PREPARACIÓN TOUGE (#8)
 *
 * 4 vehículos coleccionables con geometría real 1:1 (metros), tracción diferenciada
 * (FWD vs. RWD), relaciones de caja reales (6MT, M46 4V+Overdrive, 5MT corta),
 * 5 árboles de mejoras mecánicas con explicación física real y setup de chasis.
 */

export const PROJECT_CARS = [
  {
    id: 'mazda3-bp',
    name: 'Mazda 3 Sedán BP 2.0 Skyactiv-G',
    shortName: 'Mazda 3 BP',
    tagline: 'Tu Auto Base · FWD Equilibrado con G-Vectoring',
    origin: 'Hiroshima, Japón',
    drivetrain: 'fwd',
    drivetrainLabel: 'FWD · 6MT Skyactiv',
    unlockPrice: 0,
    starter: true,
    bayKey: 'mazda',
    spriteKey: 'mazda3_sedan',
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
    accentBadge: 'M3',
    hasPopups: false,
    hasPandaHood: false,
    // Stock mechanical baseline
    baseMassKg: 1350,
    basePowerHp: 155,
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
      '“Noble, predecible y con alta compresión atmosférica. En subida fuerte si aceleras a fondo doblando saturarás el tren delantero: dosifica gas y aprovecha su chasis rígido.”',
  },
  {
    id: 'volvo-245-turbo',
    name: 'Volvo 245 "Ladrillo Sueco" Redblock',
    shortName: 'Volvo 245 RWD',
    tagline: 'Casco Clásico · Tracción Trasera + Caja M46 con Overdrive',
    origin: 'Gotemburgo, Suecia',
    drivetrain: 'rwd',
    drivetrainLabel: 'RWD · M46 (4V + OD)',
    unlockPrice: 420,
    starter: false,
    bayKey: 'volvo',
    spriteKey: 'volvo_245',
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
    accentBadge: '245',
    hasPopups: false,
    hasPandaHood: false,
    baseMassKg: 1330,
    basePowerHp: 118,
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
      '“Empieza como un tanque familiar pesado, pero su bloque B21 de hierro fundido aguanta turbo Grupo A y su batalla larga hace que los derrapes RWD sean súper fáciles de controlar con contravolante.”',
  },
  {
    id: 'miata-na',
    name: 'Roadster NA 1.8 Lightweight (Miata)',
    shortName: 'Roadster NA',
    tagline: 'Pluma 50:50 · Doble Horquilla en las 4 Ruedas & Faros Pop-Up',
    origin: 'Hiroshima, Japón',
    drivetrain: 'rwd',
    drivetrainLabel: 'RWD · 5MT Relación Corta',
    unlockPrice: 680,
    starter: false,
    bayKey: 'chassis',
    spriteKey: 'miata_na',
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
    accentBadge: 'NA',
    hasPopups: true,
    hasPandaHood: false,
    baseMassKg: 990,
    basePowerHp: 131,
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
      '“Con menos de una tonelada no castiga los frenos en bajada y cambia de dirección en chicanas como un kart. En subida no desperdicies inercia: mantén las agujas arriba de 4.000 RPM.”',
  },
  {
    id: 'ae86-trueno',
    name: 'Hachi-Roku AE86 GT-Apex 4A-GE',
    shortName: 'AE86 Trueno',
    tagline: 'Leyenda del Touge · 940 kg, Twin-Cam 7.600 RPM & Pintura Panda',
    origin: 'Tahara, Japón',
    drivetrain: 'rwd',
    drivetrainLabel: 'RWD · 5MT T50 Touge',
    unlockPrice: 950,
    starter: false,
    bayKey: 'turbo',
    spriteKey: 'ae86_trueno',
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
    accentBadge: '86',
    hasPopups: true,
    hasPandaHood: true,
    baseMassKg: 940,
    basePowerHp: 130,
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
      '“El rey indiscutido del descenso nocturno. Abajo de 4.200 RPM parece dormido, pero si lo llevas aullando entre 4.500 y 7.500 RPM con freno motor y rotación trasera, ningún auto pesado puede seguirle el ritmo en horquillas.”',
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
    name: 'Motor, Admisión & Inducción',
    icon: '⚡',
    physicsTarget: 'Par en Subida y Rango RPM',
    tiers: [
      {
        level: 0,
        name: 'Motor Original de Fábrica',
        price: 0,
        badge: 'STOCK',
        hpMul: 1.0,
        redlineAdd: 0,
        lowTorqueBoost: 0,
        desc: 'Configuración original confiable; exige elegir muy bien la marcha para no caer de vueltas en subidas del +10%.',
      },
      {
        level: 1,
        name: 'Admisión Fría + Escape Inox + Puesta a Punto',
        price: 240,
        badge: '+15% PAR & RESPUESTA',
        hpMul: 1.15,
        redlineAdd: 250,
        lowTorqueBoost: 0.12,
        desc: 'Mejora el llenado volumétrico (VE) a medio y alto régimen para trepar cuestas sin ahogarse.',
      },
      {
        level: 2,
        name: 'Preparación Etapa 2 (Turbo Grupo A / Levas / ITBs)',
        price: 490,
        badge: '+32% POTENCIA +500 RPM',
        hpMul: 1.32,
        redlineAdd: 500,
        lowTorqueBoost: 0.24,
        desc: 'Kit Turbo Intercooler B21ET en el Volvo, cuerpos independientes 20V en el AE86 o levas Skyactiv Sport.',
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

export const DEFAULT_GARAGE_STATE = {
  ownedCars: ['mazda3-bp'],
  activeCarId: 'mazda3-bp',
  upgrades: {
    'mazda3-bp': { tires: 0, brakes: 0, suspension: 0, power: 0, drivetrain: 0 },
  },
  setups: {
    'mazda3-bp': { balance: 'neutral', finalDrive: 'balanced' },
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
    setups: typeof raw.setups === 'object' && raw.setups ? raw.setups : DEFAULT_GARAGE_STATE.setups,
  };
}

/**
 * Calcula las especificaciones físicas exactas de un vehículo combinando su base,
 * sus mejoras compradas en el garaje (o un override fijo para el Reto Diario en igualdad).
 */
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
  const setup = overridePreset?.setup || norm.setups?.[base.id] || {
    balance: 'neutral',
    finalDrive: 'balanced',
  };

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

  const massKg = Math.max(820, base.baseMassKg - (tDrv.massCutKg || 0));
  const powerHp = Math.round(base.basePowerHp * (tPow.hpMul || 1));
  const mu = Number((base.baseMu + (tTire.muAdd || 0)).toFixed(3));
  const weightFactor = base.baseMassKg / massKg;
  const brakeDecel = Number(((base.baseBrakeDecel + (tBrake.brakeAdd || 0)) * Math.sqrt(weightFactor)).toFixed(2));
  const fadeTempC = base.baseFadeTempC + (tBrake.fadeAddC || 0);
  const coolingMul = tBrake.coolMul || 1.0;
  const turnResponse = Number((base.baseTurnResponse + (tSusp.turnAdd || 0) + balOpt.turnAdd).toFixed(2));
  const crestStability = tSusp.crestStab || 0;
  const redlineRpm = base.baseRedlineRpm + (tPow.redlineAdd || 0);
  const lowTorqueBoost = tPow.lowTorqueBoost || 0;
  const lsdLevel = tDrv.lsdLevel || 0;

  const gearMaxKmh = base.baseGearMaxKmh.map((v) => Math.round(v * fdOpt.ratioScale));
  const powerToWeight = powerHp / (massKg / 1000); // HP per ton
  // Base forward acceleration (m/s^2) scaled by power-to-weight and final drive
  const peakAccelMs2 = Number(((2.7 + powerToWeight * 0.025) * fdOpt.accelMul).toFixed(2));

  const baseOversteer = base.drivetrain === 'rwd' ? 0.24 : -0.1;
  const oversteerBias = baseOversteer + balOpt.oversteerDelta + (base.drivetrain === 'rwd' ? lsdLevel * 0.08 : 0);

  // Normalized 0..100 UI spec bars
  const ratings = {
    grip: Math.min(100, Math.round(((mu - 0.82) / 0.34) * 100)),
    braking: Math.min(100, Math.round(((brakeDecel - 7.5) / 4.2) * 55 + ((fadeTempC - 220) / 210) * 45)),
    agility: Math.min(100, Math.round(((turnResponse - 5.8) / 6.8) * 100)),
    climb: Math.min(100, Math.round(((powerToWeight - 80) / 115) * 85 + (fdOpt.id === 'short' ? 12 : 0) + lsdLevel * 8)),
  };

  const totalUpgradeLevels =
    (upg.tires || 0) + (upg.brakes || 0) + (upg.suspension || 0) + (upg.power || 0) + (upg.drivetrain || 0);

  return {
    ...base,
    massKg,
    powerHp,
    powerToWeight: Math.round(powerToWeight),
    mu,
    brakeDecel,
    fadeTempC,
    coolingMul,
    turnResponse,
    crestStability,
    redlineRpm,
    lowTorqueBoost,
    lsdLevel,
    gearMaxKmh,
    peakAccelMs2,
    oversteerBias,
    upgrades: upg,
    setup,
    totalUpgradeLevels,
    specClass: totalUpgradeLevels >= 7 ? 'TOUGE SPEC' : totalUpgradeLevels >= 3 ? 'CALLE PRO' : 'STOCK',
    ratings,
  };
}
