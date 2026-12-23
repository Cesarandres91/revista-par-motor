/**
 * PAR MOTOR — RENDERIZADOR CENITAL 1:1 DE CARROCERÍAS REALES Y TUNING VISUAL (#6)
 *
 * Monta los 12 sprites cenitales calibrados (.webp RGBA sin sombras, recortados al milímetro
 * de parachoques a parachoques) sobre la física real del vehículo:
 * - Ruedas delanteras girando con ángulos Ackermann exactos + llantas custom y cálipers pintados
 * - Recoloración selectiva de carrocería en tiempo real (preservando vidrios, capó Panda y ópticas)
 * - Conos de faros halógenos, neblineros amarillos JDM 90s o HID 6000K
 * - Cañón de escape inox con fogonazo backfire azul/naranja, splitter delantero y alerón GT carbono
 * - Estelas aerodinámicas de rebufo (slipstream) para Duelos 1v1 Cat & Mouse
 */

import { computeAckermann, rearAxleToBodyCenter } from '../data/parkingChallenges.js';
import { VISUAL_CATALOG } from '../data/projectGarageData.js';

const ASSET_BASE = (
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) ||
  '/'
).replace(/\/$/, '');

export const CAR_SPRITE_CATALOG = {
  mazda3_sedan: {
    src: `${ASSET_BASE}/anime/cars/mazda3_sedan.webp`,
    mirrorRatio: 1.1132,
  },
  mazda3_hb: {
    src: `${ASSET_BASE}/anime/cars/mazda3_hb.webp`,
    mirrorRatio: 1.1143,
  },
  volvo_245: {
    src: `${ASSET_BASE}/anime/cars/volvo_245.webp`,
    mirrorRatio: 1.1088,
  },
  ae86_trueno: {
    src: `${ASSET_BASE}/anime/cars/ae86_trueno.webp`,
    mirrorRatio: 1.0891,
  },
  miata_na: {
    src: `${ASSET_BASE}/anime/cars/miata_na.webp`,
    mirrorRatio: 1.123,
  },
  pickup_4x4: {
    src: `${ASSET_BASE}/anime/cars/pickup_4x4.webp`,
    mirrorRatio: 1.1579,
  },
  corolla_sedan: {
    src: `${ASSET_BASE}/anime/cars/corolla_sedan.webp`,
    mirrorRatio: 1.1429,
  },
  corsa_hb: {
    src: `${ASSET_BASE}/anime/cars/corsa_hb.webp`,
    mirrorRatio: 1.1183,
  },
  porsche_944: {
    src: `${ASSET_BASE}/anime/cars/porsche_944.webp`,
    mirrorRatio: 1.092,
  },
  subaru_wrx: {
    src: `${ASSET_BASE}/anime/cars/subaru_wrx.webp`,
    mirrorRatio: 1.0971,
  },
  golf_gti: {
    src: `${ASSET_BASE}/anime/cars/golf_gti.webp`,
    mirrorRatio: 1.14,
  },
  prius_hybrid: {
    src: `${ASSET_BASE}/anime/cars/prius_hybrid.webp`,
    mirrorRatio: 1.1485,
  },
};

const imageCache = new Map();
const tintCanvasCache = new Map();
const paintedBodyCache = new Map();
const spriteLoadListeners = new Set();

export function subscribeCarSpritesReady(listener) {
  if (typeof listener !== 'function') return () => {};
  spriteLoadListeners.add(listener);
  return () => {
    spriteLoadListeners.delete(listener);
  };
}

function notifySpriteReady() {
  spriteLoadListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // Ignore subscriber error
    }
  });
}

function getLoadedSprite(spriteKey) {
  const meta = CAR_SPRITE_CATALOG[spriteKey] || CAR_SPRITE_CATALOG.mazda3_sedan;
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return { img: null, ready: false, meta };
  }
  let entry = imageCache.get(spriteKey);
  if (!entry) {
    const img = new Image();
    entry = { img, ready: false, errored: false, meta };
    img.onload = () => {
      entry.ready = true;
      notifySpriteReady();
    };
    img.onerror = () => {
      entry.errored = true;
    };
    img.src = meta.src;
    imageCache.set(spriteKey, entry);
  }
  return entry;
}

export function preloadAllCarSprites() {
  if (typeof window === 'undefined') return;
  Object.keys(CAR_SPRITE_CATALOG).forEach((k) => getLoadedSprite(k));
}

// Disparar precarga apenas se importa el módulo en el navegador
preloadAllCarSprites();

/**
 * Resuelve el sprite exacto de carrocería a partir del objeto vehicle y/o el nombre del auto
 * del caso de campaña (ej. "Porsche 944 Turbo", "Subaru Impreza WRX", "Volkswagen Golf GTI", etc.).
 */
