import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const GODOT_ROOT = path.resolve(__dirname, '..');
const SOURCE_ROOT = path.resolve(GODOT_ROOT, '../revista-par-motor');
const DATA_SRC = path.join(SOURCE_ROOT, 'src/data');
const PUBLIC_SRC = path.join(SOURCE_ROOT, 'public');
const DATA_OUT = path.join(GODOT_ROOT, 'data');
const ASSETS_OUT = path.join(GODOT_ROOT, 'assets');

if (typeof globalThis.window === 'undefined') {
  globalThis.window = { localStorage: { getItem: () => null, setItem: () => {} } };
}
if (typeof globalThis.localStorage === 'undefined') {
  globalThis.localStorage = globalThis.window.localStorage;
}

function toImportUrl(filePath) {
  return 'file:///' + filePath.replace(/\\/g, '/');
}

function normalizeAssetString(val) {
  if (typeof val !== 'string') return val;
  if (val.startsWith('/parts/')) return 'res://assets/parts/' + val.slice('/parts/'.length);
  if (val.startsWith('/anime/')) return 'res://assets/anime/' + val.slice('/anime/'.length);
  if (val.startsWith('/audio/')) return 'res://assets/audio/' + val.slice('/audio/'.length);
  if (val.startsWith('/media/')) return 'res://assets/media/' + val.slice('/media/'.length);
  return val;
}

function deepNormalize(value) {
  if (value === null || value === undefined) return value;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return 0;
    return value;
  }
  if (typeof value === 'string') return normalizeAssetString(value);
  if (Array.isArray(value)) return value.map(deepNormalize);
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === 'function' || v === undefined) continue;
      out[k] = deepNormalize(v);
    }
    return out;
  }
  return value;
}

function copyDirRecursive(src, dst) {
  if (!fs.existsSync(src)) {
    console.warn(`[WARN] Source dir missing: ${src}`);
    return 0;
  }
  fs.mkdirSync(dst, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      count += copyDirRecursive(s, d);
    } else if (entry.isFile()) {
      fs.copyFileSync(s, d);
      count++;
    }
  }
  return count;
}

function sampleTrajectory(traj, step = 4) {
  if (!traj || !Array.isArray(traj.frames) || traj.frames.length === 0) return [];
  const sampled = [];
  for (let i = 0; i < traj.frames.length; i += step) {
    const f = traj.frames[i];
    sampled.push({
      t: Number((f.t ?? 0).toFixed(3)),
      x: Number((f.x ?? f.rx ?? 0).toFixed(3)),
      y: Number((f.y ?? f.ry ?? 0).toFixed(3)),
      cx: Number((f.cx ?? f.x ?? 0).toFixed(3)),
      cy: Number((f.cy ?? f.y ?? 0).toFixed(3)),
      theta: Number((f.theta ?? 0).toFixed(4)),
      steerDeg: Number((f.steerDeg ?? 0).toFixed(2)),
      speed: Number((f.speed ?? 0).toFixed(2)),
      tag: f.tag || '',
      coachTip: f.coachTip || '',
    });
  }
  const last = traj.frames[traj.frames.length - 1];
  const lastSample = sampled[sampled.length - 1];
  if (!lastSample || Math.hypot((last.cx ?? last.x ?? 0) - lastSample.cx, (last.cy ?? last.y ?? 0) - lastSample.cy) > 0.01) {
    sampled.push({
      t: Number((last.t ?? 0).toFixed(3)),
      x: Number((last.x ?? last.rx ?? 0).toFixed(3)),
      y: Number((last.y ?? last.ry ?? 0).toFixed(3)),
      cx: Number((last.cx ?? last.x ?? 0).toFixed(3)),
      cy: Number((last.cy ?? last.y ?? 0).toFixed(3)),
      theta: Number((last.theta ?? 0).toFixed(4)),
      steerDeg: Number((last.steerDeg ?? 0).toFixed(2)),
      speed: Number((last.speed ?? 0).toFixed(2)),
      tag: last.tag || '',
      coachTip: last.coachTip || '',
    });
  }
  return sampled;
}

