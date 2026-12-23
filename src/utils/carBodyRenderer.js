/**
 * PAR MOTOR — RENDERIZADOR CENITAL 1:1 DE CARROCERÍAS REALES
 *
 * Monta los 12 sprites cenitales calibrados (.webp RGBA sin sombras, recortados al milímetro
 * de parachoques a parachoques) sobre la física real del vehículo:
 * - Ruedas delanteras girando con ángulos Ackermann exactos debajo de los guardabarros
 * - Guardabarros alineados 1:1 con la caja física de colisión SAT ([-halfW .. +halfW])
 *   y espejos retrovisores sobresaliendo naturalmente según su mirrorRatio medido
 * - Conos de faros nocturnos, luces de freno LED reactivas, luces blancas de reversa
 *   y siluetas holográficas translúcidas para el Auto Fantasma
 */

import { computeAckermann, rearAxleToBodyCenter } from '../data/parkingChallenges.js';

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
    if (h.includes('hilux') || h.includes('ranger') || h.includes('l200') || h.includes('pickup') || h.includes('ram')) {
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
  if (hint.includes('hilux') || hint.includes('ranger') || hint.includes('l200') || hint.includes('pickup') || hint.includes('ram')) {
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

  // Draw base car desaturated/holographic + color screen tint clipped to car's exact alpha mask
  octx.drawImage(loaded.img, 0, 0, off.width, off.height);
  octx.globalCompositeOperation = 'source-atop';
  octx.fillStyle = tintColor;
  octx.fillRect(0, 0, off.width, off.height);
  octx.globalCompositeOperation = 'source-over';

  tintCanvasCache.set(cacheKey, off);
  return off;
}

/**
 * Dibuja el vehículo jugable a escala real 1:1 con ruedas Ackermann dinámicas,
 * carrocería ilustrada fiel al modelo original y luces reactivas.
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
  },
) {
  const ack = computeAckermann(sim.steerDeg || 0, vehicle);
  const spriteKey = resolveCarSpriteKey(vehicle, vehicleNameHint);
  const loaded = getLoadedSprite(spriteKey);
  const mirrorRatio = loaded.meta.mirrorRatio || 1.12;
  const angle = visTheta != null ? visTheta : sim.theta;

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

  // 1. Haces de faros delanteros (doble cono realista alineado con ópticas izquierda y derecha)
  if (showHeadlights) {
    const beamLen = scale * headlightRangeM;
    const beamGrad = ctx.createLinearGradient(frontX - 2, 0, frontX + beamLen, 0);
    beamGrad.addColorStop(0, 'rgba(255, 245, 192, 0.30)');
    beamGrad.addColorStop(1, 'rgba(255, 245, 192, 0)');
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

  // 3. Las 4 ruedas físicas (las delanteras asoman bajo el guardabarros al girar con Ackermann real!)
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

    // Brillo sutil de llanta / surco cuando asoma girada
    ctx.strokeStyle = 'rgba(180, 194, 218, 0.28)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-wheelL * 0.3, 0);
    ctx.lineTo(wheelL * 0.3, 0);
    ctx.stroke();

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

  // 4. Carrocería ilustrada de alta fidelidad (o fallback esculpido instantáneo en el primer frame)
  if (loaded.ready && loaded.img) {
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    const drawH = halfW * 2 * mirrorRatio;
    ctx.drawImage(loaded.img, rearX, -drawH / 2, totalL, drawH);
    ctx.imageSmoothingEnabled = prevSmooth;
  } else {
    const grad = ctx.createLinearGradient(rearX, -halfW, frontX, halfW);
    grad.addColorStop(0, vehicle.bodyDark || '#303846');
    grad.addColorStop(0.5, vehicle.bodyColor || '#C22520');
    grad.addColorStop(1, vehicle.bodyHighlight || '#E3453E');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#090B10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(rearX, -halfW, totalL, halfW * 2, 9);
    ctx.fill();
    ctx.stroke();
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
    // Tercera luz de freno central elevada
    ctx.fillRect(rearX + totalL * 0.14, -halfW * 0.18, 2.2, halfW * 0.36);
    ctx.restore();
  }

  if (sim.gear === 'R') {
    ctx.save();
    // Cono corto blanco de iluminación marcha atrás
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

  // 6. Punto sutil de pivote del eje trasero (útil como referencia didáctica sin tapar el techo)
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
    ctx.roundRect(rearX - 6 - pulse * 4, -halfW - 6 - pulse * 4, totalL + 12 + pulse * 8, halfW * 2 + 12 + pulse * 8, 13);
    ctx.stroke();
    ctx.restore();
  }

  // Ruedas translúcidas del fantasma mostrando el ángulo exacto de dirección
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

  // Silueta holográfica de la carrocería real + borde punteado luminoso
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

  // Indicador frontal o de reversa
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

  // Sombra de estacionado
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 2.5, -h / 2 + 3.5, w, h, 8);
  ctx.fill();

  if (loaded.ready && loaded.img) {
    const drawH = h * mirrorRatio;
    ctx.drawImage(loaded.img, -w / 2, -drawH / 2, w, drawH);
    // Sutil velo nocturno del 14% para diferenciar autos estacionados apagados del auto encendido del jugador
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