export function resolveCarSpriteKey(vehicle, vehicleNameHint = '') {
  if (vehicleNameHint && vehicleNameHint.trim().length > 0) {
    const h = vehicleNameHint.toLowerCase();
    if (h.includes('porsche') || h.includes('944')) return 'porsche_944';
    if (h.includes('wrx') || h.includes('subaru') || h.includes('impreza')) return 'subaru_wrx';
    if (h.includes('gti') || h.includes('golf')) return 'golf_gti';
    if (h.includes('prius')) return 'prius_hybrid';
    if (h.includes('ae86') || h.includes('trueno') || h.includes('hachi')) return 'ae86_trueno';
    if (h.includes('miata') || h.includes('mx-5') || h.includes('roadster')) return 'miata_na';
    if (
      h.includes('hilux') ||
      h.includes('ranger') ||
      h.includes('l200') ||
      h.includes('pickup') ||
      h.includes('ram')
    ) {
      return 'pickup_4x4';
    }
    if (h.includes('volvo') || h.includes('245')) return 'volvo_245';
    if (h.includes('mazda 3 hb') || h.includes('mazda 3 hatchback') || h.includes('hatchback 2.0')) {
      return 'mazda3_hb';
    }
    if (h.includes('mazda 3') || h.includes('mazda3')) return 'mazda3_sedan';
  }

  if (vehicle?.spriteKey && CAR_SPRITE_CATALOG[vehicle.spriteKey]) {
    return vehicle.spriteKey;
  }

  const hint = (vehicle?.name || '').toLowerCase();
  if (hint.includes('porsche') || hint.includes('944')) return 'porsche_944';
  if (hint.includes('wrx') || hint.includes('subaru') || hint.includes('impreza')) return 'subaru_wrx';
  if (hint.includes('gti') || hint.includes('golf')) return 'golf_gti';
  if (hint.includes('prius')) return 'prius_hybrid';
  if (hint.includes('ae86') || hint.includes('trueno') || hint.includes('hachi')) return 'ae86_trueno';
  if (hint.includes('miata') || hint.includes('mx-5') || hint.includes('roadster')) return 'miata_na';
  if (
    hint.includes('hilux') ||
    hint.includes('ranger') ||
    hint.includes('l200') ||
    hint.includes('pickup') ||
    hint.includes('ram')
  ) {
    return 'pickup_4x4';
  }
  if (hint.includes('volvo') || hint.includes('245')) return 'volvo_245';
  if (hint.includes('mazda 3 hb') || hint.includes('mazda 3 hatchback') || hint.includes('hatchback 2.0')) {
    return 'mazda3_hb';
  }
  if (hint.includes('mazda 3') || hint.includes('mazda3')) return 'mazda3_sedan';

  const id = vehicle?.id || '';
  switch (id) {
    case 'mazda3-sedan':
    case 'mazda3-bp':
      return 'mazda3_sedan';
    case 'mazda3-hb':
      return 'mazda3_hb';
    case 'volvo-245':
    case 'volvo-245-turbo':
      return 'volvo_245';
    case 'ae86-trueno':
      return 'ae86_trueno';
    case 'miata-na':
      return 'miata_na';
    case 'pickup-4x4':
      return 'pickup_4x4';
    case 'corolla-sedan':
      return 'corolla_sedan';
    case 'corsa-hb':
      return 'corsa_hb';
    case 'porsche-944':
      return 'porsche_944';
    case 'subaru-wrx':
      return 'subaru_wrx';
    case 'golf-gti':
      return 'golf_gti';
    case 'prius-hybrid':
      return 'prius_hybrid';
    case 'sport-turbo':
      return 'subaru_wrx';
    default:
      return 'mazda3_sedan';
  }
}

export function getCarSpriteSrc(vehicle, vehicleNameHint = '') {
  const key = resolveCarSpriteKey(vehicle, vehicleNameHint);
  return CAR_SPRITE_CATALOG[key]?.src || CAR_SPRITE_CATALOG.mazda3_sedan.src;
}

/* ==========================================================================
 * SELECTIVE HSL BODY RECOLORING (CACHED OFFSCREEN CANVAS, 0 MS RUNTIME COST)
 * ========================================================================== */

