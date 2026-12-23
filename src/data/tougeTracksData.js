/**
 * PAR MOTOR — ACADEMIA DE PILOTO & LICENCIAS TOUGE (#1, #2, #6)
 *
 * 8 circuitos a escala métrica real organizados en 3 Licencias (B · A · S) con:
 * - Topografía longitudinal real: elevación (m), pendientes de subida (+%) y bajada (-%), y crestas.
 * - Peralte transversal (camber °) positivo y contraperalte.
 * - Cálculo físico de Línea Ideal Dinámica Tricolor (perfil de velocidad máxima hacia atrás
 *   integrando adherencia μ, radio de curvatura real de la trazada, peralte y gravedad g·sin(θ)).
 * - Generador determinístico de Sombra Fantasma Pro del Maestro Kenji con selección de marchas.
 */

const G = 9.81;

export const LICENSE_TIERS = [
  {
    id: 'B',
    code: 'LICENCIA B',
    title: 'Fundamentos & Trazada',
    color: '#4CD98B',
    desc: 'Domina el círculo de fricción, frenada en recta, vértices, cambios de apoyo en S y crestas suaves.',
  },
  {
    id: 'A',
    code: 'LICENCIA A',
    title: 'Montaña, Subidas & Freno Motor',
    color: '#4FD1FF',
    desc: 'Aprende a mantener el motor en zona de par trepando cuestas del +11% y a usar freno motor en bajadas del -10%.',
  },
  {
    id: 'S',
    code: 'LICENCIA S',
    title: 'Leyenda del Touge Nocturno',
    color: '#F2B824',
    desc: 'Tramos largos de 3 sectores combinando ascenso, cima ciega, descenso técnico de horquillas y asfalto frío.',
  },
];

function interpKeyframes(u, keyframes) {
  if (!keyframes || keyframes.length === 0) return 0;
  if (u <= keyframes[0][0]) return keyframes[0][1];
  const last = keyframes[keyframes.length - 1];
  if (u >= last[0]) return last[1];
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (u >= a[0] && u <= b[0]) {
      const local = (u - a[0]) / Math.max(1e-5, b[0] - a[0]);
      const smooth = local * local * (3 - 2 * local);
      return a[1] + (b[1] - a[1]) * smooth;
    }
  }
  return last[1];
}

