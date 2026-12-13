/**
 * 3 circuitos didácticos de conducción y trazada en curva a escala real (metros)
 * para practicar con el Mazda 3 Sedán Core 2.0 (4,66 × 1,795 m, FWD + GVC).
 *
 * Cada circuito se define mediante una polilínea suave de centro de pista (samples),
 * ancho de asfalto real (m), zona de frenada, vértice(s) (ápices) y meta de salida.
 */

function samplePoly(ctrlPts, samplesPerSeg = 22) {
  // Smooth Catmull-Rom interpolation through control points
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

  // Compute tangent, unit normal (right side), and cumulative distance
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
      nx: -ty, // right normal
      ny: tx,
      angle: Math.atan2(ty, tx),
      dist,
    };
  });
}

function buildTrack(config) {
  const spine = samplePoly(config.controlPoints, 20);
  const halfW = config.roadWidth / 2;
  const leftEdge = spine.map((p) => ({ x: p.x - p.nx * halfW, y: p.y - p.ny * halfW }));
  const rightEdge = spine.map((p) => ({ x: p.x + p.nx * halfW, y: p.y + p.ny * halfW }));

  // Build ideal racing line from lateral offset keyframes (-1 = left edge, +1 = right edge)
  const totalDist = spine[spine.length - 1].dist || 1;
  const idealLine = spine.map((p) => {
    const u = p.dist / totalDist;
    const kf = config.idealOffsets;
    let lat = kf[0][1];
    for (let i = 0; i < kf.length - 1; i++) {
      if (u >= kf[i][0] && u <= kf[i + 1][0]) {
        const local = (u - kf[i][0]) / Math.max(1e-5, kf[i + 1][0] - kf[i][0]);
        const smooth = local * local * (3 - 2 * local);
        lat = kf[i][1] + (kf[i + 1][1] - kf[i][1]) * smooth;
        break;
      }
    }
    const maxLat = halfW - 1.25;
    return {
      x: p.x + p.nx * (lat * maxLat),
      y: p.y + p.ny * (lat * maxLat),
    };
  });

  // Compute exact world positions for apex gates along spine
  const apexes = config.apexDefs.map((a) => {
    const idx = Math.min(spine.length - 1, Math.max(0, Math.round(a.u * (spine.length - 1))));
    const p = spine[idx];
    const targetLat = a.side * (halfW - 1.55); // near inner curb
    return {
      ...a,
      x: p.x + p.nx * targetLat,
      y: p.y + p.ny * targetLat,
      spineIdx: idx,
      radius: 2.35,
    };
  });

  const startPt = spine[Math.min(spine.length - 1, 4)];
  const finishPt = spine[spine.length - 5];

  return {
    ...config,
    spine,
    leftEdge,
    rightEdge,
    idealLine,
    apexes,
    totalDist,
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
      spineIdx: spine.length - 5,
    },
  };
}