function rgbToHsl(r255, g255, b255) {
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

function hue2rgb(p, q, t) {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

function hslToRgb(hDeg, s, l) {
  if (s <= 0.001) {
    const v = Math.round(Math.max(0, Math.min(1, l)) * 255);
    return [v, v, v];
  }
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

function clamp(min, max, val) {
  return Math.max(min, Math.min(max, val));
}

function getPaintedBodySource(spriteKey, vehicle, visuals) {
  const loaded = getLoadedSprite(spriteKey);
  if (!loaded.ready || !loaded.img) return null;

  const paintId = visuals?.paintId;
  if (!paintId || paintId === 'factory' || typeof document === 'undefined') {
    return loaded.img;
  }

  const paintObj = VISUAL_CATALOG.paints.find((p) => p.id === paintId);
  if (!paintObj || paintObj.targetHue == null) {
    return loaded.img;
  }

  const paintMode = vehicle?.paintMode || 'hue_shift';
  const baseHue = vehicle?.basePaintHue ?? 2;
  const cacheKey = `${spriteKey}__${paintId}__${paintMode}__${baseHue}`;
  if (paintedBodyCache.has(cacheKey)) {
    return paintedBodyCache.get(cacheKey);
  }

  const w = loaded.img.naturalWidth || 560;
  const h = loaded.img.naturalHeight || 270;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return loaded.img;

  octx.drawImage(loaded.img, 0, 0, w, h);
  try {
    const imgData = octx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const targetHue = paintObj.targetHue;
    const satMul = paintObj.satMul ?? 1.0;
    const lumShift = paintObj.lumShift ?? 0;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const a = data[idx + 3];
        if (a < 16) continue;

        const [hDeg, s, l] = rgbToHsl(data[idx], data[idx + 1], data[idx + 2]);

        // Preservar parabrisas oscuros, neumáticos, juntas negras y brillos blancos puros
        if (l < 0.19) continue;
        if (l > 0.94 && s < 0.1) continue;

        // Preservar ópticas traseras rojas/ámbar en el extremo trasero izquierdo del sprite
        if (x < w * 0.052 && (hDeg < 46 || hDeg > 334) && s > 0.34) continue;
        // Preservar ópticas delanteras blancas/cristalinas en la punta derecha
        if (x > w * 0.955 && l > 0.82 && s < 0.25) continue;

        let shouldPaint = false;
        let newH = targetHue;
        let newS = s;
        let newL = l;

        if (paintMode === 'panda_white') {
          // AE86 Panda: recolorar paneles blancos superiores conservando franjas negras Panda y vidrios oscuros
          if (l >= 0.46 && s <= 0.22) {
            shouldPaint = true;
            newS =
              satMul < 0.4
                ? 0.14
                : clamp(0.18, 0.88, 0.64 * satMul * (1.14 - (l - 0.46) * 0.48));
            newL = clamp(0.16, 0.91, 0.25 + (l - 0.46) * 0.96 + lumShift);
          }
        } else if (paintMode === 'beige_shift') {
          // Volvo 245 Champagne Beige: tono cálido moderadamente saturado
          const hueDist = Math.abs(((hDeg - baseHue + 540) % 360) - 180);
          if (s >= 0.11 && l >= 0.25 && hueDist <= 52) {
            shouldPaint = true;
            newS =
              satMul < 0.4
                ? clamp(0.06, 0.26, s * satMul * 1.4)
                : clamp(0.28, 0.88, (0.45 + s * 0.62) * satMul);
            newL = clamp(0.15, 0.9, l * 0.93 + lumShift);
          }
        } else {
          // Mazda 3 Soul Red, Miata Mariner Blue, etc.
          const hueDist = Math.abs(((hDeg - baseHue + 540) % 360) - 180);
          if (s >= 0.2 && hueDist <= 58) {
            shouldPaint = true;
            newH = (targetHue + (((hDeg - baseHue + 540) % 360) - 180) * 0.28 + 360) % 360;
            newS =
              satMul < 0.4
                ? clamp(0.06, 0.28, s * satMul)
                : clamp(0.26, 0.92, s * satMul);
            newL = clamp(0.14, 0.92, l + lumShift);
          }
        }

        if (shouldPaint) {
          const [nr, ng, nb] = hslToRgb(newH, newS, newL);
          data[idx] = nr;
          data[idx + 1] = ng;
          data[idx + 2] = nb;
        }
      }
    }
    octx.putImageData(imgData, 0, 0);
  } catch {
    return loaded.img;
  }

  paintedBodyCache.set(cacheKey, off);
  return off;
}

function getTintedGhostSprite(spriteKey, tintColor) {
  const cacheKey = `${spriteKey}__${tintColor}`;
  if (tintCanvasCache.has(cacheKey)) return tintCanvasCache.get(cacheKey);

  const loaded = getLoadedSprite(spriteKey);
  if (!loaded.ready || !loaded.img || typeof document === 'undefined') return null;

  const off = document.createElement('canvas');
  off.width = loaded.img.naturalWidth || 560;
  off.height = loaded.img.naturalHeight || 270;
  const octx = off.getContext('2d');
  if (!octx) return null;

  octx.drawImage(loaded.img, 0, 0, off.width, off.height);
  octx.globalCompositeOperation = 'source-atop';
  octx.fillStyle = tintColor;
  octx.fillRect(0, 0, off.width, off.height);
  octx.globalCompositeOperation = 'source-over';

  tintCanvasCache.set(cacheKey, off);
  return off;
}

function resolveVisualSpecs(visuals) {
  if (!visuals) {
    return {
      headlight: VISUAL_CATALOG.headlights[0],
      rim: VISUAL_CATALOG.rims[0],
      caliper: VISUAL_CATALOG.calipers[0],
      aero: VISUAL_CATALOG.exhaustAero[0],
    };
  }
  return {
    headlight:
      VISUAL_CATALOG.headlights.find((h) => h.id === visuals.headlightId) || VISUAL_CATALOG.headlights[0],
    rim: VISUAL_CATALOG.rims.find((r) => r.id === visuals.rimsId) || VISUAL_CATALOG.rims[0],
    caliper:
      VISUAL_CATALOG.calipers.find((c) => c.id === visuals.caliperId) || VISUAL_CATALOG.calipers[0],
    aero:
      VISUAL_CATALOG.exhaustAero.find((e) => e.id === visuals.exhaustAeroId) ||
      VISUAL_CATALOG.exhaustAero[0],
  };
}

/**
 * Dibuja el vehículo jugable a escala real 1:1 con ruedas Ackermann dinámicas,
 * personalización estética tuerca (pintura, llantas, cálipers, faros JDM, splitter/alerón GT, escape y flama)
 * y luces reactivas.
 */
export function drawRealisticTopDownCar(
  ctx,
  {
    sim,
    vehicle,
    vehicleNameHint = '',
    braking = false,
    toX,
    toY,
    scale,
    visTheta = null,
    showHeadlights = true,
    headlightRangeM = 3.4,
    showPivotDot = false,
    discHeatAlpha = 0,
    backfireAlpha = 0,
    slipstreamActive = false,
  },
) {
  const ack = computeAckermann(sim.steerDeg || 0, vehicle);
  const spriteKey = resolveCarSpriteKey(vehicle, vehicleNameHint);
  const loaded = getLoadedSprite(spriteKey);
  const mirrorRatio = loaded.meta.mirrorRatio || 1.12;
  const angle = visTheta != null ? visTheta : sim.theta;
  const vis = resolveVisualSpecs(vehicle?.visuals);

  ctx.save();
  ctx.translate(toX(sim.rx), toY(sim.ry));
  ctx.rotate(angle);

  const rearX = -vehicle.rearOverhang * scale;
  const frontX = (vehicle.wheelbase + vehicle.frontOverhang) * scale;
  const totalL = vehicle.length * scale;
  const halfW = (vehicle.width / 2) * scale;
  const wheelW = 0.245 * scale;
  const wheelL = 0.66 * scale;
  const halfTrack = (vehicle.track / 2) * scale;
  const wbPx = vehicle.wheelbase * scale;

  // 1. Haces de faros delanteros (Halógenos OEM / Neblineros Amarillos JDM 90s / HID 6000K)
  if (showHeadlights) {
    const beamRgb = vis.headlight.beamRgba || '255, 245, 192';
    const beamLen = scale * headlightRangeM;
    const beamGrad = ctx.createLinearGradient(frontX - 2, 0, frontX + beamLen, 0);
    beamGrad.addColorStop(0, `rgba(${beamRgb}, 0.32)`);
    beamGrad.addColorStop(1, `rgba(${beamRgb}, 0)`);
    ctx.fillStyle = beamGrad;
    [-halfW * 0.6, halfW * 0.6].forEach((ly) => {
      ctx.beginPath();
      ctx.moveTo(frontX - 2, ly - halfW * 0.22);
      ctx.lineTo(frontX + beamLen, ly * 1.45 - halfW * 0.72);
      ctx.lineTo(frontX + beamLen, ly * 1.45 + halfW * 0.72);
      ctx.lineTo(frontX - 2, ly + halfW * 0.22);
      ctx.closePath();
      ctx.fill();
    });

    // Conos internos cortos e intensos de Neblineros Amarillos JDM 90s
    if (vis.headlight.fogYellow) {
      const fogLen = beamLen * 0.62;
      const fogGrad = ctx.createLinearGradient(frontX - 1, 0, frontX + fogLen, 0);
      fogGrad.addColorStop(0, 'rgba(255, 204, 18, 0.42)');
      fogGrad.addColorStop(1, 'rgba(255, 204, 18, 0)');
      ctx.fillStyle = fogGrad;
      [-halfW * 0.34, halfW * 0.34].forEach((fy) => {
        ctx.beginPath();
        ctx.moveTo(frontX - 1, fy - halfW * 0.16);
        ctx.lineTo(frontX + fogLen, fy * 1.75 - halfW * 0.56);
        ctx.lineTo(frontX + fogLen, fy * 1.75 + halfW * 0.56);
        ctx.lineTo(frontX - 1, fy + halfW * 0.16);
        ctx.closePath();
        ctx.fill();
      });
    }
  }

  // 2. Sombra de contacto bajo el chasis
  ctx.fillStyle = 'rgba(0, 0, 0, 0.50)';
  ctx.beginPath();
  ctx.roundRect(
    rearX + 2.5,
    -halfW * 0.98 + 3.5,
    totalL,
    halfW * 1.96,
    spriteKey === 'volvo_245' || spriteKey === 'pickup_4x4' ? 5 : 11,
  );
  ctx.fill();

  // 2b. Splitter frontal de fibra de carbono + canards laterales + Cañón de escape inox JDM (bajo parachoques)
  if (vis.aero.hasAero) {
    ctx.save();
    const lipOut = Math.max(2.6, scale * 0.15);
    ctx.fillStyle = '#141820';
    ctx.strokeStyle = '#4B5563';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(frontX - lipOut * 0.8, -halfW * 0.97, lipOut * 1.75, halfW * 1.94, 4);
    ctx.fill();
    ctx.stroke();

    // Twin front dive-plane canards
    ctx.fillStyle = '#0F131A';
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(frontX - totalL * 0.085, side * halfW * 0.93);
      ctx.lineTo(frontX - totalL * 0.02, side * (halfW * 1.04));
      ctx.lineTo(frontX + lipOut * 0.35, side * (halfW * 0.92));
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  if (vis.aero.hasCannon) {
    ctx.save();
    const exY = halfW * 0.54;
    const tipL = Math.max(4.2, scale * 0.24);
    const tipW = Math.max(2.4, scale * 0.13);
    ctx.translate(rearX + 0.8, exY);
    ctx.rotate(0.11);
    const canGrad = ctx.createLinearGradient(-tipL, -tipW / 2, 2, tipW / 2);
    canGrad.addColorStop(0, '#38BDF8'); // burnt titanium blue tip
    canGrad.addColorStop(0.32, '#E5E7EB');
    canGrad.addColorStop(1, '#6B7280');
    ctx.fillStyle = canGrad;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.roundRect(-tipL, -tipW / 2, tipL + 2.5, tipW, 1.2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 2c. Fogonazo de escape Backfire (en corte de RPM / rebaje fuerte / Dyno Run)
  if (backfireAlpha > 0.02 && (vis.aero.hasBackfire || backfireAlpha > 0.5)) {
    ctx.save();
    const exY = vis.aero.hasCannon ? halfW * 0.55 : halfW * 0.48;
    const flameL = Math.max(10, scale * (0.72 + 0.48 * backfireAlpha));
    const flameW = Math.max(4.5, scale * (0.28 + 0.14 * backfireAlpha));
    ctx.translate(rearX - (vis.aero.hasCannon ? 2.5 : 0.5), exY);
    ctx.rotate(vis.aero.hasCannon ? 0.09 : 0);

    // Resplandor externo naranja/ámbar
    const outerGrad = ctx.createLinearGradient(0, 0, -flameL, 0);
    outerGrad.addColorStop(0, `rgba(255, 196, 64, ${0.95 * backfireAlpha})`);
    outerGrad.addColorStop(0.45, `rgba(255, 94, 20, ${0.82 * backfireAlpha})`);
    outerGrad.addColorStop(1, 'rgba(255, 45, 0, 0)');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.moveTo(1, -flameW * 0.42);
    ctx.quadraticCurveTo(-flameL * 0.55, -flameW * 0.85, -flameL, 0);
    ctx.quadraticCurveTo(-flameL * 0.55, flameW * 0.85, 1, flameW * 0.42);
    ctx.closePath();
    ctx.fill();

    // Núcleo azul plasma de hidrocarburos a alta temperatura
    ctx.fillStyle = `rgba(138, 234, 255, ${0.94 * backfireAlpha})`;
    ctx.beginPath();
    ctx.moveTo(1, -flameW * 0.22);
    ctx.lineTo(-flameL * 0.48, 0);
    ctx.lineTo(1, flameW * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 3. Las 4 ruedas físicas con llanta custom y cáliper pintado al girar Ackermann
  const drawTire = (wx, wy, deg, isFront) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate((deg * Math.PI) / 180);

    // Banda de rodadura de caucho oscuro + hombro
    ctx.fillStyle = '#0D1016';
    ctx.strokeStyle = '#3E4759';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-wheelL / 2, -wheelW / 2, wheelL, wheelW, 2.6);
    ctx.fill();
    ctx.stroke();

    // Labio y rayos de llanta custom (TE37 Bronce, BBS Oro, Watanabe Gunmetal, OEM) en la cara exterior
    const outerSign = wy < 0 ? -1 : 1;
    const lipY = outerSign * (wheelW * 0.34);
    ctx.strokeStyle = vis.rim.rimCol || '#9CA3AF';
    ctx.lineWidth = Math.max(1.3, wheelW * 0.22);
    ctx.beginPath();
    ctx.moveTo(-wheelL * 0.34, lipY);
    ctx.lineTo(wheelL * 0.34, lipY);
    ctx.stroke();

    if (vis.rim.lipCol) {
      ctx.strokeStyle = vis.rim.lipCol;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-wheelL * 0.36, outerSign * (wheelW * 0.46));
      ctx.lineTo(wheelL * 0.36, outerSign * (wheelW * 0.46));
      ctx.stroke();
    }

    // Cáliper de freno pintado (Brembo Rojo / Endless Azul / Oro) visible detrás de los rayos
    if (vis.caliper.id !== 'silver' || Math.abs(deg) > 2.5) {
      ctx.fillStyle = vis.caliper.color || '#9CA3AF';
      ctx.fillRect(-wheelL * 0.16, lipY - 0.9, wheelL * 0.22, 1.8);
    }

    // Incandescencia térmica de discos en bajada Touge
    if (discHeatAlpha > 0.05 && (isFront || discHeatAlpha > 0.35)) {
      ctx.fillStyle = `rgba(255, 88, 34, ${isFront ? discHeatAlpha : discHeatAlpha * 0.6})`;
      ctx.beginPath();
      ctx.arc(0, 0, wheelW * 0.58, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  drawTire(0, -halfTrack, 0, false);
  drawTire(0, halfTrack, 0, false);
  drawTire(wbPx, -halfTrack, ack.leftDeg, true);
  drawTire(wbPx, halfTrack, ack.rightDeg, true);

  // 4. Carrocería ilustrada de alta fidelidad (con pintura custom cacheada si aplica)
  const bodySource = getPaintedBodySource(spriteKey, vehicle, vehicle?.visuals);
  if (bodySource) {
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    const drawH = halfW * 2 * mirrorRatio;
    ctx.drawImage(bodySource, rearX, -drawH / 2, totalL, drawH);
    ctx.imageSmoothingEnabled = prevSmooth;
  } else {
    const paintFallback =
      VISUAL_CATALOG.paints.find((p) => p.id === vehicle?.visuals?.paintId)?.swatch ||
      vehicle.bodyColor ||
      '#C22520';
    const grad = ctx.createLinearGradient(rearX, -halfW, frontX, halfW);
    grad.addColorStop(0, vehicle.bodyDark || '#303846');
    grad.addColorStop(0.5, paintFallback);
    grad.addColorStop(1, vehicle.bodyHighlight || '#E3453E');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#090B10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(rearX, -halfW, totalL, halfW * 2, 9);
    ctx.fill();
    ctx.stroke();
  }

  // 4b. Lentes encendidos de faros / neblineros amarillos JDM en la trompa
  if (showHeadlights) {
    const beamRgb = vis.headlight.beamRgba || '255, 245, 192';
    ctx.save();
    ctx.fillStyle = `rgba(${beamRgb}, 0.92)`;
    const lensH = Math.max(3.2, halfW * 0.2);
    [-halfW * 0.62, halfW * 0.62 - lensH].forEach((ly) => {
      ctx.fillRect(frontX - 2.2, ly, 2.2, lensH);
    });
    if (vis.headlight.fogYellow) {
      ctx.fillStyle = '#FACC15';
      ctx.shadowColor = '#FACC15';
      ctx.shadowBlur = 5;
      const fogH = Math.max(2.6, halfW * 0.16);
      [-halfW * 0.34, halfW * 0.34 - fogH].forEach((fy) => {
        ctx.fillRect(frontX - 1.8, fy, 2.0, fogH);
      });
    }
    ctx.restore();
  }

  // 4c. Alerón trasero GT de fibra de carbono con soportes de aluminio y endplates
  if (vis.aero.hasAero) {
    ctx.save();
    const wingX = rearX + totalL * 0.068;
    const chord = Math.max(3.8, totalL * 0.062);
    const wingHalfSpan = halfW * 0.94;

    // Sombra proyectada por el ala sobre el maletero
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(wingX - 1.5, -wingHalfSpan, chord + 2, wingHalfSpan * 2);

    // Soportes (stays) gemelos
    ctx.fillStyle = '#9CA3AF';
    [-halfW * 0.42, halfW * 0.42 - 1.6].forEach((sy) => {
      ctx.fillRect(wingX - 1, sy, chord + 2.4, 1.6);
    });

    // Hoja principal de carbono con borde de ataque brillante
    const wingGrad = ctx.createLinearGradient(wingX, 0, wingX + chord, 0);
    wingGrad.addColorStop(0, '#0B0F17');
    wingGrad.addColorStop(0.65, '#1F2937');
    wingGrad.addColorStop(1, '#4B5563');
    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = '#6B7280';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(wingX, -wingHalfSpan, chord, wingHalfSpan * 2, 1.6);
    ctx.fill();
    ctx.stroke();

    // Endplates laterales
    ctx.fillStyle = '#111827';
    ctx.fillRect(wingX - 1.2, -wingHalfSpan - 1.3, chord + 2.6, 1.8);
    ctx.fillRect(wingX - 1.2, wingHalfSpan - 0.5, chord + 2.6, 1.8);
    ctx.restore();
  }

  // 5. Luces dinámicas reactivas sobre las ópticas traseras (Freno rojo intenso + Reversa blanca)
  if (braking) {
    ctx.save();
    ctx.fillStyle = '#FF2517';
    ctx.shadowColor = '#FF2517';
    ctx.shadowBlur = Math.max(8, scale * 0.45);
    const lampH = Math.max(4.5, halfW * 0.28);
    ctx.beginPath();
    ctx.roundRect(rearX + 0.5, -halfW * 0.84, 3.4, lampH, 1.5);
    ctx.roundRect(rearX + 0.5, halfW * 0.84 - lampH, 3.4, lampH, 1.5);
    ctx.fill();
    ctx.fillRect(rearX + totalL * 0.14, -halfW * 0.18, 2.2, halfW * 0.36);
    ctx.restore();
  }

  if (sim.gear === 'R') {
    ctx.save();
    const revLen = scale * 1.35;
    const revGrad = ctx.createLinearGradient(rearX, 0, rearX - revLen, 0);
    revGrad.addColorStop(0, 'rgba(245, 250, 255, 0.28)');
    revGrad.addColorStop(1, 'rgba(245, 250, 255, 0)');
    ctx.fillStyle = revGrad;
    ctx.beginPath();
    ctx.moveTo(rearX, -halfW * 0.8);
    ctx.lineTo(rearX - revLen, -halfW * 1.15);
    ctx.lineTo(rearX - revLen, halfW * 1.15);
    ctx.lineTo(rearX, halfW * 0.8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = '#E6F7FF';
    ctx.shadowBlur = 6;
    const revH = Math.max(3.5, halfW * 0.18);
    ctx.fillRect(rearX + 0.6, -halfW * 0.58, 3.0, revH);
    ctx.fillRect(rearX + 0.6, halfW * 0.58 - revH, 3.0, revH);
    ctx.restore();
  }

  // 5b. Estelas aerodinámicas de Rebufo (Slipstream) en Duelo 1v1 Cat & Mouse
  if (slipstreamActive) {
    ctx.save();
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.44)';
    ctx.lineWidth = Math.max(1.3, scale * 0.06);
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(frontX + scale * 0.5, side * halfW * 0.52);
      ctx.quadraticCurveTo(wbPx * 0.5, side * halfW * 1.14, rearX - scale * 0.7, side * halfW * 0.92);
      ctx.stroke();
    });
    ctx.restore();
  }

  // 6. Punto sutil de pivote del eje trasero
  if (showPivotDot) {
    ctx.save();
    ctx.fillStyle = 'rgba(242, 184, 36, 0.88)';
    ctx.strokeStyle = '#090B10';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2.6, scale * 0.085), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Renderiza una vista previa de estudio / Banco Dyno del auto proyecto con toda su
 * preparación estética en vivo (pintura, llantas, cálipers, faros, aero y fogonazo).
 */
export function drawCarStudioPreview(
  canvas,
  carSpec,
  {
    steerDeg = -18,
    headlightsOn = true,
    backfireAlpha = 0,
    rollerPhase = null,
    braking = false,
  } = {},
) {
  if (!canvas || !carSpec) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Escala proporcional para encajar el auto holgadamente con haz de faros y llama trasera
  const scale = Math.min((w * 0.62) / Math.max(3.8, carSpec.length), (h * 0.62) / Math.max(1.6, carSpec.width));
  const bodyOffsetM = (carSpec.wheelbase + carSpec.frontOverhang - carSpec.rearOverhang) / 2;
  const rxCenterPx = w * 0.48 - bodyOffsetM * scale;
  const ryCenterPx = h * 0.52;

  // Si está montado sobre los rodillos del Banco Dyno, dibujar foso y rodillos moleteados girando!
  if (rollerPhase !== null) {
    const wbPx = carSpec.wheelbase * scale;
    const rollerHalfH = carSpec.width * scale * 0.64;
    const drawRollerPair = (axPx, isDriven) => {
      ctx.save();
      ctx.fillStyle = '#090D14';
      ctx.strokeStyle = isDriven ? 'rgba(242, 184, 36, 0.5)' : 'rgba(100, 116, 139, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(axPx - 14, ryCenterPx - rollerHalfH, 28, rollerHalfH * 2, 4);
      ctx.fill();
      ctx.stroke();

      [-7, 7].forEach((dx) => {
        const rg = ctx.createLinearGradient(axPx + dx - 4, 0, axPx + dx + 4, 0);
        rg.addColorStop(0, '#334155');
        rg.addColorStop(0.5, isDriven ? '#CBD5E1' : '#94A3B8');
        rg.addColorStop(1, '#1E293B');
        ctx.fillStyle = rg;
        ctx.fillRect(axPx + dx - 4, ryCenterPx - rollerHalfH + 3, 8, rollerHalfH * 2 - 6);

        // Estrías animadas de giro del rodillo
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
        ctx.lineWidth = 1;
        const stripeStep = 9;
        const shift = ((rollerPhase * (isDriven ? 1 : 0.25)) % 1) * stripeStep;
        for (let sy = -rollerHalfH + 4 + shift; sy < rollerHalfH - 4; sy += stripeStep) {
          ctx.beginPath();
          ctx.moveTo(axPx + dx - 4, ryCenterPx + sy);
          ctx.lineTo(axPx + dx + 4, ryCenterPx + sy);
          ctx.stroke();
        }
      });
      ctx.restore();
    };

    const fwdDriven = carSpec.drivetrain === 'fwd';
    drawRollerPair(rxCenterPx, !fwdDriven);
    drawRollerPair(rxCenterPx + wbPx, fwdDriven);
  }

  drawRealisticTopDownCar(ctx, {
    sim: { rx: 0, ry: 0, theta: 0, steerDeg, gear: '3' },
    vehicle: carSpec,
    braking,
    toX: (mx) => rxCenterPx + mx * scale,
    toY: (my) => ryCenterPx + my * scale,
    scale,
    showHeadlights: headlightsOn,
    headlightRangeM: 2.1,
    backfireAlpha,
  });
}

/**
 * Dibuja el Auto Fantasma como un holograma translúcido de la carrocería real del vehículo,
 * conservando sus ruedas Ackermann giradas y la píldora flotante de volante/marcha.
 */
export function drawRealisticGhostCar(
  ctx,
  {
    frame,
    vehicle,
    vehicleNameHint = '',
    routeMode = 'perfect', // 'perfect' | 'easy' | 'personal' | 'rival'
    badgeText = null,
    isFollowTarget = false,
    alphaMul = 1,
    hideBadge = false,
    toX,
    toY,
    scale,
    now = 0,
  },
) {
  const ack = computeAckermann(frame.steerDeg || 0, vehicle);
  const spriteKey = resolveCarSpriteKey(vehicle, vehicleNameHint);
  const loaded = getLoadedSprite(spriteKey);
  const mirrorRatio = loaded.meta.mirrorRatio || 1.12;

  const isEasy = routeMode === 'easy';
  const isPersonal = routeMode === 'personal';
  const isRival = routeMode === 'rival';

  const strokeMain = isRival
    ? 'rgba(222, 135, 255, 0.94)'
    : isPersonal
      ? 'rgba(255, 216, 102, 0.94)'
      : isEasy
        ? 'rgba(112, 242, 180, 0.94)'
        : 'rgba(165, 224, 255, 0.94)';

  const tintOverlay = isRival
    ? 'rgba(195, 96, 255, 0.52)'
    : isPersonal
      ? 'rgba(255, 206, 84, 0.48)'
      : isEasy
        ? 'rgba(88, 232, 168, 0.48)'
        : 'rgba(120, 205, 255, 0.46)';

  const gx = toX(frame.rx);
  const gy = toY(frame.ry);

  ctx.save();
  if (alphaMul < 1) ctx.globalAlpha = Math.max(0.06, alphaMul * 2.1);
  ctx.translate(gx, gy);
  ctx.rotate(frame.theta);

  const rearX = -vehicle.rearOverhang * scale;
  const frontX = (vehicle.wheelbase + vehicle.frontOverhang) * scale;
  const totalL = vehicle.length * scale;
  const halfW = (vehicle.width / 2) * scale;
  const wheelW = 0.23 * scale;
  const wheelL = 0.64 * scale;
  const halfTrack = (vehicle.track / 2) * scale;
  const wbPx = vehicle.wheelbase * scale;

  if (isFollowTarget) {
    const pulse = 0.5 + 0.5 * Math.sin(now / 210);
    ctx.save();
    ctx.strokeStyle = isEasy ? '#6BF0B4' : '#6BE0FF';
    ctx.globalAlpha = 0.36 + 0.45 * pulse;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(
      rearX - 6 - pulse * 4,
      -halfW - 6 - pulse * 4,
      totalL + 12 + pulse * 8,
      halfW * 2 + 12 + pulse * 8,
      13,
    );
    ctx.stroke();
    ctx.restore();
  }

  const drawGhostWheel = (wx, wy, deg) => {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.fillStyle = 'rgba(210, 228, 248, 0.42)';
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-wheelL / 2, -wheelW / 2, wheelL, wheelW, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawGhostWheel(0, -halfTrack, 0);
  drawGhostWheel(0, halfTrack, 0);
  drawGhostWheel(wbPx, -halfTrack, ack.leftDeg);
  drawGhostWheel(wbPx, halfTrack, ack.rightDeg);

  const tinted = getTintedGhostSprite(spriteKey, tintOverlay);
  if (tinted) {
    ctx.save();
    ctx.globalAlpha *= 0.46;
    const drawH = halfW * 2 * mirrorRatio;
    ctx.drawImage(tinted, rearX, -drawH / 2, totalL, drawH);
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(175, 214, 245, 0.25)';
    ctx.beginPath();
    ctx.roundRect(rearX, -halfW, totalL, halfW * 2, 10);
    ctx.fill();
  }

  ctx.strokeStyle = strokeMain;
  ctx.lineWidth = 1.9;
  ctx.setLineDash([7, 4]);
  ctx.beginPath();
  ctx.roundRect(rearX, -halfW, totalL, halfW * 2, 10);
  ctx.stroke();
  ctx.setLineDash([]);

  if (frame.gear === 'R') {
    ctx.fillStyle = 'rgba(255, 214, 92, 0.9)';
    ctx.fillRect(rearX - 2, -halfW * 0.72, 3.6, halfW * 0.36);
    ctx.fillRect(rearX - 2, halfW * 0.36, 3.6, halfW * 0.36);
  } else {
    ctx.fillStyle = 'rgba(195, 242, 255, 0.9)';
    ctx.fillRect(frontX - 2, -halfW * 0.72, 3.6, halfW * 0.36);
    ctx.fillRect(frontX - 2, halfW * 0.36, 3.6, halfW * 0.36);
  }

  ctx.restore();

  if (!hideBadge && scale >= 12) {
    const bodyCenter = rearAxleToBodyCenter(frame.rx, frame.ry, frame.theta, vehicle);
    const bx = toX(bodyCenter.cx);
    const by = toY(bodyCenter.cy) - halfW - 17;
    const degRound = Math.round(frame.steerDeg || 0);
    const labelTxt =
      badgeText ||
      (isFollowTarget
        ? `META P${(frame.stepIdx ?? 0) + 1} · ${frame.gear === 'R' ? 'R' : '1ª'}`
        : frame.isPause
          ? `FRENA · ${degRound > 0 ? `+${degRound}°` : `${degRound}°`}`
          : `${frame.gear === 'R' ? 'R' : `${frame.gear || '1'}ª`} · ${degRound === 0 ? '0°' : degRound > 0 ? `+${degRound}°` : `${degRound}°`}`);

    ctx.save();
    ctx.font = '800 9px "JetBrains Mono", monospace';
    const textW = ctx.measureText(labelTxt).width;
    const pillW = textW + 26;
    const pillH = 18;
    const px = bx - pillW / 2;
    const py = Math.max(6, by - pillH / 2);

    ctx.fillStyle = 'rgba(10, 15, 24, 0.9)';
    ctx.strokeStyle = frame.isPause ? '#FFD154' : strokeMain;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 999);
    ctx.fill();
    ctx.stroke();

    const wx = px + 10.5;
    const wy = py + pillH / 2;
    const wheelRot = ((frame.steerDeg || 0) * (vehicle.steerRatio || 13.5) * Math.PI) / 180;
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(wheelRot);
    ctx.strokeStyle = frame.gear === 'R' ? '#FFD154' : '#7EE3FF';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 5);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = frame.isPause ? '#FFE082' : '#F3F7FF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelTxt, px + 20, wy + 0.5);
    ctx.restore();
  }
}

const NEIGHBOR_POOL_COMPACT = ['corsa_hb', 'golf_gti'];
const NEIGHBOR_POOL_MIDSIZE = ['corolla_sedan', 'mazda3_hb', 'prius_hybrid', 'golf_gti', 'subaru_wrx'];

function pickNeighborSpriteKey(obs) {
  if (obs.spriteKey && CAR_SPRITE_CATALOG[obs.spriteKey]) return obs.spriteKey;
  const idStr = `${obs.id || ''} ${obs.label || ''}`.toLowerCase();
  if (idStr.includes('ram') || idStr.includes('pickup') || obs.w >= 5.05) return 'pickup_4x4';
  if (obs.w <= 4.18) {
    const idx = Math.abs(Math.round((obs.cx || 0) * 7 + (obs.cy || 0) * 3)) % NEIGHBOR_POOL_COMPACT.length;
    return NEIGHBOR_POOL_COMPACT[idx];
  }
  const idx = Math.abs(Math.round((obs.cx || 0) * 11 + (obs.cy || 0) * 5)) % NEIGHBOR_POOL_MIDSIZE.length;
  return NEIGHBOR_POOL_MIDSIZE[idx];
}

/**
 * Dibuja los autos vecinos estacionados usando carrocerías reales ligeramente atenuadas
 * para que el patio/calle luzca auténtico manteniendo foco visual en el auto del jugador.
 */
export function drawRealisticParkedCar(ctx, obs, toX, toY, scale) {
  const spriteKey = pickNeighborSpriteKey(obs);
  const loaded = getLoadedSprite(spriteKey);
  const mirrorRatio = loaded.meta.mirrorRatio || 1.12;

  ctx.save();
  ctx.translate(toX(obs.cx), toY(obs.cy));
  ctx.rotate(obs.angle || 0);
  const w = obs.w * scale;
  const h = obs.h * scale;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 2.5, -h / 2 + 3.5, w, h, 8);
  ctx.fill();

  if (loaded.ready && loaded.img) {
    const drawH = h * mirrorRatio;
    ctx.drawImage(loaded.img, -w / 2, -drawH / 2, w, drawH);
    ctx.fillStyle = 'rgba(10, 14, 22, 0.16)';
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 8);
    ctx.fill();
  } else {
    ctx.fillStyle = obs.color || '#4A5363';
    ctx.strokeStyle = '#090B10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 8);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}