function sampleCatmullRom(ctrlPts, samplesPerSeg = 22) {
  const pts = [];
  const n = ctrlPts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = ctrlPts[Math.max(0, i - 1)];
    const p1 = ctrlPts[i];
    const p2 = ctrlPts[i + 1];
    const p3 = ctrlPts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < samplesPerSeg; s++) {
      const t = s / samplesPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      pts.push({ x, y });
    }
  }
  const last = ctrlPts[n - 1];
  pts.push({ x: last[0], y: last[1] });

  let dist = 0;
  return pts.map((p, idx) => {
    if (idx > 0) dist += Math.hypot(p.x - pts[idx - 1].x, p.y - pts[idx - 1].y);
    const prev = pts[Math.max(0, idx - 1)];
    const next = pts[Math.min(pts.length - 1, idx + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    return {
      x: p.x,
      y: p.y,
      tx,
      ty,
      nx: -ty, // vector normal hacia el borde derecho
      ny: tx,
      angle: Math.atan2(ty, tx),
      dist,
    };
  });
}

function buildTougeTrack(config) {
  const spineRaw = sampleCatmullRom(config.controlPoints, config.samplesPerSeg || 22);
  const totalDist = spineRaw[spineRaw.length - 1].dist || 1;
  const halfW = config.roadWidth / 2;

  // Enrich spine with elevation (m), camber (deg), and idealLine point
  const idealLine = [];
  const spine = spineRaw.map((p) => {
    const u = p.dist / totalDist;
    const elevM = interpKeyframes(u, config.elevationKeyframes || [[0, 0], [1, 0]]);
    const camberDeg = interpKeyframes(u, config.camberKeyframes || [[0, 0], [1, 0]]);
    const latNorm = interpKeyframes(u, config.idealOffsets);
    const maxLat = halfW - 1.35;
    idealLine.push({
      x: p.x + p.nx * (latNorm * maxLat),
      y: p.y + p.ny * (latNorm * maxLat),
      latNorm,
    });
    return {
      ...p,
      u,
      elevM,
      camberDeg,
      gradePct: 0,
      vertCurv: 0,
    };
  });

  // Compute longitudinal grade (%) = (dz / ds) * 100 and vertical crest curvature
  let maxGradePct = 0;
  let minGradePct = 0;
  let minElevM = Infinity;
  let maxElevM = -Infinity;

  for (let i = 0; i < spine.length; i++) {
    const i0 = Math.max(0, i - 3);
    const i1 = Math.min(spine.length - 1, i + 3);
    const ds = Math.max(0.5, spine[i1].dist - spine[i0].dist);
    const dz = spine[i1].elevM - spine[i0].elevM;
    const gradePct = Math.max(-16, Math.min(16, (dz / ds) * 100));
    spine[i].gradePct = Number(gradePct.toFixed(1));
    if (gradePct > maxGradePct) maxGradePct = gradePct;
    if (gradePct < minGradePct) minGradePct = gradePct;
    if (spine[i].elevM < minElevM) minElevM = spine[i].elevM;
    if (spine[i].elevM > maxElevM) maxElevM = spine[i].elevM;
  }

  // Vertical curvature (negative = crest unloading tires!)
  for (let i = 0; i < spine.length; i++) {
    const i0 = Math.max(0, i - 4);
    const i1 = Math.min(spine.length - 1, i + 4);
    const ds = Math.max(1.0, spine[i1].dist - spine[i0].dist);
    const dg = (spine[i1].gradePct - spine[i0].gradePct) / 100;
    spine[i].vertCurv = dg / ds; // < 0 on crest!
  }

  // Compute geometric curvature kappa (1/R) along the IDEAL RACING LINE
  let idealDist = 0;
  for (let i = 0; i < idealLine.length; i++) {
    if (i > 0) {
      idealDist += Math.hypot(idealLine[i].x - idealLine[i - 1].x, idealLine[i].y - idealLine[i - 1].y);
    }
    idealLine[i].dist = idealDist;
  }

  for (let i = 0; i < idealLine.length; i++) {
    const prev = idealLine[Math.max(0, i - 3)];
    const curr = idealLine[i];
    const next = idealLine[Math.min(idealLine.length - 1, i + 3)];
    const a1 = Math.atan2(curr.y - prev.y, curr.x - prev.x);
    const a2 = Math.atan2(next.y - curr.y, next.x - curr.x);
    let dAng = a2 - a1;
    while (dAng > Math.PI) dAng -= Math.PI * 2;
    while (dAng < -Math.PI) dAng += Math.PI * 2;
    const ds = Math.max(0.8, Math.hypot(next.x - prev.x, next.y - prev.y));
    idealLine[i].angle = Math.atan2(next.y - prev.y, next.x - prev.x);
    idealLine[i].curvature = dAng / ds;
  }

  // Smooth curvature slightly to avoid numerical spikes at spline knots
  const rawCurv = idealLine.map((p) => p.curvature);
  for (let i = 0; i < idealLine.length; i++) {
    let sum = 0;
    let cnt = 0;
    for (let k = -3; k <= 3; k++) {
      const idx = Math.max(0, Math.min(idealLine.length - 1, i + k));
      sum += rawCurv[idx];
      cnt++;
    }
    idealLine[i].curvature = sum / cnt;
  }

  const leftEdge = spine.map((p) => ({ x: p.x - p.nx * halfW, y: p.y - p.ny * halfW }));
  const rightEdge = spine.map((p) => ({ x: p.x + p.nx * halfW, y: p.y + p.ny * halfW }));

  const apexes = (config.apexDefs || []).map((a) => {
    const idx = Math.min(spine.length - 1, Math.max(0, Math.round(a.u * (spine.length - 1))));
    const p = spine[idx];
    const targetLat = a.side * (halfW - 1.65);
    return {
      ...a,
      x: p.x + p.nx * targetLat,
      y: p.y + p.ny * targetLat,
      spineIdx: idx,
      radius: a.radius || 2.8,
    };
  });

  const sectorSplits = config.sectorSplits || [0.34, 0.68];
  const sectors = sectorSplits.map((u, sIdx) => {
    const idx = Math.min(spine.length - 8, Math.max(6, Math.round(u * (spine.length - 1))));
    const p = spine[idx];
    return {
      id: `S${sIdx + 1}`,
      label: `SECTOR ${sIdx + 1}`,
      u,
      spineIdx: idx,
      x: p.x,
      y: p.y,
      angle: p.angle,
      nx: p.nx,
      ny: p.ny,
      halfW,
    };
  });

  const startPt = spine[Math.min(spine.length - 1, 4)];
  const finishIdx = spine.length - 6;
  const finishPt = spine[finishIdx];

  // Auto-compute generous bounding box
  let maxX = config.worldW || 0;
  let maxY = config.worldH || 0;
  spine.forEach((p) => {
    if (p.x + halfW + 16 > maxX) maxX = Math.ceil(p.x + halfW + 16);
    if (p.y + halfW + 16 > maxY) maxY = Math.ceil(p.y + halfW + 16);
  });

  return {
    ...config,
    isDriftTrack: Boolean(config.isDriftTrack),
    driftZones: config.driftZones || [],
    targetDriftPts: config.targetDriftPts || null,
    worldW: maxX,
    worldH: maxY,
    spine,
    leftEdge,
    rightEdge,
    idealLine,
    apexes,
    sectors,
    totalDist: Math.round(totalDist),
    slopeSummary:
      Math.abs(maxGradePct) < 1 && Math.abs(minGradePct) < 1
        ? 'Plano 0%'
        : `+${Math.round(maxGradePct)}% / ${Math.round(minGradePct)}%`,
    elevGainM: Math.round(maxElevM - minElevM),
    minElevM: Number(minElevM.toFixed(1)),
    maxElevM: Number(maxElevM.toFixed(1)),
    start: {
      cx: startPt.x,
      cy: startPt.y,
      theta: startPt.angle,
    },
    finish: {
      x: finishPt.x,
      y: finishPt.y,
      angle: finishPt.angle,
      nx: finishPt.nx,
      ny: finishPt.ny,
      halfW,
      spineIdx: finishIdx,
    },
  };
}

export const TOUGE_TRACKS = [
  // ==================== LICENCIA B: FUNDAMENTOS ====================
  buildTougeTrack({
    id: 'b1-curva-escuela',
    license: 'B',
    number: 'B-1',
    shortTitle: 'Vértice & Salida en Subida',
    title: 'B-1 · Exterior → Ápice → Salida en Rampa (+5%)',
    environment: 'day_circuit',
    roadWidth: 10.2,
    cashReward: 90,
    targetTimesSec: { gold: 12.2, silver: 14.0, bronze: 16.8 },
    controlPoints: [
      [18, 128],
      [18, 96],
      [19, 64],
      [24, 38],
      [42, 24],
      [74, 22],
      [112, 22],
      [152, 22],
    ],
    elevationKeyframes: [
      [0.0, 0],
      [0.45, 0.5],
      [0.75, 4.2],
      [1.0, 7.6],
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.46, 3.0],
      [0.72, 0],
    ],
    idealOffsets: [
      [0.0, -0.76],
      [0.26, -0.82],
      [0.47, 0.84],
      [0.68, -0.76],
      [1.0, -0.2],
    ],
    apexDefs: [{ id: 'b1-ap1', label: 'ÁPICE 1', u: 0.47, side: 1 }],
    hint: 'Abre bien a la izquierda, frena en línea RECTA antes del giro, toca el ápice derecho y usa 2ª o 3ª para coronar la subida del +5% a fondo.',
    physicsLesson: 'Frenar recto carga peso delante; al salir en subida (+5%) el peso migra atrás, así que endereza el volante progresivamente al dar gas.',
  }),

  buildTougeTrack({
    id: 'b2-eses-cresta',
    license: 'B',
    number: 'B-2',
    shortTitle: 'Eses con Cresta Ciega',
    title: 'B-2 · Eses de Transferencia & Cambio de Rasante (+6% → -5%)',
    environment: 'day_circuit',
    roadWidth: 9.8,
    cashReward: 110,
    targetTimesSec: { gold: 16.2, silver: 18.4, bronze: 21.5 },
    controlPoints: [
      [18, 86],
      [48, 84],
      [76, 70],
      [98, 42],
      [126, 34],
      [152, 54],
      [176, 82],
      [206, 86],
      [238, 72],
    ],
    elevationKeyframes: [
      [0.0, 0],
      [0.28, 3.0],
      [0.52, 8.2], // Cresta en plena transición de la S!
      [0.82, 2.5],
      [1.0, 0.5],
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.34, 2.0],
      [0.66, 2.5],
      [1.0, 0],
    ],
    idealOffsets: [
      [0.0, 0.65],
      [0.18, 0.78],
      [0.35, -0.82],
      [0.52, 0.0],
      [0.68, 0.82],
      [0.86, -0.74],
      [1.0, 0.1],
    ],
    apexDefs: [
      { id: 'b2-ap1', label: 'VÉRTICE IZQ', u: 0.35, side: -1 },
      { id: 'b2-ap2', label: 'VÉRTICE DER', u: 0.68, side: 1 },
    ],
    hint: 'Justo en el cambio de dirección entre ambos vértices hay una CRESTA: el auto se aliviana por un instante. Sé sedoso con el volante en la cima.',
    physicsLesson: 'Al coronar una cresta (curvatura vertical negativa), la fuerza normal Fz cae momentáneamente: un volantazo brusco en el aire rompe la adherencia.',
  }),

  buildTougeTrack({
    id: 'b3-radio-decreciente',
    license: 'B',
    number: 'B-3',
    shortTitle: 'Curva que se Cierra',
    title: 'B-3 · Trampa de Radio Decreciente & Trail-Braking (-4% → +6%)',
    environment: 'day_circuit',
    roadWidth: 9.8,
    cashReward: 125,
    targetTimesSec: { gold: 17.6, silver: 20.0, bronze: 23.5 },
    controlPoints: [
      [20, 32],
      [62, 30],
      [106, 32],
      [146, 46],
      [172, 74],
      [170, 106],
      [144, 122],
      [104, 122],
      [56, 120],
    ],
    elevationKeyframes: [
      [0.0, 8.0],
      [0.38, 3.5], // entra bajando suave
      [0.68, 1.8], // fondo de la horquilla que se cierra
      [1.0, 7.2], // sale trepando
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.55, 3.5],
      [1.0, 0],
    ],
    idealOffsets: [
      [0.0, -0.7],
      [0.28, -0.78],
      [0.46, -0.45], // mantente abierto en la entrada rápida!
      [0.66, 0.85], // ápice tardío cuando la curva se cierra
      [0.84, -0.76],
      [1.0, -0.15],
    ],
    apexDefs: [
      { id: 'b3-ap1', label: 'ENTRADA ABIERTA', u: 0.42, side: -0.35, radius: 3.1 },
      { id: 'b3-ap2', label: 'ÁPICE TARDÍO', u: 0.66, side: 1 },
    ],
    hint: 'La curva empieza amplia en bajada (-4%) y se cierra de golpe al fondo: acaricia el freno entrando (trail-braking), sacrifica la entrada y clava el ápice tardío.',
    physicsLesson: 'El trail-braking mantiene carga sobre las ruedas directrices mientras el radio se achica, ayudando a rotar el chasis hacia el ápice tardío.',
  }),

  // ==================== LICENCIA A: MONTAÑA & PENDIENTES ====================
  buildTougeTrack({
    id: 'a1-ascenso-mirador',
    license: 'A',
    number: 'A-1',
    shortTitle: 'Ascenso del Mirador (+11%)',
    title: 'A-1 · Cuesta del Mirador · Zona de Par en Subida (+8% a +11%)',
    environment: 'sunset_mountain',
    roadWidth: 9.6,
    cashReward: 150,
    targetTimesSec: { gold: 21.6, silver: 24.4, bronze: 28.2 },
    controlPoints: [
      [22, 162],
      [66, 160],
      [108, 152],
      [134, 128],
      [126, 98],
      [92, 86],
      [58, 74],
      [50, 46],
      [78, 26],
      [124, 24],
      [174, 24],
    ],
    elevationKeyframes: [
      [0.0, 0],
      [0.25, 7.5],
      [0.55, 20.5],
      [0.82, 33.0],
      [1.0, 39.5],
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.36, 4.0],
      [0.7, 4.0],
      [1.0, 0],
    ],
    idealOffsets: [
      [0.0, 0.72],
      [0.22, 0.8],
      [0.37, -0.84], // Horquilla 1 izquierda
      [0.53, -0.72],
      [0.71, 0.84], // Horquilla 2 derecha
      [0.87, -0.74],
      [1.0, 0.0],
    ],
    apexDefs: [
      { id: 'a1-ap1', label: 'HORQUILLA 1 (+10%)', u: 0.37, side: -1 },
      { id: 'a1-ap2', label: 'HORQUILLA 2 (+11%)', u: 0.71, side: 1 },
    ],
    hint: '¡Subida brava de casi 40 m de desnivel! En subida puedes frenar más tarde, pero DEBES rebajar a 2ª en cada horquilla: si sales en 3ª/4ª baja de vueltas, el motor se muere.',
    physicsLesson: 'Cuesta arriba (+11%), la gravedad g·sin(θ) te ayuda a frenar en pocos metros, pero exige mantener el motor entre 3.800 y 6.000 RPM para vencer la pendiente.',
  }),

  buildTougeTrack({
    id: 'a2-descenso-frenos',
    license: 'A',
    number: 'A-2',
    shortTitle: 'Descenso Freno Motor (-10%)',
    title: 'A-2 · Bajada de los Frenos Rojos · Freno Motor & Gestión Térmica (-10%)',
    environment: 'sunset_mountain',
    roadWidth: 9.6,
    cashReward: 165,
    targetTimesSec: { gold: 22.0, silver: 25.0, bronze: 29.0 },
    controlPoints: [
      [24, 24],
      [82, 24],
      [136, 28],
      [164, 52],
      [152, 82],
      [108, 92],
      [70, 102],
      [56, 130],
      [82, 156],
      [136, 160],
      [194, 158],
    ],
    elevationKeyframes: [
      [0.0, 42.0],
      [0.28, 31.0],
      [0.58, 17.0],
      [0.85, 5.0],
      [1.0, 0.0],
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.35, 3.0],
      [0.7, 2.5],
      [1.0, 0],
    ],
    idealOffsets: [
      [0.0, -0.74],
      [0.2, -0.82],
      [0.36, 0.84], // Horquilla 1 derecha en bajada
      [0.54, 0.72],
      [0.71, -0.84], // Horquilla 2 izquierda en bajada
      [0.88, 0.74],
      [1.0, 0.0],
    ],
    apexDefs: [
      { id: 'a2-ap1', label: 'FRENADA TEMPRANA', u: 0.36, side: 1 },
      { id: 'a2-ap2', label: 'ÁPICE BAJADA', u: 0.71, side: -1 },
    ],
    hint: '¡En bajada (-10%) la gravedad te empuja contra el guardarraíl! Frena ANTES (mira la Línea Ideal ponerse roja temprano) y baja a 2ª/3ª para que el FRENO MOTOR enfríe tus discos.',
    physicsLesson: 'En descenso la desaceleración neta se reduce en g·sin(θ) (~1 m/s² menos) y toda la energía potencial m·g·Δh se convierte en calor en los discos si no retienes con caja.',
  }),

  buildTougeTrack({
    id: 'a3-canon-peraltado',
    license: 'A',
    number: 'A-3',
    shortTitle: 'Cañón Peraltado (+7° / -3°)',
    title: 'A-3 · Cañón de los Vientos · Peralte a Favor vs. Contraperalte',
    environment: 'sunset_mountain',
    roadWidth: 9.8,
    cashReward: 180,
    targetTimesSec: { gold: 24.8, silver: 27.8, bronze: 32.0 },
    controlPoints: [
      [22, 118],
      [68, 116],
      [112, 98],
      [142, 62],
      [178, 34],
      [218, 42],
      [236, 78],
      [216, 116],
      [176, 134],
      [142, 162],
      [170, 188],
      [224, 190],
    ],
    elevationKeyframes: [
      [0.0, 6],
      [0.36, 18],
      [0.64, 14],
      [0.86, 6],
      [1.0, 4],
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.24, 6.5], // Curvón peraltado rápido!
      [0.54, 7.5], // Horquilla peraltada tipo bowl
      [0.8, -3.5], // ¡Cuidado: contraperalte traicionero al final!
      [1.0, 0],
    ],
    idealOffsets: [
      [0.0, 0.65],
      [0.22, -0.78],
      [0.4, -0.76],
      [0.55, 0.84],
      [0.7, -0.68],
      [0.83, -0.82],
      [0.95, 0.65],
      [1.0, 0.1],
    ],
    apexDefs: [
      { id: 'a3-ap1', label: 'PERALTE +7°', u: 0.24, side: -1 },
      { id: 'a3-ap2', label: 'BOWL DERECHO', u: 0.55, side: 1 },
      { id: 'a3-ap3', label: '⚠ CONTRAPERALTE', u: 0.83, side: -1 },
    ],
    hint: 'Las dos primeras curvas tienen peralte positivo (+7°) que te sostiene adentro a gran velocidad, ¡pero la última curva cae hacia afuera (-3.5° contraperalte): respétala!',
    physicsLesson: 'El peralte positivo suma g·sin(φ) a favor del giro; el contraperalte la resta, haciendo que el auto escupa la trompa o la cola con mucha menos velocidad.',
  }),

  // ==================== LICENCIA S: LEYENDA DEL TOUGE ====================
  buildTougeTrack({
    id: 's1-paso-cordillera',
    license: 'S',
    number: 'S-1',
    shortTitle: 'Paso Cordillera (Cumbre + Bajada)',
    title: 'S-1 · Gran Paso de la Cordillera · Subida +11% → Cumbre → Descenso -11%',
    environment: 'night_touge',
    roadWidth: 9.4,
    samplesPerSeg: 20,
    cashReward: 240,
    targetTimesSec: { gold: 34.2, silver: 38.0, bronze: 43.5 },
    controlPoints: [
      [22, 210],
      [74, 208],
      [118, 192],
      [136, 160],
      [112, 132],
      [70, 122],
      [54, 92],
      [82, 64],
      [134, 58],
      [186, 52],
      [224, 30],
      [264, 42],
      [274, 78],
      [240, 104],
      [204, 122],
      [198, 156],
      [230, 182],
      [282, 186],
      [332, 184],
    ],
    elevationKeyframes: [
      [0.0, 0],
      [0.24, 16],
      [0.48, 34],
      [0.58, 38], // Cumbre del paso!
      [0.78, 19],
      [0.94, 4],
      [1.0, 0],
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.2, 4.0],
      [0.4, 3.5],
      [0.58, -1.5],
      [0.72, 4.5],
      [0.88, 3.5],
      [1.0, 0],
    ],
    idealOffsets: [
      [0.0, 0.72],
      [0.14, 0.8],
      [0.23, -0.84], // H1 subida izq
      [0.34, -0.74],
      [0.43, 0.84], // H2 subida der
      [0.54, -0.6],
      [0.64, 0.84], // Cumbre der
      [0.75, 0.74],
      [0.85, -0.84], // H4 bajada izq
      [0.95, 0.7],
      [1.0, 0.0],
    ],
    apexDefs: [
      { id: 's1-ap1', label: 'SUBIDA H1', u: 0.23, side: -1 },
      { id: 's1-ap2', label: 'SUBIDA H2', u: 0.43, side: 1 },
      { id: 's1-ap3', label: 'CUMBRE', u: 0.64, side: 1 },
      { id: 's1-ap4', label: 'BAJADA FINAL', u: 0.85, side: -1 },
    ],
    hint: 'El examen completo de piloto: S1 es ascenso puro de motor, S2 corona la cumbre ciega a 38 m de altura y S3 se desploma al -11% exigiendo freno motor y nervios de acero.',
    physicsLesson: 'Un piloto completo cambia su chip mental en la cumbre: agresivo con el gas y tardío con el freno subiendo; anticipado, frío y apoyado en freno motor bajando.',
  }),

  buildTougeTrack({
    id: 's2-touge-rocio-nocturno',
    license: 'S',
    number: 'S-2',
    shortTitle: 'Descenso Nocturno Húmedo',
    title: 'S-2 · Cinco Horquillas de Medianoche · Rocío Frío (μ×0.88) & Bajada -9%',
    environment: 'night_wet_touge',
    surfaceMuMul: 0.88,
    roadWidth: 9.2,
    samplesPerSeg: 20,
    cashReward: 280,
    targetTimesSec: { gold: 33.8, silver: 37.8, bronze: 43.5 },
    controlPoints: [
      [26, 30],
      [88, 28],
      [134, 42],
      [142, 72],
      [104, 88],
      [64, 98],
      [52, 128],
      [88, 146],
      [138, 152],
      [172, 174],
      [158, 204],
      [112, 214],
      [88, 238],
      [122, 260],
      [182, 262],
      [244, 258],
    ],
    elevationKeyframes: [
      [0.0, 48],
      [0.25, 36],
      [0.5, 24],
      [0.75, 11],
      [1.0, 0],
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.2, 3.0],
      [0.42, 3.5],
      [0.66, 3.0],
      [0.84, 4.0],
      [1.0, 0],
    ],
    idealOffsets: [
      [0.0, -0.74],
      [0.14, -0.82],
      [0.22, 0.85], // H1 der
      [0.34, 0.76],
      [0.44, -0.85], // H2 izq
      [0.56, -0.76],
      [0.67, 0.85], // H3 der
      [0.78, 0.74],
      [0.86, -0.85], // H4 izq
      [0.95, 0.7],
      [1.0, 0.0],
    ],
    apexDefs: [
      { id: 's2-ap1', label: 'HORQUILLA 1', u: 0.22, side: 1 },
      { id: 's2-ap2', label: 'HORQUILLA 2', u: 0.44, side: -1 },
      { id: 's2-ap3', label: 'HORQUILLA 3', u: 0.67, side: 1 },
      { id: 's2-ap4', label: 'HORQUILLA 4', u: 0.86, side: -1 },
    ],
    hint: '48 metros de caída continua enlazando 4 horquillas con rocío nocturno frío (12% menos agarre). Quien frena suave, usa 2ª/3ª y acaricia el volante como si llevara un vaso de agua, vuela.',
    physicsLesson: 'Con asfalto frío/húmedo el círculo de fricción se encoge: dividir claramente frenada recta, rotación con freno motor y aceleración progresiva evita perder segundos derrapando.',
  }),
];