const EXTRA_DEALERSHIP_CARS = [
  {
    id: 'corolla-gt-daily',
    spriteKey: 'corsa_hb',
    name: 'Swift Sport M16A Cup 1.6 16V',
    shortName: 'Swift Sport 1.6',
    tagline: 'Pluma FWD de 1.040 kg · Chasis Escuela Touge',
    origin: 'Hamamatsu, Japón',
    drivetrain: 'fwd',
    drivetrainLabel: 'FWD · 6MT Relación Cerrada',
    unlockPrice: 340,
    starter: false,
    bayKey: 'compact',
    bodyStyle: 'hatchback',
    length: 3.89,
    width: 1.695,
    mirrorWidth: 1.91,
    wheelbase: 2.43,
    frontOverhang: 0.76,
    rearOverhang: 0.70,
    track: 1.47,
    maxSteerDeg: 36.5,
    steerRatio: 13.2,
    bodyColor: '#3B78B8',
    basePaintHue: 210,
    paintMode: 'hue_shift',
    accentBadge: 'ZC32',
    hasPopups: false,
    hasPandaHood: false,
    baseMassKg: 1045,
    basePowerHp: 136,
    baseTorqueNm: 160,
    baseMu: 0.95,
    baseBrakeDecel: 9.0,
    baseFadeTempC: 260,
    baseTurnResponse: 8.6,
    gears: ['1', '2', '3', '4', '5', '6'],
    baseGearMaxKmh: [45, 76, 108, 138, 168, 195],
    idleRpm: 800,
    torquePeakLow: 3800,
    torquePeakHigh: 6400,
    baseRedlineRpm: 7200,
    engineBrakeFactor: 0.92,
    gvcEnabled: false,
    kenjiNote: '“Pesa apenas una tonelada: frena 15 metros después que los autos pesados y entra tirando la cola con solo levantar el pie en apoyo.”',
  },
  {
    id: 'golf-gti-mk7',
    spriteKey: 'golf_gti',
    name: 'Golf GTI 2.0 TSI Performance Pack',
    shortName: 'Golf GTI 2.0T',
    tagline: 'Rey de Subidas · Autoblocante Electrónico VAQ & Par Turbo Plano',
    origin: 'Wolfsburgo, Alemania',
    drivetrain: 'fwd',
    drivetrainLabel: 'FWD · 6MT + Autoblocante VAQ',
    unlockPrice: 1120,
    starter: false,
    bayKey: 'turbo',
    bodyStyle: 'hatchback',
    length: 4.26,
    width: 1.79,
    mirrorWidth: 2.02,
    wheelbase: 2.63,
    frontOverhang: 0.86,
    rearOverhang: 0.77,
    track: 1.54,
    maxSteerDeg: 35.5,
    steerRatio: 13.6,
    bodyColor: '#F3F5F8',
    basePaintHue: 215,
    paintMode: 'hue_shift',
    accentBadge: 'GTI',
    hasPopups: false,
    hasPandaHood: false,
    baseMassKg: 1370,
    basePowerHp: 220,
    baseTorqueNm: 350,
    baseMu: 0.97,
    baseBrakeDecel: 9.2,
    baseFadeTempC: 275,
    baseTurnResponse: 8.1,
    gears: ['1', '2', '3', '4', '5', '6'],
    baseGearMaxKmh: [50, 86, 124, 160, 196, 232],
    idleRpm: 780,
    torquePeakLow: 1800,
    torquePeakHigh: 5200,
    baseRedlineRpm: 6700,
    engineBrakeFactor: 0.86,
    gvcEnabled: true,
    kenjiNote: '“Sus 350 Nm desde abajo devoran cuestas del +11%. Dosifica el acelerador saliendo de horquillas para no cocinar las gomas delanteras.”',
  },
  {
    id: 'subaru-wrx-sti',
    spriteKey: 'subaru_wrx',
    name: 'Impreza WRX 2.5 Boxer Turbo Symmetrical AWD',
    shortName: 'Impreza WRX AWD',
    tagline: 'Arma de Montaña · Tracción Integral 50:50 & Rugido Boxer',
    origin: 'Gunma, Japón',
    drivetrain: 'awd',
    drivetrainLabel: 'AWD Simétrico · 6MT DCCD',
    unlockPrice: 1380,
    starter: false,
    bayKey: 'turbo',
    bodyStyle: 'sedan',
    length: 4.46,
    width: 1.74,
    mirrorWidth: 1.97,
    wheelbase: 2.54,
    frontOverhang: 0.94,
    rearOverhang: 0.98,
    track: 1.49,
    maxSteerDeg: 35.5,
    steerRatio: 13.0,
    bodyColor: '#1E56B8',
    basePaintHue: 220,
    paintMode: 'hue_shift',
    accentBadge: 'WRX',
    hasPopups: false,
    hasPandaHood: false,
    baseMassKg: 1420,
    basePowerHp: 265,
    baseTorqueNm: 365,
    baseMu: 1.01,
    baseBrakeDecel: 9.5,
    baseFadeTempC: 290,
    baseTurnResponse: 8.3,
    gears: ['1', '2', '3', '4', '5', '6'],
    baseGearMaxKmh: [48, 82, 118, 154, 192, 236],
    idleRpm: 820,
    torquePeakLow: 2900,
    torquePeakHigh: 5800,
    baseRedlineRpm: 7000,
    engineBrakeFactor: 0.95,
    gvcEnabled: false,
    kenjiNote: '“En asfalto húmedo o nocturno sale disparado como un misil con las 4 ruedas traccionando. Usa trail-braking en la entrada para vencer su subviraje natural.”',
  },
  {
    id: 'porsche-944-turbo',
    spriteKey: 'porsche_944',
    name: 'Porsche 944 Turbo Cup (951 Transaxle)',
    shortName: '944 Turbo 951',
    tagline: 'Leyenda Transaxle · Motor Adelante, Caja Atrás (Reparto 50:50 Exacto)',
    origin: 'Stuttgart, Alemania',
    drivetrain: 'rwd',
    drivetrainLabel: 'RWD Transaxle · 5MT Autoblocante',
    unlockPrice: 1650,
    starter: false,
    bayKey: 'turbo',
    bodyStyle: 'coupe',
    length: 4.23,
    width: 1.735,
    mirrorWidth: 1.93,
    wheelbase: 2.40,
    frontOverhang: 0.89,
    rearOverhang: 0.94,
    track: 1.475,
    maxSteerDeg: 35.0,
    steerRatio: 14.0,
    bodyColor: '#D6241E',
    basePaintHue: 3,
    paintMode: 'hue_shift',
    accentBadge: '951',
    hasPopups: true,
    hasPandaHood: false,
    baseMassKg: 1280,
    basePowerHp: 250,
    baseTorqueNm: 350,
    baseMu: 1.00,
    baseBrakeDecel: 9.8,
    baseFadeTempC: 315,
    baseTurnResponse: 9.1,
    gears: ['1', '2', '3', '4', '5'],
    baseGearMaxKmh: [56, 94, 136, 182, 245],
    idleRpm: 840,
    torquePeakLow: 3200,
    torquePeakHigh: 5800,
    baseRedlineRpm: 6600,
    engineBrakeFactor: 0.96,
    gvcEnabled: false,
    kenjiNote: '“Al llevar la caja de cambios sobre el eje trasero logra 50:50 perfecto y frenos Brembo de fábrica. Cuando entra el KKK Turbo a 3.500 RPM exige manos de cirujano.”',
  },
];

