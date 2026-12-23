/**
 * PAR MOTOR — RETO TOUGE DIARIO (SEEDED RUN) & CÓDEC DE FANTASMAS COMPARTIBLES (#12)
 *
 * 1. Genera un Desafío Diario determinístico a partir de la fecha local (YYYY-MM-DD):
 *    misma pista, auto prestado en igualdad de condiciones (Spec Build), clima y metas para todos.
 * 2. Codifica/decodifica cualquier vuelta Fantasma en un código compacto Base64URL (`PM1-...`)
 *    sin servidor ni cuentas para retar amigos por WhatsApp, Discord o redes.
 */

import { computeEffectiveCarSpec } from '../data/projectGarageData.js';
import { buildKenjiGhostForTrack } from '../data/tougeTracksData.js';

export function getTodayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeSeededRng(seedStr) {
  let state = hashSeed(seedStr) || 123456789;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

const DAILY_CONDITIONS = [
  {
    id: 'dry_grip',
    label: 'Asfalto Seco Engomado',
    badge: '☀️ GRIP ÓPTIMO (μ×1.03)',
    muMul: 1.03,
    prizeBonus: 0,
    desc: 'Temperatura ideal de pista: ataca los ápices al límite y busca el récord puro.',
  },
  {
    id: 'cold_dew',
    label: 'Rocío Frío de Madrugada',
    badge: '🌫️ ROCÍO FRÍO (μ×0.91)',
    muMul: 0.91,
    prizeBonus: 30,
    desc: 'Asfalto frío a 6 °C: anticipa 8 metros cada frenada y abre el acelerador con guante de seda.',
  },
  {
    id: 'damp_touge',
    label: 'Llovizna de Montaña',
    badge: '🌧️ PISO HÚMEDO (μ×0.84)',
    muMul: 0.84,
    prizeBonus: 55,
    desc: 'Adherencia reducida: prohibido frenar y doblar brusco al mismo tiempo. El freno motor vale oro.',
  },
  {
    id: 'sunset_attack',
    label: 'Time Attack del Atardecer',
    badge: '🔥 TIME ATTACK (μ×1.00)',
    muMul: 1.0,
    prizeBonus: 20,
    desc: 'Condiciones estándar FIA/Touge: pura técnica de trazada y tracción a la salida.',
  },
];

const DAILY_SPEC_BUILDS = [
  {
    label: 'Clubsport Calle Pro',
    upgrades: { tires: 1, brakes: 1, suspension: 1, power: 1, drivetrain: 1 },
    setup: { balance: 'neutral', finalDrive: 'short' },
  },
  {
    label: 'Touge Spec Máximo',
    upgrades: { tires: 2, brakes: 2, suspension: 2, power: 2, drivetrain: 2 },
    setup: { balance: 'rotate', finalDrive: 'short' },
  },
  {
    label: 'Copa Stock Purista',
    upgrades: { tires: 0, brakes: 1, suspension: 0, power: 0, drivetrain: 0 },
    setup: { balance: 'neutral', finalDrive: 'balanced' },
  },
];

export function getDailyTougeChallenge(dateKey, tracks, cars) {
  const rng = makeSeededRng(`PAR_MOTOR_DAILY_${dateKey}`);
  // Prioritize interesting A & S tracks plus B2/B3 for variety
  const pool = tracks.filter((t) => t.id !== 'b1-curva-escuela');
  const chosenPool = pool.length > 0 ? pool : tracks;
  const track = chosenPool[Math.floor(rng() * chosenPool.length)];
  const baseCar = cars[Math.floor(rng() * cars.length)];
  const condition = DAILY_CONDITIONS[Math.floor(rng() * DAILY_CONDITIONS.length)];
  const build = DAILY_SPEC_BUILDS[Math.floor(rng() * DAILY_SPEC_BUILDS.length)];

  const specCar = computeEffectiveCarSpec(baseCar.id, null, {
    upgrades: build.upgrades,
    setup: build.setup,
  });

  // Compute physically accurate target times from Kenji's physics simulation for THIS exact car + condition!
  const kenjiPro = buildKenjiGhostForTrack(track, specCar, condition.muMul, 0.955);
  const goldSec = Number((kenjiPro.totalDuration * 1.03).toFixed(2));
  const silverSec = Number((kenjiPro.totalDuration * 1.13).toFixed(2));
  const bronzeSec = Number((kenjiPro.totalDuration * 1.26).toFixed(2));

  return {
    dateKey,
    seedCode: `TOUGE-${dateKey.replace(/-/g, '')}`,
    track,
    specCar,
    buildLabel: build.label,
    condition,
    kenjiGhost: kenjiPro,
    targets: {
      gold: goldSec,
      silver: silverSec,
      bronze: bronzeSec,
    },
    cashPrize: 180 + condition.prizeBonus,
  };
}

/* ==================== COMPACT BASE64URL GHOST SHARE CODEC ==================== */

const GEAR_TO_IDX = { R: 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, OD: 7 };
const IDX_TO_GEAR = ['R', '1', '2', '3', '4', '5', '6', 'OD'];

function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64u) {
  let b64 = b64u.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function shortChecksum(str) {
  const h = hashSeed(str);
  return (h % 1679616).toString(36).toUpperCase().padStart(4, '0');
}

/**
 * Empaqueta en binario hasta 34 nodos clave (8 bytes por nodo) + cabecera compacta
 * generando un código `PM1-<CHK>-<BASE64URL>` de ~400 caracteres listo para WhatsApp/Discord.
 */
export function encodeGhostShareCode({ trackId, carId, elapsed, driverName = 'PILOTO', isManual = true, frames = [] }) {
  if (!frames || frames.length < 3) return '';
  const cleanName = String(driverName || 'PILOTO')
    .trim()
    .slice(0, 12)
    .toUpperCase();

  const maxPts = 34;
  const sampled = [];
  if (frames.length <= maxPts) {
    for (let i = 0; i < frames.length; i++) sampled.push(frames[i]);
  } else {
    for (let k = 0; k < maxPts; k++) {
      const idx = Math.min(frames.length - 1, Math.round((k / (maxPts - 1)) * (frames.length - 1)));
      sampled.push(frames[idx]);
    }
  }

  const headerJson = JSON.stringify([trackId, carId, Math.round((elapsed || 0) * 100), cleanName, isManual ? 1 : 0]);
  const headerBytes = new TextEncoder().encode(headerJson);
  const totalLen = 2 + headerBytes.length + sampled.length * 8;
  const buf = new ArrayBuffer(totalLen);
  const view = new DataView(buf);
  const out = new Uint8Array(buf);

  view.setUint8(0, 2); // binary format v2
  view.setUint8(1, headerBytes.length);
  out.set(headerBytes, 2);

  let off = 2 + headerBytes.length;
  for (let i = 0; i < sampled.length; i++) {
    const f = sampled[i];
    const tCs = Math.max(0, Math.min(65535, Math.round((f.t || 0) * 100)));
    const rxDm = Math.max(0, Math.min(65535, Math.round((f.rx || 0) * 10)));
    const ryDm = Math.max(0, Math.min(65535, Math.round((f.ry || 0) * 10)));
    let th = f.theta || 0;
    while (th > Math.PI) th -= Math.PI * 2;
    while (th < -Math.PI) th += Math.PI * 2;
    const thInt = Math.max(-127, Math.min(127, Math.round((th / Math.PI) * 127)));
    const steerQ = Math.max(-15, Math.min(15, Math.round((f.steerDeg || 0) / 2.5)));
    const gearIdx = GEAR_TO_IDX[f.gear] ?? 1;
    const packedByte = ((steerQ + 15) << 3) | (gearIdx & 0x07);

    view.setUint16(off, tCs, true);
    view.setUint16(off + 2, rxDm, true);
    view.setUint16(off + 4, ryDm, true);
    view.setInt8(off + 6, thInt);
    view.setUint8(off + 7, packedByte);
    off += 8;
  }

  const payload = bytesToBase64Url(out);
  const chk = shortChecksum(payload);
  return `PM1-${chk}-${payload}`;
}

export function decodeGhostShareCode(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') {
    return { ok: false, error: 'Pega un código Fantasma que empiece por PM1-.' };
  }
  const match = rawInput.match(/PM1-([A-Z0-9]{4})-([A-Za-z0-9_-]+)/);
  if (!match) {
    return { ok: false, error: 'No se encontró un código válido con formato PM1-XXXX-...' };
  }
  const [, chk, payload] = match;
  if (shortChecksum(payload) !== chk) {
    return { ok: false, error: 'El código Fantasma parece estar cortado o modificado (checksum inválido).' };
  }

  try {
    const bytes = base64UrlToBytes(payload);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bytes.length < 20 || view.getUint8(0) !== 2) {
      return { ok: false, error: 'Versión de código Fantasma no compatible.' };
    }
    const headerLen = view.getUint8(1);
    if (2 + headerLen >= bytes.length) {
      return { ok: false, error: 'Cabecera de código Fantasma inválida.' };
    }
    const headerStr = new TextDecoder().decode(bytes.subarray(2, 2 + headerLen));
    const [trackId, carId, elapsedCs, driverName, manualFlag] = JSON.parse(headerStr);
    const frameBytes = bytes.length - (2 + headerLen);
    if (!trackId || frameBytes < 24 || frameBytes % 8 !== 0) {
      return { ok: false, error: 'Datos de trayectoria incompletos en el código.' };
    }

    const frames = [];
    for (let off = 2 + headerLen; off < bytes.length; off += 8) {
      const t = view.getUint16(off, true) / 100;
      const rx = view.getUint16(off + 2, true) / 10;
      const ry = view.getUint16(off + 4, true) / 10;
      const theta = (view.getInt8(off + 6) / 127) * Math.PI;
      const packed = view.getUint8(off + 7);
      const steerDeg = ((packed >> 3) - 15) * 2.5;
      const gear = IDX_TO_GEAR[packed & 0x07] || '2';
      let speed = 8;
      if (frames.length > 0) {
        const prev = frames[frames.length - 1];
        const dt = Math.max(0.02, t - prev.t);
        speed = Math.hypot(rx - prev.rx, ry - prev.ry) / dt;
      }
      frames.push({ t, rx, ry, theta, steerDeg, gear, speed });
    }

    const totalDuration = Number((elapsedCs / 100).toFixed(2));
    return {
      ok: true,
      data: {
        trackId,
        carId: carId || 'mazda3-bp',
        elapsed: totalDuration,
        totalDuration,
        driverName: String(driverName || 'RIVAL').slice(0, 12),
        isManual: Boolean(manualFlag),
        frames,
      },
    };
  } catch {
    return { ok: false, error: 'No se pudo leer el código Fantasma. Verifica que esté copiado completo.' };
  }
}