// ==================== ESCUELA DE DERRAPE (DRIFT DOJO · 3 CIRCUITOS ANCHOS) ====================
export const DRIFT_TRACKS = [
  buildTougeTrack({
    id: 'd1-horquilla-mano',
    isDriftTrack: true,
    license: 'D',
    number: 'D-1',
    shortTitle: 'Iniciación Freno de Mano',
    title: 'D-1 · Dojo Freno de Mano · Tirón (Espacio) → Contravolante → Gas',
    environment: 'night_touge',
    roadWidth: 13.6,
    cashReward: 130,
    targetTimesSec: { gold: 24.0, silver: 28.0, bronze: 35.0 },
    targetDriftPts: { gold: 1100, silver: 650, bronze: 320 },
    controlPoints: [
      [24, 150],
      [70, 148],
      [116, 142],
      [146, 114],
      [142, 74],
      [106, 52],
      [58, 50],
      [20, 50],
    ],
    elevationKeyframes: [
      [0.0, 6],
      [0.5, 3],
      [1.0, 2],
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.52, 4.0],
      [1.0, 0],
    ],
    idealOffsets: [
      [0.0, 0.68],
      [0.28, 0.78],
      [0.52, -0.78],
      [0.78, 0.68],
      [1.0, 0.1],
    ],
    driftZones: [
      { uStart: 0.24, uEnd: 0.35, kind: 'ebrake', label: '1. GIRA + TOQUE MANO (ESPACIO)' },
      { uStart: 0.38, uEnd: 0.74, kind: 'slide', label: '2. CONTRAVOLANTE + DOSIFICA GAS' },
    ],
    apexDefs: [{ id: 'd1-clip', label: 'CLIPPING POINT', u: 0.52, side: -1, radius: 3.4 }],
    hint: 'Entra en 2ª por fuera (~55–68 km/h). En la franja VIOLETA gira hacia adentro y da un toque corto a ESPACIO (Freno de Mano): cuando la cola abra, haz CONTRAVOLANTE y mantén GAS en 2ª.',
    physicsLesson: 'El freno de mano bloquea solo el eje trasero rompiendo su fricción estática; en un RWD, el acelerador mantiene las ruedas traseras deslizando mientras las delanteras guían la trayectoria.',
  }),

  buildTougeTrack({
    id: 'd2-pendulo-eses',
    isDriftTrack: true,
    license: 'D',
    number: 'D-2',
    shortTitle: 'Péndulo en S (Transición)',
    title: 'D-2 · Enlace de Derrapes en S · Efecto Péndulo & Contravolante',
    environment: 'sunset_mountain',
    roadWidth: 13.2,
    cashReward: 170,
    targetTimesSec: { gold: 28.0, silver: 33.0, bronze: 40.0 },
    targetDriftPts: { gold: 1950, silver: 1200, bronze: 600 },
    controlPoints: [
      [20, 120],
      [62, 118],
      [98, 96],
      [122, 54],
      [162, 42],
      [198, 72],
      [226, 116],
      [268, 122],
      [308, 116],
    ],
    elevationKeyframes: [
      [0.0, 10],
      [0.48, 13],
      [1.0, 4],
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.32, 3.5],
      [0.68, 3.5],
      [1.0, 0],
    ],
    idealOffsets: [
      [0.0, 0.65],
      [0.18, 0.76],
      [0.34, -0.78],
      [0.51, 0.0],
      [0.68, 0.78],
      [0.88, -0.68],
      [1.0, 0.0],
    ],
    driftZones: [
      { uStart: 0.14, uEnd: 0.23, kind: 'ebrake', label: 'INICIA MANO (ESPACIO)' },
      { uStart: 0.45, uEnd: 0.56, kind: 'transition', label: 'SUELTA GAS → PÉNDULO AL OTRO LADO' },
    ],
    apexDefs: [
      { id: 'd2-clip1', label: 'CLIP IZQ', u: 0.34, side: -1, radius: 3.4 },
      { id: 'd2-clip2', label: 'CLIP DER', u: 0.68, side: 1, radius: 3.4 },
    ],
    hint: 'Inicia el primer derrape con Freno de Mano; al llegar al centro de la S alivia un instante el gas para que la inercia látigo (péndulo) cruce la cola hacia el segundo vértice y vuelve a dar gas.',
    physicsLesson: 'La energía elástica acumulada en neumáticos y suspensión al terminar un derrape lanza la cola hacia el lado opuesto (Scandinavian Flick / Manji) sin siquiera volver a tocar el freno de mano.',
  }),

  buildTougeTrack({
    id: 'd3-touge-drift-attack',
    isDriftTrack: true,
    license: 'D',
    number: 'D-3',
    shortTitle: 'Descenso Drift Attack (-9%)',
    title: 'D-3 · Descenso Nocturno Drift Attack · 3 Horquillas Encadenadas (-9%)',
    environment: 'night_touge',
    roadWidth: 12.6,
    cashReward: 250,
    targetTimesSec: { gold: 38.0, silver: 44.0, bronze: 52.0 },
    targetDriftPts: { gold: 3100, silver: 1950, bronze: 950 },
    controlPoints: [
      [24, 30],
      [88, 28],
      [138, 46],
      [142, 86],
      [96, 104],
      [54, 118],
      [48, 158],
      [92, 178],
      [148, 186],
      [182, 214],
      [164, 250],
      [112, 258],
      [56, 256],
    ],
    elevationKeyframes: [
      [0.0, 36],
      [0.35, 24],
      [0.7, 11],
      [1.0, 0],
    ],
    camberKeyframes: [
      [0.0, 0],
      [0.24, 4.0],
      [0.54, 4.0],
      [0.84, 4.0],
      [1.0, 0],
    ],
    idealOffsets: [
      [0.0, -0.72],
      [0.24, 0.8],
      [0.4, 0.72],
      [0.54, -0.8],
      [0.7, -0.72],
      [0.84, 0.8],
      [1.0, -0.2],
    ],
    driftZones: [
      { uStart: 0.13, uEnd: 0.2, kind: 'ebrake', label: 'TIRÓN H1' },
      { uStart: 0.43, uEnd: 0.5, kind: 'ebrake', label: 'TIRÓN H2' },
      { uStart: 0.72, uEnd: 0.79, kind: 'ebrake', label: 'TIRÓN H3' },
    ],
    apexDefs: [
      { id: 'd3-c1', label: 'CLIPPING 1', u: 0.24, side: 1, radius: 3.3 },
      { id: 'd3-c2', label: 'CLIPPING 2', u: 0.54, side: -1, radius: 3.3 },
      { id: 'd3-c3', label: 'CLIPPING 3', u: 0.84, side: 1, radius: 3.3 },
    ],
    hint: '¡El examen estilo Takumi! En bajada (-9%) la cola ya viene liviana: un toque corto de Freno de Mano (Espacio) en 2ª o 3ª basta para poner el auto a 35° rozando cada Clipping Point.',
    physicsLesson: 'Cuesta abajo el eje trasero tiene menos carga vertical Fz: requiere la mitad de freno de mano para iniciar la rotación y contravolante temprano para no trompear.',
  }),
];