async function main() {
  fs.mkdirSync(DATA_OUT, { recursive: true });
  fs.mkdirSync(ASSETS_OUT, { recursive: true });

  const gameCampaign = await import(toImportUrl(path.join(DATA_SRC, 'gameCampaignData.js')));
  const extraCases = await import(toImportUrl(path.join(DATA_SRC, 'extraVehicleCases.js')));
  const parking = await import(toImportUrl(path.join(DATA_SRC, 'parkingChallenges.js')));
  const tougeTracks = await import(toImportUrl(path.join(DATA_SRC, 'tougeTracksData.js')));
  const tougeRivals = await import(toImportUrl(path.join(DATA_SRC, 'tougeRivalsData.js')));
  const garage = await import(toImportUrl(path.join(DATA_SRC, 'projectGarageData.js')));
  const mentorClasses = await import(toImportUrl(path.join(DATA_SRC, 'mentorClassesData.js')));
  const partsAtlas = await import(toImportUrl(path.join(DATA_SRC, 'partsAtlas.js')));
  const glossary = await import(toImportUrl(path.join(DATA_SRC, 'glossaryAndSafety.js')));

  const tierOrder = {
    tier1: [
      'case-01-condensacion-volvo',
      'case-23-homocinetica-swift',
      'case-18-rele-bomba-v16',
      'case-27-tensor-correa-clio',
      'case-02-masa-arranque-volvo',
      'case-04-rodamiento-curva-mazda',
      'case-30-bujia-cable-ignicion-gol',
      'case-33-collarin-embrague-accent',
    ],
    tier2: [
      'case-11-iac-map-corsa',
      'case-19-electroventilador-accent',
      'case-03-vacio-p0171-mazda',
      'case-12-ckp-caliente-corolla',
      'case-13-diverter-boost-gti',
      'case-14-intercooler-diesel-hilux',
      'case-16-vtec-aceite-civic',
      'case-21-death-wobble-ranger',
      'case-20-correa-humeda-peugeot208',
      'case-06-consumo-parasitario-mazda',
      'case-08-misfire-cop-subida-mazda',
      'case-24-egr-hollin-l200',
      'case-29-alternador-diodo-yaris',
      'case-31-bomba-agua-sello-mazda',
    ],
    tier3: [
      'case-15-prius-auxiliar-12v',
      'case-25-admision-ccv-bmwe36',
      'case-05-stromberg-pcv-m46-volvo',
      'case-17-culata-real-wrx',
      'case-07-precompra-antifraude-mazda',
      'case-22-esclavo-embrague-ae86',
      'case-09-falso-abs-viruta-mazda',
      'case-26-convergencia-miata',
      'case-28-rele-dme-porsche944',
      'case-32-disco-alabeado-vibracion-civic',
      'case-10-touge-nocturno-termostato-dot4',
    ],
  };

  const allCases = [...gameCampaign.CAMPAIGN_CASES, ...extraCases.EXTRA_VEHICLE_CASES];
  const campaignPayload = deepNormalize({
    config: gameCampaign.CAMPAIGN_CONFIG,
    days: gameCampaign.CAMPAIGN_DAYS,
    tierOrder,
    cases: allCases,
    tools: gameCampaign.TOOLS_CATALOG,
    upgrades: gameCampaign.WORKSHOP_UPGRADES_CATALOG,
    parkingSlots: gameCampaign.WORKSHOP_PARKING_SLOTS,
    studyModules: gameCampaign.STUDY_MODULES,
  });

  const baseVehicle = parking.PARKING_VEHICLES[0];
  const enrichedChallenges = parking.PARKING_CHALLENGES.map((ch) => {
    let idealPath = [];
    let easyPath = [];
    try {
      const ideal = parking.computeIdealTrajectory(ch, baseVehicle, 'perfect');
      idealPath = sampleTrajectory(ideal, 4);
    } catch (e) {
      console.warn(`[WARN] ideal path failed for ${ch.id}:`, e.message);
    }
    try {
      const easy = parking.computeIdealTrajectory(ch, baseVehicle, 'easy');
      easyPath = sampleTrajectory(easy, 4);
    } catch (e) {
      console.warn(`[WARN] easy path failed for ${ch.id}:`, e.message);
    }
    return {
      ...ch,
      idealPath,
      easyPath,
    };
  });

  const parkingPayload = deepNormalize({
    vehicles: parking.PARKING_VEHICLES,
    challenges: enrichedChallenges,
  });

  // Enrich rivals with NFS Most Wanted Blacklist rank (#5 down to #1)
  const totalRivals = tougeRivals.TOUGE_RIVALS.length;
  const blacklistRivals = tougeRivals.TOUGE_RIVALS.map((rv, idx) => ({
    ...rv,
    blacklistRank: totalRivals - idx,
    reqPP: 380 + idx * 38,
    reqRep: 60 + idx * 7,
  }));

  const tougePayload = deepNormalize({
    licenseTiers: tougeTracks.LICENSE_TIERS,
    tougeTracks: tougeTracks.TOUGE_TRACKS,
    driftTracks: tougeTracks.DRIFT_TRACKS,
    rivals: blacklistRivals,
  });

  const existingIds = new Set(garage.PROJECT_CARS.map((c) => c.id));
  const combinedProjectCars = [
    ...garage.PROJECT_CARS,
    ...EXTRA_DEALERSHIP_CARS.filter((c) => !existingIds.has(c.id)),
  ];

  const garagePayload = deepNormalize({
    projectCars: combinedProjectCars,
    upgradeCategories: garage.UPGRADE_CATEGORIES,
    engineCharacters: garage.ENGINE_CHARACTERS,
    setupPresets: garage.SETUP_PRESETS,
    fineTuneDefaults: garage.FINE_TUNE_DEFAULTS,
    visualCatalog: garage.VISUAL_CATALOG,
    defaultVisualSpec: garage.DEFAULT_VISUAL_SPEC,
  });

  const academyPayload = deepNormalize({
    mentorClasses: mentorClasses.MENTOR_CLASSES,
    atlasCategories: partsAtlas.ATLAS_CATEGORIES,
    partsAtlas: partsAtlas.PARTS_ATLAS,
    safetyRules: glossary.SAFETY_RULES,
    incompatibleFluids: glossary.INCOMPATIBLE_FLUIDS,
  });

  fs.writeFileSync(path.join(DATA_OUT, 'campaign.json'), JSON.stringify(campaignPayload, null, 2));
  fs.writeFileSync(path.join(DATA_OUT, 'parking.json'), JSON.stringify(parkingPayload, null, 2));
  fs.writeFileSync(path.join(DATA_OUT, 'touge.json'), JSON.stringify(tougePayload, null, 2));
  fs.writeFileSync(path.join(DATA_OUT, 'garage.json'), JSON.stringify(garagePayload, null, 2));
  fs.writeFileSync(path.join(DATA_OUT, 'academy.json'), JSON.stringify(academyPayload, null, 2));

  const animeCount = copyDirRecursive(path.join(PUBLIC_SRC, 'anime'), path.join(ASSETS_OUT, 'anime'));
  const partsCount = copyDirRecursive(path.join(PUBLIC_SRC, 'parts'), path.join(ASSETS_OUT, 'parts'));
  const audioCount = copyDirRecursive(path.join(PUBLIC_SRC, 'audio'), path.join(ASSETS_OUT, 'audio'));

  console.log('Export v2 complete!');
  console.log(`  Cases: ${allCases.length} | Tools: ${gameCampaign.TOOLS_CATALOG.length} | Upgrades: ${gameCampaign.WORKSHOP_UPGRADES_CATALOG.length}`);
  console.log(`  Parking challenges: ${enrichedChallenges.length} | Vehicles: ${parking.PARKING_VEHICLES.length}`);
  console.log(`  Touge tracks: ${tougeTracks.TOUGE_TRACKS.length} | Drift tracks: ${tougeTracks.DRIFT_TRACKS.length} | Blacklist Rivals: ${blacklistRivals.length}`);
  console.log(`  Project cars: ${combinedProjectCars.length}`);
  console.log(`  Academy classes: ${mentorClasses.MENTOR_CLASSES.length} | Parts Atlas: ${partsAtlas.PARTS_ATLAS.length}`);
  console.log(`  Copied assets -> anime: ${animeCount}, parts: ${partsCount}, audio: ${audioCount}`);
}

main().catch((err) => {
  console.error('Export failed:', err);
  process.exit(1);
});