export const CORNERING_TRACKS = [
  buildTrack({
    id: 'curva-90',
    number: '01',
    shortTitle: 'Curva 90° (Vértice)',
    title: '01 · Curva Clásica 90° (Exterior → Vértice → Exterior)',
    difficulty: 'Fundamentos',
    roadWidth: 8.6,
    targetSpeedKmh: 38,
    worldW: 62,
    worldH: 48,
    controlPoints: [
      [10, 40],
      [10, 26],
      [12, 16],
      [20, 10],
      [33, 9],
      [52, 9],
    ],
    // Going UP (-y) then RIGHT (+x): left = outer (-1), right = inner (+1)
    idealOffsets: [
      [0.0, -0.78],
      [0.24, -0.82],
      [0.48, 0.85], // hug inner right apex!
      [0.74, -0.78], // drift cleanly to outer left on exit
      [1.0, -0.35],
    ],
    brakeZone: { uStart: 0.16, uEnd: 0.34 },
    apexDefs: [{ id: 'apex-1', label: 'VÉRTICE (ÁPICE)', u: 0.48, side: 1 }],
    hint: 'Mantente pegado al borde exterior izquierdo, frena en línea recta antes de girar, roza el vértice interior derecho sin acelerón brusco y abre el volante acelerando a la salida.',
    physicsNote: 'Frenar en recta antes del giro carga peso sobre el eje delantero del Mazda 3 (más agarre para doblar) y evita saturar el círculo de fricción.',
  }),
  buildTrack({
    id: 'chicana-s',
    number: '02',
    shortTitle: 'Chicana en S',
    title: '02 · Curvas Enlazadas en S (Transferencia de Pesos)',
    difficulty: 'Intermedio',
    roadWidth: 8.4,
    targetSpeedKmh: 36,
    worldW: 76,
    worldH: 50,
    controlPoints: [
      [8, 38],
      [18, 36],
      [26, 28],
      [34, 16],
      [46, 14],
      [54, 24],
      [62, 34],
      [70, 35],
    ],
    idealOffsets: [
      [0.0, 0.65],
      [0.18, 0.78],
      [0.36, -0.82], // first left apex
      [0.52, 0.0], // smooth weight transition
      [0.68, 0.82], // second right apex
      [0.86, -0.75],
      [1.0, 0.0],
    ],
    brakeZone: { uStart: 0.14, uEnd: 0.28 },
    apexDefs: [
      { id: 'apex-s1', label: 'VÉRTICE 1', u: 0.36, side: -1 },
      { id: 'apex-s2', label: 'VÉRTICE 2', u: 0.68, side: 1 },
    ],
    hint: 'Sacrifica un poco la velocidad en el primer vértice para quedar bien colocado en la transición: volantazos bruscos en el cambio de apoyo provocan subviraje.',
    physicsNote: 'En una S la suspensión transfiere peso de un costado al otro: la suavidad de volante (bajo jerk da/dt) mantiene los neumáticos delanteros dentro de su ángulo óptimo de agarre.',
  }),
  buildTrack({
    id: 'apice-tardio',
    number: '03',
    shortTitle: 'Horquilla (Ápice Tardío)',
    title: '03 · Horquilla de Montaña / Touge (Ápice Tardío)',
    difficulty: 'Experto · Carretera',
    roadWidth: 8.8,
    targetSpeedKmh: 30,
    worldW: 66,
    worldH: 54,
    controlPoints: [
      [10, 44],
      [24, 44],
      [42, 43],
      [53, 35],
      [55, 22],
      [46, 13],
      [30, 12],
      [12, 12],
    ],
    // Going right (+x) then U-turn left (-x) around top: outer = right (+1), inner = left (-1)
    idealOffsets: [
      [0.0, 0.72],
      [0.24, 0.82],
      [0.44, 0.68], // stay wide longer -> late turn-in!
      [0.64, -0.85], // late apex inside!
      [0.82, 0.78], // clean straight exit
      [1.0, 0.2],
    ],
    brakeZone: { uStart: 0.22, uEnd: 0.42 },
    apexDefs: [{ id: 'apex-hairpin', label: 'ÁPICE TARDÍO', u: 0.64, side: -1 }],
    hint: '¡No gires demasiado pronto! Mantente abierto por fuera, frena firme antes del giro, espera para atacar el ápice tardío al 65 % de la horquilla y podrás acelerar recto mucho antes.',
    physicsNote: 'El ápice tardío es la regla de oro de seguridad en curvas ciegas de montaña: maximiza tu visibilidad y evita que el subviraje te expulse al borde exterior.',
  }),
];

/**
 * Encuentra el punto más cercano del centro de pista a (x, y) para evaluar:
 * - distancia lateral al borde (asfalto vs. pasto/fuera de pista)
 * - adherencia al trazo ideal
 * - avance % del circuito
 */
export function evaluateTrackPosition(x, y, track) {
  let bestIdx = 0;
  let bestDistSq = Infinity;
  const spine = track.spine;
  for (let i = 0; i < spine.length; i++) {
    const dx = x - spine[i].x;
    const dy = y - spine[i].y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestIdx = i;
    }
  }
  const p = spine[bestIdx];
  const distCenter = Math.sqrt(bestDistSq);
  const halfW = track.roadWidth / 2;
  const offRoad = distCenter > halfW - 0.55;
  const idealPt = track.idealLine[bestIdx];
  const idealErrM = Math.hypot(x - idealPt.x, y - idealPt.y);

  return {
    spineIdx: bestIdx,
    progress: bestIdx / Math.max(1, spine.length - 1),
    distCenter,
    offRoad,
    idealErrM,
    headingAlign: Math.cos(Math.atan2(p.ty, p.tx)),
    spinePt: p,
  };
}