/**
 * Calcula el perfil de velocidad máxima admisible a lo largo de la Línea Ideal
 * para el auto actual, su adherencia efectiva, el peralte y la pendiente longitudinal.
 * Esto alimenta en vivo la Línea Ideal Dinámica Tricolor (Verde / Amarillo / Rojo).
 */
export function computeDynamicIdealProfile(track, carSpec, extraMuMul = 1.0) {
  const n = track.idealLine.length;
  const trackMuMul = track.surfaceMuMul || 1.0;
  const muEff = (carSpec?.mu || 0.93) * trackMuMul * extraMuMul;
  const baseBrake = (carSpec?.brakeDecel || 8.6) * trackMuMul * extraMuMul;
  const topCarMs = ((carSpec?.gearMaxKmh?.[carSpec.gearMaxKmh.length - 1] || 185) / 3.6) * 0.98;

  const cornerMaxMs = new Array(n);
  const maxSpeedMs = new Array(n);
  const effBrakeAt = new Array(n);

  // 1. Local cornering speed limit from curvature, camber and crest unloading
  for (let i = 0; i < n; i++) {
    const sp = track.spine[i];
    const idPt = track.idealLine[i];
    const absK = Math.abs(idPt.curvature);
    const camberRad = ((sp.camberDeg || 0) * Math.PI) / 180;
    // Banked turn adds sin(camber) when turning toward bank, subtracts on off-camber
    const camberFactor = Math.max(0.55, muEff + Math.sin(camberRad) * 0.85);
    // Crest unloading penalty (controlled better by upgraded suspension)
    const crestPenalty =
      sp.vertCurv < -0.004 ? Math.max(0.76, 1 + sp.vertCurv * 16 * (1 - (carSpec?.crestStability || 0) * 0.5)) : 1.0;

    const aLatMax = camberFactor * G * crestPenalty * 0.92;
    const vCorner = absK < 0.0035 ? topCarMs : Math.min(topCarMs, Math.sqrt(aLatMax / absK));
    cornerMaxMs[i] = Math.max(5.5, vCorner);
    maxSpeedMs[i] = cornerMaxMs[i];

    const gradeRad = Math.atan((sp.gradePct || 0) / 100);
    // Uphill increases braking decel (+g*sin), downhill decreases braking decel (-g*sin)!
    effBrakeAt[i] = Math.max(2.4, baseBrake * 0.86 + G * Math.sin(gradeRad));
  }

  // 2. Backward pass: integrate braking distance considering real slope!
  for (let i = n - 2; i >= 0; i--) {
    const ds = Math.max(0.05, track.idealLine[i + 1].dist - track.idealLine[i].dist);
    const aBrake = (effBrakeAt[i] + effBrakeAt[i + 1]) * 0.5;
    const vAllow = Math.sqrt(maxSpeedMs[i + 1] * maxSpeedMs[i + 1] + 2 * aBrake * ds);
    if (vAllow < maxSpeedMs[i]) {
      maxSpeedMs[i] = vAllow;
    }
  }

  return {
    maxSpeedMs,
    cornerMaxMs,
    effBrakeAt,
    muEff,
  };
}

/**
 * Evalúa la posición del vehículo sobre el circuito usando búsqueda por ventana local
 * alrededor del último índice conocido para que JAMÁS salte entre ramas cercanas de una horquilla.
 */
export function evaluateTougePosition(x, y, track, hintSpineIdx = null) {
  const spine = track.spine;
  const n = spine.length;
  let bestIdx = 0;
  let bestDistSq = Infinity;

  if (hintSpineIdx != null && hintSpineIdx >= 0 && hintSpineIdx < n) {
    const win = 46;
    const lo = Math.max(0, hintSpineIdx - 22);
    const hi = Math.min(n - 1, hintSpineIdx + win);
    for (let i = lo; i <= hi; i++) {
      const dx = x - spine[i].x;
      const dy = y - spine[i].y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }
    // Fallback to global search only if player somehow teleported far away
    if (bestDistSq > (track.roadWidth * 2.4) ** 2) {
      bestDistSq = Infinity;
      for (let i = 0; i < n; i++) {
        const dx = x - spine[i].x;
        const dy = y - spine[i].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestIdx = i;
        }
      }
    }
  } else {
    for (let i = 0; i < n; i++) {
      const dx = x - spine[i].x;
      const dy = y - spine[i].y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = i;
      }
    }
  }

  const p = spine[bestIdx];
  const distCenter = Math.sqrt(bestDistSq);
  const halfW = track.roadWidth / 2;
  const offRoad = distCenter > halfW - 0.45;
  const idealPt = track.idealLine[bestIdx];
  const idealErrM = Math.hypot(x - idealPt.x, y - idealPt.y);

  // Signed lateral offset (+ right, - left)
  const signedLat = (x - p.x) * p.nx + (y - p.y) * p.ny;

  return {
    spineIdx: bestIdx,
    progress: bestIdx / Math.max(1, n - 1),
    distCenter,
    signedLat,
    offRoad,
    idealErrM,
    spinePt: p,
    idealPt,
  };
}

function pickOptimalGearForSpeed(speedKmh, carSpec) {
  const maxArr = carSpec.gearMaxKmh || [45, 78, 112, 148, 185];
  const labels = carSpec.gears || ['1', '2', '3', '4', '5'];
  for (let g = 0; g < maxArr.length; g++) {
    if (speedKmh <= maxArr[g] * 0.88) return labels[g];
  }
  return labels[labels.length - 1];
}

/**
 * Construye una vuelta Fantasma físicamente coherente del Maestro Kenji sobre la Línea Ideal,
 * integrando aceleración real en pendiente, frenada y selección óptima de marchas.
 */
export function buildKenjiGhostForTrack(track, carSpec, extraMuMul = 1.0, paceFactor = 0.96) {
  const prof = computeDynamicIdealProfile(track, carSpec, extraMuMul);
  const pts = track.idealLine;
  const n = pts.length;
  const vFwd = new Array(n);
  vFwd[0] = 2.5; // clean launch

  const baseAccel = (carSpec?.peakAccelMs2 || 5.4) * paceFactor;
  for (let i = 0; i < n - 1; i++) {
    const ds = Math.max(0.08, pts[i + 1].dist - pts[i].dist);
    const gradeRad = Math.atan((track.spine[i].gradePct || 0) / 100);
    // High-speed aero/gearing taper + gravity slope resistance
    const speedFrac = Math.min(0.92, vFwd[i] / 52);
    const netAccel = Math.max(0.65, baseAccel * (1 - speedFrac * 0.52) - G * Math.sin(gradeRad));
    const vNext = Math.sqrt(Math.max(4, vFwd[i] * vFwd[i] + 2 * netAccel * ds));
    vFwd[i + 1] = Math.min(prof.maxSpeedMs[i + 1] * paceFactor, vNext);
  }

  const frames = [];
  const sectorTimes = {};
  let t = 0;
  let lastSampleT = -1;
  const wb = carSpec?.wheelbase || 2.7;
  const centerOff = wb * 0.5;

  for (let i = 0; i < n; i++) {
    if (i > 0) {
      const ds = Math.max(0.05, pts[i].dist - pts[i - 1].dist);
      const vAvg = Math.max(2.0, (vFwd[i] + vFwd[i - 1]) * 0.5);
      t += ds / vAvg;
    }

    // Check sector splits
    for (let s = 0; s < track.sectors.length; s++) {
      const sec = track.sectors[s];
      if (sectorTimes[sec.id] == null && i >= sec.spineIdx) {
        sectorTimes[sec.id] = Number(t.toFixed(2));
      }
    }

    if (i === 0 || i === n - 1 || t - lastSampleT >= 0.1) {
      lastSampleT = t;
      const theta = pts[i].angle;
      // Convert body center on idealLine back to rear axle coordinates so drawGhostCar renders 1:1
      const rx = pts[i].x - Math.cos(theta) * centerOff;
      const ry = pts[i].y - Math.sin(theta) * centerOff;
      const steerRad = Math.atan(pts[i].curvature * wb);
      const steerDeg = Math.max(-36, Math.min(36, (steerRad * 180) / Math.PI));
      const speedKmh = vFwd[i] * 3.6;

      frames.push({
        t: Number(t.toFixed(2)),
        rx: Number(rx.toFixed(2)),
        ry: Number(ry.toFixed(2)),
        theta: Number(theta.toFixed(4)),
        steerDeg: Number(steerDeg.toFixed(1)),
        gear: pickOptimalGearForSpeed(speedKmh, carSpec),
        speed: Number(vFwd[i].toFixed(2)),
      });
    }
  }

  return {
    driverName: paceFactor >= 0.94 ? 'KENJI PRO' : 'ESCUELA',
    totalDuration: Number(t.toFixed(2)),
    sectorTimes,
    frames,
  };
}

/**
 * Interpola suavemente un frame de Auto Fantasma en el instante t (segundos),
 * resolviendo el cruce circular -π / +π para que nunca dé un giro en falso.
 */
export function sampleTougeGhostFrame(traj, t) {
  const frames = traj?.frames;
  if (!frames || frames.length === 0) return null;
  if (t <= frames[0].t) return frames[0];
  const last = frames[frames.length - 1];
  if (t >= last.t) return last;

  // Binary search
  let lo = 0;
  let hi = frames.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (frames[mid].t <= t) lo = mid;
    else hi = mid;
  }

  const a = frames[lo];
  const b = frames[hi];
  const span = Math.max(1e-4, b.t - a.t);
  const alpha = Math.max(0, Math.min(1, (t - a.t) / span));

  let dTheta = b.theta - a.theta;
  while (dTheta > Math.PI) dTheta -= Math.PI * 2;
  while (dTheta < -Math.PI) dTheta += Math.PI * 2;

  return {
    t,
    rx: a.rx + (b.rx - a.rx) * alpha,
    ry: a.ry + (b.ry - a.ry) * alpha,
    theta: a.theta + dTheta * alpha,
    steerDeg: (a.steerDeg || 0) + ((b.steerDeg || 0) - (a.steerDeg || 0)) * alpha,
    gear: alpha < 0.5 ? a.gear : b.gear,
    speed: (a.speed || 0) + ((b.speed || 0) - (a.speed || 0)) * alpha,
  };
}
