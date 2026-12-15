/**
 * Especificaciones reales de fábrica y 5 desafíos métricos (escala 1:1 en metros)
 * para el Simulador Interactivo de Estacionamiento PAR MOTOR.
 *
 * Auto principal: Mazda 3 Sedán Core 2.0 (4ª gen BP · caja manual 6MT)
 * - Largo: 4.660 mm | Ancho: 1.795 mm (2.028 mm c/espejos)
 * - Batalla (entre ejes): 2.725 mm | Trocha: 1.570 mm
 * - Voladizo delantero: 940 mm | Voladizo trasero: 995 mm
 * - Radio de giro entre cordones: 5,30 m (diámetro 10,6 m) -> δ_max ≈ 36,0°
 */

export const PARKING_VEHICLES = [
  {
    id: 'mazda3-sedan',
    name: 'Mazda 3 Sedán Core 2.0',
    shortName: 'Mazda 3 Sedán',
    badge: 'AUTO PRINCIPAL · MEDIDAS REALES BP',
    bodyStyle: 'sedan',
    transmission: '6MT (1ª · N · R)',
    length: 4.66,
    width: 1.795,
    mirrorWidth: 2.028,
    wheelbase: 2.725,
    frontOverhang: 0.94,
    rearOverhang: 0.995,
    track: 1.57,
    curbTurnRadius: 5.3,
    maxSteerDeg: 36.0,
    steerRatio: 13.5,
    bodyColor: '#C22520',
    bodyHighlight: '#E3453E',
    bodyDark: '#7F1512',
    note: 'Voladizo trasero de 995 mm (+20 cm vs. Hatchback): al retroceder la cola llega más lejos de lo que parece desde el asiento.',
  },
  {
    id: 'mazda3-hb',
    name: 'Mazda 3 Hatchback 2.0',
    shortName: 'Mazda 3 HB',
    badge: 'COMPARATIVA · 20 CM MÁS CORTO',
    bodyStyle: 'hatchback',
    transmission: '6MT (1ª · N · R)',
    length: 4.46,
    width: 1.795,
    mirrorWidth: 2.028,
    wheelbase: 2.725,
    frontOverhang: 0.94,
    rearOverhang: 0.795,
    track: 1.57,
    curbTurnRadius: 5.3,
    maxSteerDeg: 36.0,
    steerRatio: 13.5,
    bodyColor: '#4A5564',
    bodyHighlight: '#6C7A8E',
    bodyDark: '#2B333E',
    note: 'Misma batalla (2,725 m) y mismo radio de giro (5,30 m), pero 20 cm menos detrás del eje trasero que facilitan cajones justos.',
  },
  {
    id: 'volvo-245',
    name: 'Volvo 245 Clásico (RWD)',
    shortName: 'Volvo 245',
    badge: 'COMPARATIVA · GIRO RWD 4,9 M',
    bodyStyle: 'wagon',
    transmission: 'M46 4V+OD (1ª · N · R)',
    length: 4.79,
    width: 1.71,
    mirrorWidth: 1.94,
    wheelbase: 2.64,
    frontOverhang: 0.91,
    rearOverhang: 1.24,
    track: 1.42,
    curbTurnRadius: 4.9,
    maxSteerDeg: 39.5,
    steerRatio: 16.0,
    bodyColor: '#CBB994',
    bodyHighlight: '#E4D7BA',
    bodyDark: '#8D7C5D',
    note: 'Más largo (4,79 m) y con gran cola station wagon (1,24 m), pero más angosto (1,71 m) y con ruedas delanteras libres de palieres que giran casi 40°.',
  },
  {
    id: 'corsa-hb',
    name: 'Compacto Urbano (Corsa / Swift / 208)',
    shortName: 'Compacto 3,85 m',
    badge: 'URBANO ÁGIL · FÁCIL DE CUADRAR',
    bodyStyle: 'hatchback',
    transmission: '5MT (1ª · N · R)',
    length: 3.85,
    width: 1.64,
    mirrorWidth: 1.88,
    wheelbase: 2.45,
    frontOverhang: 0.76,
    rearOverhang: 0.64,
    track: 1.43,
    curbTurnRadius: 4.8,
    maxSteerDeg: 38.0,
    steerRatio: 14.5,
    bodyColor: '#3B78B8',
    bodyHighlight: '#5A9BE0',
    bodyDark: '#234C7A',
    note: 'Con solo 3,85 m de largo y voladizos cortos entra casi en cualquier hueco urbano; ideal para dominar ángulos sin estrés.',
  },
  {
    id: 'corolla-sedan',
    name: 'Sedán Familiar (Corolla / Sentra / Prius)',
    shortName: 'Sedán 4,63 m',
    badge: 'CLÁSICO DE CALLE · EQUILIBRADO',
    bodyStyle: 'sedan',
    transmission: '5MT / AT (1ª · N · R)',
    length: 4.63,
    width: 1.78,
    mirrorWidth: 2.0,
    wheelbase: 2.7,
    frontOverhang: 0.94,
    rearOverhang: 0.99,
    track: 1.54,
    curbTurnRadius: 5.2,
    maxSteerDeg: 36.5,
    steerRatio: 14.0,
    bodyColor: '#D6DCE5',
    bodyHighlight: '#F1F5FA',
    bodyDark: '#8A94A3',
    note: 'Proporciones clásicas de sedán confiable (4,63 m): controla el maletero al entrar en batería y paralelo.',
  },
  {
    id: 'sport-turbo',
    name: 'Deportivo / Touge (GTI / WRX / AE86 / 944)',
    shortName: 'Deportivo 4,28 m',
    badge: 'CHASIS DEPORTIVO · DIRECCIÓN RÁPIDA',
    bodyStyle: 'hatchback',
    transmission: '6MT (1ª · N · R)',
    length: 4.28,
    width: 1.79,
    mirrorWidth: 2.01,
    wheelbase: 2.61,
    frontOverhang: 0.88,
    rearOverhang: 0.79,
    track: 1.56,
    curbTurnRadius: 5.35,
    maxSteerDeg: 35.5,
    steerRatio: 12.6,
    bodyColor: '#E5A424',
    bodyHighlight: '#FFC64D',
    bodyDark: '#99680E',
    note: 'Dirección más directa (12,6:1) y carrocería ancha de trocha deportiva: cuida los labios del parachoques contra cordones altos.',
  },
  {
    id: 'pickup-4x4',
    name: 'Camioneta 4x4 (Hilux / L200 / Ranger)',
    shortName: 'Pickup 5,33 m',
    badge: 'DESAFÍO PESADO · 5,33 M DE LARGO',
    bodyStyle: 'wagon',
    transmission: '6MT 4x4 (1ª · N · R)',
    length: 5.33,
    width: 1.88,
    mirrorWidth: 2.15,
    wheelbase: 3.09,
    frontOverhang: 0.98,
    rearOverhang: 1.26,
    track: 1.59,
    curbTurnRadius: 6.1,
    maxSteerDeg: 35.0,
    steerRatio: 16.5,
    bodyColor: '#546158',
    bodyHighlight: '#738579',
    bodyDark: '#2E3832',
    note: 'Batalla larga (3,09 m) y radio de giro amplio (6,1 m): exige abrirse bien en el pasillo y usar maniobras limpias en K.',
  },
];

export const PARKING_CHALLENGES = [
  {
    id: 'paralelo',
    number: '01',
    shortTitle: 'Paralelo',
    title: '01 · Paralelo a la vereda (Reversa en calle)',
    difficulty: 'Clásico urbano',
    worldW: 22.0,
    worldH: 13.5,
    start: { cx: 16.0, cy: 7.55, theta: 0 },
    target: {
      cx: 10.45,
      cy: 10.15,
      length: 6.35,
      width: 2.38,
      angle: 0,
      directionRule: 'match', // nose must match target angle (facing right)
      directionLabel: 'Trompa hacia la derecha (sentido del tráfico)',
      angleTolDeg: 8.5,
    },
    hint: 'Pon reversa (R), gira a tope a la derecha hasta ~40°–45°, endereza el volante para meter la rueda trasera y haz contragiro total a la izquierda para cuadrar la trompa.',
    physicsNote: 'El eje trasero actúa como pivote fijo: por eso de reversa el Mazda 3 (4,66 m) entra limpio en un cajón de 6,35 m donde de frente nunca cabría.',
    idealManeuver: [
      { speed: -2.0, steerDeg: 36, dur: 1.02, tag: 'R · Tope DER', showPin: true, labelPos: 'top' },
      { speed: -2.0, steerDeg: 0, dur: 1.32, tag: 'R · Recto 0°', showPin: true, labelPos: 'top' },
      { speed: -2.0, steerDeg: -36, dur: 1.02, tag: 'R · Tope IZQ', showPin: true, labelPos: 'bottom' },
    ],
    markings: {
      type: 'parallel',
      curbY: 11.4,
      roadTopY: 1.4,
      centerLineY: 5.1,
    },
    obstacles: [
      { id: 'top-curb', kind: 'curb', label: 'Vereda opuesta', cx: 11.0, cy: 0.7, w: 22.0, h: 1.4, angle: 0 },
      { id: 'bottom-curb', kind: 'curb', label: 'Vereda / Cordón', cx: 11.0, cy: 12.45, w: 22.0, h: 2.1, angle: 0 },
      { id: 'car-rear', kind: 'car', label: 'Auto estacionado atrás', cx: 4.8, cy: 10.15, w: 4.55, h: 1.8, angle: 0, color: '#4E5869' },
      { id: 'car-front', kind: 'car', label: 'Auto estacionado adelante', cx: 16.1, cy: 10.15, w: 4.55, h: 1.8, angle: 0, color: '#39556F' },
    ],
  },
  {
    id: 'bateria-reversa',
    number: '02',
    shortTitle: 'Batería 90° (R)',
    title: '02 · Batería 90° de reversa (Subterráneo + columna)',
    difficulty: 'Mall / Subterráneo',
    worldW: 22.0,
    worldH: 14.0,
    start: { cx: 13.4, cy: 4.55, theta: 0 },
    target: {
      cx: 9.4,
      cy: 10.3,
      length: 5.25,
      width: 2.7,
      angle: -Math.PI / 2,
      directionRule: 'match', // nose pointing UP into aisle (-90°)
      directionLabel: 'De reversa (trompa apuntando al pasillo)',
      angleTolDeg: 8.5,
    },
    hint: 'Desde el pasillo, pon reversa (R) con giro total a la derecha para meter la cola entre las líneas, cuidando la columna de hormigón a tu derecha (lado pasajero). Endereza al quedar paralelo.',
    physicsNote: 'Vigila dos puntos críticos del Sedán: la cola de 995 mm atrás y el barrido del parachoques delantero hacia el pasillo mientras rotas.',
    idealManeuver: [
      { speed: 2.0, steerDeg: 0, dur: 0.55, tag: '1ª · Posiciona', showPin: true, labelPos: 'left' },
      { speed: -2.0, steerDeg: 36, dur: 2.95, tag: 'R · Tope DER', showPin: true, labelPos: 'right' },
      { speed: -2.0, steerDeg: 0, dur: 1.65, tag: 'R · Recto 0°', showPin: true, labelPos: 'right' },
    ],
    markings: {
      type: 'bay-bottom',
      bayTopY: 7.65,
      bayBottomY: 13.0,
      aisleTopY: 1.0,
      baysX: [2.45, 5.15, 8.05, 10.75, 14.05, 17.05],
    },
    obstacles: [
      { id: 'top-wall', kind: 'wall', label: 'Muro del pasillo', cx: 11.0, cy: 0.5, w: 22.0, h: 1.0, angle: 0 },
      { id: 'bot-wall', kind: 'wall', label: 'Muro fondo subterráneo', cx: 11.0, cy: 13.5, w: 22.0, h: 1.0, angle: 0 },
      { id: 'car-l1', kind: 'car', label: 'Auto vecino lejano', cx: 3.8, cy: 10.4, w: 4.55, h: 1.8, angle: -Math.PI / 2, color: '#535A66' },
      { id: 'car-l2', kind: 'car', label: 'Auto vecino izquierdo', cx: 6.75, cy: 10.4, w: 4.6, h: 1.82, angle: -Math.PI / 2, color: '#3F5D73' },
      { id: 'pillar', kind: 'pillar', label: 'Columna estructural de hormigón', cx: 11.15, cy: 8.25, w: 0.56, h: 0.56, angle: 0 },
      { id: 'car-r1', kind: 'car', label: 'Auto vecino derecho', cx: 12.65, cy: 10.4, w: 4.55, h: 1.82, angle: -Math.PI / 2, color: '#615447' },
      { id: 'car-r2', kind: 'car', label: 'Auto derecho', cx: 15.65, cy: 10.4, w: 4.55, h: 1.8, angle: -Math.PI / 2, color: '#47555E' },
    ],
  },
  {
    id: 'bateria-frente',
    number: '03',
    shortTitle: 'Batería 90° (Frente)',
    title: '03 · Batería 90° de frente (Entrada directa)',
    difficulty: 'Supermercado',
    worldW: 22.0,
    worldH: 14.0,
    start: { cx: 4.3, cy: 10.25, theta: 0 },
    target: {
      cx: 10.7,
      cy: 3.65,
      length: 5.25,
      width: 2.75,
      angle: -Math.PI / 2,
      directionRule: 'match', // nose pointing UP into bay (-90°)
      directionLabel: 'De frente (trompa hacia el tope superior)',
      angleTolDeg: 8.5,
    },
    hint: 'No te pegues a los autos antes de girar: mantente abierto hacia el borde inferior del pasillo y gira a tope a la izquierda justo cuando tu espejo cruce la línea izquierda del cajón.',
    physicsNote: 'Con 2,725 m de batalla y 5,30 m de radio de giro, el eje trasero “corta camino” hacia adentro: abrirte en el pasillo evita rozar el SUV vecino.',
    idealManeuver: [
      { speed: 2.0, steerDeg: 24, dur: 0.9, tag: '1ª · Ábrete abajo', showPin: true, labelPos: 'top' },
      { speed: 2.0, steerDeg: -24, dur: 0.9, tag: '1ª · Endereza' },
      { speed: 2.0, steerDeg: -36, dur: 2.95, tag: '1ª · Tope IZQ', showPin: true, labelPos: 'right' },
      { speed: 2.0, steerDeg: 0, dur: 0.95, tag: '1ª · Recto 0°', showPin: true, labelPos: 'right' },
    ],
    markings: {
      type: 'bay-top',
      bayTopY: 1.0,
      bayBottomY: 6.3,
      aisleBottomY: 13.0,
      baysX: [3.6, 6.55, 9.32, 12.08, 14.85, 17.85],
    },
    obstacles: [
      { id: 'top-wall', kind: 'wall', label: 'Muro frontal / Vereda', cx: 11.0, cy: 0.5, w: 22.0, h: 1.0, angle: 0 },
      { id: 'bot-curb', kind: 'curb', label: 'Borde opuesto del pasillo', cx: 11.0, cy: 13.5, w: 22.0, h: 1.0, angle: 0 },
      { id: 'suv-l1', kind: 'car', label: 'SUV estacionado', cx: 5.05, cy: 3.65, w: 4.65, h: 1.86, angle: -Math.PI / 2, color: '#454D5C' },
      { id: 'suv-l2', kind: 'car', label: 'SUV vecino izquierdo', cx: 8.0, cy: 3.65, w: 4.68, h: 1.86, angle: -Math.PI / 2, color: '#36584E' },
      { id: 'suv-r1', kind: 'car', label: 'SUV vecino derecho', cx: 13.4, cy: 3.65, w: 4.68, h: 1.86, angle: -Math.PI / 2, color: '#5F4B43' },
      { id: 'car-r2', kind: 'car', label: 'Auto derecho', cx: 16.35, cy: 3.65, w: 4.5, h: 1.8, angle: -Math.PI / 2, color: '#4D5566' },
    ],
  },
  {
    id: 'espina-45',
    number: '04',
    shortTitle: 'Diagonal 45°',
    title: '04 · Espina de pescado / Diagonal 45°',
    difficulty: 'Avenida / Strip Center',
    worldW: 22.0,
    worldH: 14.0,
    start: { cx: 4.1, cy: 10.1, theta: 0 },
    target: {
      cx: 10.25,
      cy: 4.3,
      length: 5.35,
      width: 2.7,
      angle: -Math.PI / 4,
      directionRule: 'match', // nose pointing up-right at -45°
      directionLabel: 'De frente en diagonal (-45° hacia arriba-derecha)',
      angleTolDeg: 8.5,
    },
    hint: 'Avanza por el centro del carril y gira suavemente a la izquierda (sin llegar al tope) al acercarte al cajón libre; endereza al alinearte con las líneas amarillas a 45° y detente antes del cordón.',
    physicsNote: 'El ángulo de 45° reduce a la mitad el giro requerido del volante, pero exige calcular bien el voladizo delantero de 940 mm para no golpear el cordón frontal.',
    idealManeuver: [
      { speed: 2.0, steerDeg: -32, dur: 1.7, tag: '1ª · Suave IZQ', showPin: true, labelPos: 'bottom' },
      { speed: 2.0, steerDeg: 0, dur: 2.4, tag: '1ª · Recto 45°', showPin: true, labelPos: 'right' },
    ],
    markings: {
      type: 'diagonal-45',
      curbY: 1.05,
      laneBottomY: 13.0,
      centersX: [6.45, 10.25, 14.05, 17.85],
      centerY: 4.3,
    },
    obstacles: [
      { id: 'top-curb', kind: 'curb', label: 'Vereda / Tope frontal', cx: 11.0, cy: 0.52, w: 22.0, h: 1.05, angle: 0 },
      { id: 'bot-curb', kind: 'curb', label: 'Borde inferior de calzada', cx: 11.0, cy: 13.5, w: 22.0, h: 1.0, angle: 0 },
      { id: 'diag-l', kind: 'car', label: 'Auto diagonal izquierdo', cx: 6.45, cy: 4.3, w: 4.55, h: 1.8, angle: -Math.PI / 4, color: '#4C5A6E' },
      { id: 'diag-r1', kind: 'car', label: 'Auto diagonal derecho', cx: 14.05, cy: 4.3, w: 4.55, h: 1.8, angle: -Math.PI / 4, color: '#61564A' },
      { id: 'diag-r2', kind: 'car', label: 'Auto diagonal fondo', cx: 17.85, cy: 4.3, w: 4.55, h: 1.8, angle: -Math.PI / 4, color: '#3E5563' },
    ],
  },
  {
    id: 'garaje-L',
    number: '05',
    shortTitle: 'Garaje en L',
    title: '05 · Garaje residencial en L (Maniobra estrecha)',
    difficulty: 'Experto · 3 puntos',
    worldW: 22.0,
    worldH: 14.0,
    start: { cx: 4.5, cy: 10.2, theta: 0 },
    target: {
      cx: 16.2,
      cy: 3.7,
      length: 5.25,
      width: 2.75,
      angle: -Math.PI / 2,
      directionRule: 'either', // nose-in (-90°) OR reverse-in (+90°, bonus "Listo para salir")
      directionLabel: 'Recto dentro del garaje (de frente o de reversa)',
      angleTolDeg: 8.5,
    },
    hint: 'Cruza la esquina del muro del callejón, aprovecha el patio inferior para abrir ángulo (o haz una maniobra en 3 puntos combinando 1ª y R) y guarda el Mazda 3 centrado dentro del garaje sin rozar los pilares.',
    physicsNote: 'Aquí entra en juego el diámetro de pared a pared (~11,86 m en el Mazda 3 Sedán): combinar avance y reversa te permite girar en mucho menos espacio que un giro continuo.',
    idealManeuver: [
      { speed: 2.0, steerDeg: 22, dur: 1.0, tag: '1ª · Pégate al sur', showPin: true, labelPos: 'top' },
      { speed: 2.0, steerDeg: -22, dur: 1.0, tag: '1ª · Endereza' },
      { speed: 2.0, steerDeg: 0, dur: 2.35, tag: '1ª · Cruza esquina' },
      { speed: 2.0, steerDeg: -36, dur: 2.75, tag: '1ª · Tope IZQ', showPin: true, labelPos: 'bottom' },
      { speed: 2.0, steerDeg: 0, dur: 1.2, tag: '1ª · Entra recto', showPin: true, labelPos: 'left' },
    ],
    markings: {
      type: 'garage-L',
      cornerX: 12.6,
      cornerY: 7.0,
      garageLeftX: 14.7,
      garageRightX: 17.7,
      garageDoorY: 6.45,
    },
    obstacles: [
      { id: 'top-wall', kind: 'wall', label: 'Muro fondo del garaje', cx: 11.0, cy: 0.5, w: 22.0, h: 1.0, angle: 0 },
      { id: 'bot-wall', kind: 'wall', label: 'Muro sur del callejón', cx: 11.0, cy: 13.5, w: 22.0, h: 1.0, angle: 0 },
      { id: 'left-wall', kind: 'wall', label: 'Entrada del callejón', cx: 0.45, cy: 7.0, w: 0.9, h: 14.0, angle: 0 },
      { id: 'right-wall', kind: 'wall', label: 'Muro este del patio', cx: 21.55, cy: 7.0, w: 0.9, h: 14.0, angle: 0 },
      { id: 'building', kind: 'wall', label: 'Esquina del edificio', cx: 6.8, cy: 4.0, w: 11.6, h: 6.0, angle: 0 },
      { id: 'gar-left', kind: 'wall', label: 'Pilar izquierdo del garaje', cx: 13.65, cy: 3.7, w: 2.1, h: 5.5, angle: 0 },
      { id: 'gar-right', kind: 'wall', label: 'Pilar derecho del garaje', cx: 19.4, cy: 3.7, w: 3.4, h: 5.5, angle: 0 },
      { id: 'neighbor', kind: 'car', label: 'Auto estacionado junto al muro', cx: 20.1, cy: 10.35, w: 3.85, h: 1.72, angle: -Math.PI / 2, color: '#535A68' },
    ],
  },
  {
    id: 'subterraneo-real',
    number: '06',
    shortTitle: 'Subterráneo Real',
    title: '06 · Subterráneo Real (RAM 1200 + Mazda 3 de cola)',
    difficulty: 'Experto · Caso Real',
    worldW: 27.0,
    worldH: 16.8,
    start: { cx: 3.4, cy: 13.5, theta: -Math.PI / 2 },
    target: {
      cx: 23.65,
      cy: 10.2,
      length: 5.25,
      width: 2.7,
      angle: Math.PI,
      directionRule: 'match', // nose pointing WEST (left) = parked IN REVERSE beside RAM 1200!
      directionLabel: 'En batería de cola junto a la RAM 1200 (trompa hacia el pasillo)',
      angleTolDeg: 8.5,
    },
    hint: 'Entra de frente por el pasillo pegado abajo (Territory → RAV4 → Peugeot 301). Al alinear tu espejo con el Peugeot, haz vuelta en K (1ª tope IZQ hacia Mercedes → R tope DER → 1ª IZQ hasta quedar mirando al Oeste) y retrocede alineado a META X. Evita meter la trompa primero en META X.',
    physicsNote: 'Con los 2 cajones del extintor ocupados y un pasillo de 6,25 m (radio pared-a-pared Mazda 3 ≈ 5,93 m), girar 180° en 1 arco es físicamente imposible: la clave de taller es girar el volante detenido al tope antes de soltar el freno en cada cambio 1ª ↔ R.',
    idealManeuver: [
      { speed: 2.0, steerDeg: 0, dur: 0.4, tag: '1ª · Sube acceso' },
      { speed: 2.0, steerDeg: 36, dur: 2.95, tag: '1ª · Dobla DER' },
      { speed: 2.0, steerDeg: 0, dur: 3.4, tag: '1ª · Pegado abajo', showPin: true, labelPos: 'top' },
      { speed: 2.0, steerDeg: -36, dur: 1.42, tag: '1ª · K1 IZQ', showPin: true, labelPos: 'left' },
      { speed: -2.0, steerDeg: 36, dur: 0.76, tag: 'R · K2 DER', showPin: true, labelPos: 'right' },
      { speed: 2.0, steerDeg: -36, dur: 0.72, tag: '1ª · K3 IZQ' },
      { speed: -2.0, steerDeg: 36, dur: 0.68, tag: 'R · K4 DER' },
      { speed: 2.0, steerDeg: -36, dur: 2.24, tag: '1ª · Queda Oeste', showPin: true, labelPos: 'bottom' },
      { speed: -2.0, steerDeg: -28, dur: 1.0, tag: 'R · Alinea a X', showPin: true, labelPos: 'top' },
      { speed: -2.0, steerDeg: 0, dur: 0.9, tag: 'R · Baja suave' },
      { speed: -2.0, steerDeg: 28, dur: 1.0, tag: 'R · Endereza' },
      { speed: -2.0, steerDeg: 0, dur: 3.3, tag: 'R · Entra a META X' },
    ],
    markings: {
      type: 'underground-real',
      topBayEndY: 5.4,
      botBayStartY: 11.65,
      nicheDividerY: 8.55,
      extinguisherPillar: { x: 11.6, y: 4.95 },
    },
    obstacles: [
      // Outer perimeter & alcove walls (faithful 1:1 to real video!)
      { id: 'n-wall', kind: 'wall', label: 'Muro norte subterráneo', cx: 13.5, cy: 0.3, w: 27.0, h: 0.6, angle: 0 },
      { id: 'w-wall', kind: 'wall', label: 'Muro oeste acceso', cx: 0.3, cy: 8.4, w: 0.6, h: 16.8, angle: 0 },
      { id: 'e-wall', kind: 'wall', label: 'Muro fondo tras RAM y Mazda 3', cx: 26.7, cy: 6.0, w: 0.6, h: 12.0, angle: 0 },
      { id: 'entry-r-wall', kind: 'wall', label: 'Muro lateral de entrada', cx: 6.35, cy: 14.2, w: 0.5, h: 5.2, angle: 0 },
      { id: 's-wall', kind: 'wall', label: 'Muro sur subterráneo', cx: 13.3, cy: 16.5, w: 14.2, h: 0.6, angle: 0 },
      { id: 'ram-div', kind: 'wall', label: 'Muro separador Mercedes / RAM', cx: 20.6, cy: 2.9, w: 0.5, h: 5.2, angle: 0 },
      { id: 'ram-top', kind: 'wall', label: 'Muro lateral izquierdo RAM 1200', cx: 23.8, cy: 5.55, w: 6.4, h: 0.45, angle: 0 },
      { id: 'step-v', kind: 'wall', label: 'Muro escalonado junto a Peugeot 301', cx: 20.65, cy: 14.2, w: 0.9, h: 5.2, angle: 0 },
      { id: 'step-h', kind: 'wall', label: 'Muro derecho del cajón Mazda 3', cx: 24.0, cy: 12.0, w: 6.0, h: 0.7, angle: 0 },
      { id: 'corner-col', kind: 'pillar', label: 'Esquina de hormigón (zona de roces)', cx: 20.95, cy: 11.7, w: 0.55, h: 0.55, angle: 0 },
      // Top row: Subaru Forester + Corolla #1 + 2 occupied spots (Corolla #2 & Hatchback) + Black SUV + Silver Mercedes + real pillars
      { id: 'subaru', kind: 'car', label: 'Subaru Forester blanco', cx: 2.0, cy: 2.9, w: 4.6, h: 1.8, angle: Math.PI / 2, color: '#CFD4DC' },
      { id: 'corolla1', kind: 'car', label: 'Toyota Corolla gris', cx: 4.4, cy: 2.9, w: 4.54, h: 1.76, angle: -Math.PI / 2, color: '#6E7580' },
      { id: 'pil1', kind: 'pillar', label: 'Pilar estructural entrada', cx: 5.85, cy: 4.95, w: 0.52, h: 0.52, angle: 0 },
      { id: 'corolla2', kind: 'car', label: 'Sedán gris (cajón ocupado)', cx: 7.5, cy: 2.9, w: 4.54, h: 1.76, angle: -Math.PI / 2, color: '#586270' },
      { id: 'hatch-extra', kind: 'car', label: 'Hatchback ocupado', cx: 10.0, cy: 2.9, w: 4.46, h: 1.8, angle: Math.PI / 2, color: '#3E5568' },
      { id: 'pil-ext', kind: 'pillar', label: 'Pilar con extintor rojo', cx: 11.6, cy: 4.95, w: 0.55, h: 0.55, angle: 0 },
      { id: 'suv-blk', kind: 'car', label: 'SUV negro grande', cx: 13.5, cy: 2.9, w: 4.75, h: 1.9, angle: -Math.PI / 2, color: '#2B303A' },
      { id: 'pil-top', kind: 'pillar', label: 'Pilar entre SUV negro y Mercedes', cx: 15.5, cy: 4.95, w: 0.55, h: 0.55, angle: 0 },
      { id: 'mercedes', kind: 'car', label: 'Mercedes-Benz plateado', cx: 17.7, cy: 2.9, w: 4.75, h: 1.82, angle: -Math.PI / 2, color: '#A3AAB4' },
      // Bottom row: Ford Territory + Toyota RAV4 + projecting concrete pillar + Silver Peugeot 301
      { id: 'territory', kind: 'car', label: 'Ford Territory blanco', cx: 8.5, cy: 14.15, w: 4.63, h: 1.93, angle: -Math.PI / 2, color: '#DCE0E6' },
      { id: 'rav4', kind: 'car', label: 'Toyota RAV4 blanco', cx: 11.9, cy: 14.15, w: 4.6, h: 1.85, angle: Math.PI / 2, color: '#CFD6DE' },
      { id: 'pil-bot', kind: 'pillar', label: 'Pilar saliente inferior', cx: 14.4, cy: 11.9, w: 0.55, h: 0.55, angle: 0 },
      { id: 'peugeot', kind: 'car', label: 'Peugeot 301 plateado', cx: 17.2, cy: 14.15, w: 4.44, h: 1.75, angle: Math.PI / 2, color: '#8E96A2' },
      // Far-right upper bay: Big Grey RAM 1200 pickup (5.33 x 1.93 m!)
      { id: 'ram1200', kind: 'car', label: 'RAM 1200 gris (5,33 × 1,93 m)', cx: 23.6, cy: 6.95, w: 5.33, h: 1.93, angle: Math.PI, color: '#7D828C' },
    ],
  },
];

/* ==================== GEOMETRÍA EXACTA 2D (OBB / SAT / ACKERMANN) ==================== */

export function normalizeAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

/**
 * Convierte centro de carrocería (cx, cy, theta) -> centro del eje trasero (rx, ry).
 * En un Mazda 3 Sedán: front=+3.665 m, rear=-0.995 m -> offset = +1.335 m delante del eje trasero.
 */
export function bodyCenterToRearAxle(cx, cy, theta, vehicle) {
  const centerOffset = (vehicle.wheelbase + vehicle.frontOverhang - vehicle.rearOverhang) / 2;
  return {
    rx: cx - Math.cos(theta) * centerOffset,
    ry: cy - Math.sin(theta) * centerOffset,
  };
}

export function rearAxleToBodyCenter(rx, ry, theta, vehicle) {
  const centerOffset = (vehicle.wheelbase + vehicle.frontOverhang - vehicle.rearOverhang) / 2;
  return {
    cx: rx + Math.cos(theta) * centerOffset,
    cy: ry + Math.sin(theta) * centerOffset,
  };
}

/**
 * Devuelve las 4 esquinas ordenadas [FL, FR, RR, RL] de un rectángulo orientado.
 */
export function getRectCorners(cx, cy, length, width, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const hl = length / 2;
  const hw = width / 2;
  return [
    { x: cx + hl * cos - (-hw) * sin, y: cy + hl * sin + (-hw) * cos, tag: 'DEL. IZQ.' },
    { x: cx + hl * cos - hw * sin, y: cy + hl * sin + hw * cos, tag: 'DEL. DER.' },
    { x: cx - hl * cos - hw * sin, y: cy - hl * sin + hw * cos, tag: 'TRAS. DER.' },
    { x: cx - hl * cos - (-hw) * sin, y: cy - hl * sin + (-hw) * cos, tag: 'TRAS. IZQ.' },
  ];
}

export function getCarCorners(rx, ry, theta, vehicle, useMirrors = false) {
  const { cx, cy } = rearAxleToBodyCenter(rx, ry, theta, vehicle);
  return getRectCorners(cx, cy, vehicle.length, useMirrors ? vehicle.mirrorWidth : vehicle.width, theta);
}

function projectPoly(poly, ax, ay) {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i].x * ax + poly[i].y * ay;
    if (p < min) min = p;
    if (p > max) max = p;
  }
  return [min, max];
}

/**
 * Separating Axis Theorem (SAT) exacto entre dos rectángulos orientados.
 */
export function polysIntersect(polyA, polyB) {
  const polys = [polyA, polyB];
  for (let p = 0; p < 2; p++) {
    const poly = polys[p];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const nx = -(b.y - a.y);
      const ny = b.x - a.x;
      const [minA, maxA] = projectPoly(polyA, nx, ny);
      const [minB, maxB] = projectPoly(polyB, nx, ny);
      if (maxA <= minB || maxB <= minA) return false;
    }
  }
  return true;
}

function distPointToSeg(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const lenSq = vx * vx + vy * vy;
  let t = lenSq > 1e-9 ? (wx * vx + wy * vy) / lenSq : 0;
  t = Math.max(0, Math.min(1, t));
  const dx = px - (ax + t * vx);
  const dy = py - (ay + t * vy);
  return Math.hypot(dx, dy);
}

export function minDistancePolys(polyA, polyB) {
  if (polysIntersect(polyA, polyB)) return 0;
  let best = Infinity;
  for (let i = 0; i < polyA.length; i++) {
    for (let j = 0; j < polyB.length; j++) {
      const d1 = distPointToSeg(
        polyA[i].x,
        polyA[i].y,
        polyB[j].x,
        polyB[j].y,
        polyB[(j + 1) % polyB.length].x,
        polyB[(j + 1) % polyB.length].y,
      );
      if (d1 < best) best = d1;
      const d2 = distPointToSeg(
        polyB[j].x,
        polyB[j].y,
        polyA[i].x,
        polyA[i].y,
        polyA[(i + 1) % polyA.length].x,
        polyA[(i + 1) % polyA.length].y,
      );
      if (d2 < best) best = d2;
    }
  }
  return best;
}

/**
 * Calcula ángulos Ackermann exactos (rueda izquierda y derecha) y radio al centro del eje trasero.
 */
export function computeAckermann(steerDeg, vehicle) {
  if (Math.abs(steerDeg) < 0.25) {
    return {
      leftDeg: 0,
      rightDeg: 0,
      rearRadius: Infinity,
      outerBumperRadius: Infinity,
    };
  }
  const rad = (Math.abs(steerDeg) * Math.PI) / 180;
  const R = vehicle.wheelbase / Math.tan(rad);
  const innerDeg = (Math.atan(vehicle.wheelbase / Math.max(0.5, R - vehicle.track / 2)) * 180) / Math.PI;
  const outerDeg = (Math.atan(vehicle.wheelbase / (R + vehicle.track / 2)) * 180) / Math.PI;
  const outerBumperRadius = Math.hypot(R + vehicle.width / 2, vehicle.wheelbase + vehicle.frontOverhang);
  return {
    leftDeg: steerDeg > 0 ? outerDeg : -innerDeg,
    rightDeg: steerDeg > 0 ? innerDeg : -outerDeg,
    rearRadius: R,
    outerBumperRadius,
  };
}

/**
 * Evalúa si el vehículo completó con éxito el desafío actual.
 */
export function evaluateParking(rx, ry, theta, vehicle, challenge) {
  const { target } = challenge;
  const corners = getCarCorners(rx, ry, theta, vehicle, false);
  const cos = Math.cos(-target.angle);
  const sin = Math.sin(-target.angle);
  const halfL = target.length / 2 + 0.06; // 6 cm paint line tolerance
  const halfW = target.width / 2 + 0.06;

  let insideCount = 0;
  let maxOut = 0;
  for (let i = 0; i < corners.length; i++) {
    const dx = corners[i].x - target.cx;
    const dy = corners[i].y - target.cy;
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;
    const overX = Math.max(0, Math.abs(lx) - halfL);
    const overY = Math.max(0, Math.abs(ly) - halfW);
    if (overX === 0 && overY === 0) {
      insideCount += 1;
    } else {
      maxOut = Math.max(maxOut, Math.hypot(overX, overY));
    }
  }

  const diffMatch = Math.abs(normalizeAngle(theta - target.angle)) * (180 / Math.PI);
  const diffOpp = Math.abs(normalizeAngle(theta - (target.angle + Math.PI))) * (180 / Math.PI);
  const angleErrDeg = target.directionRule === 'either' ? Math.min(diffMatch, diffOpp) : diffMatch;
  const parkedReverseBonus = target.directionRule === 'either' && diffOpp < diffMatch;

  const { cx, cy } = rearAxleToBodyCenter(rx, ry, theta, vehicle);
  const dxC = cx - target.cx;
  const dyC = cy - target.cy;
  const lateralErrCm = Math.round(Math.abs(dxC * sin + dyC * cos) * 100);
  const longErrCm = Math.round(Math.abs(dxC * cos - dyC * sin) * 100);

  const allInside = insideCount === 4;
  const angleOk = angleErrDeg <= target.angleTolDeg;

  return {
    allInside,
    insideCount,
    maxOutCm: Math.round(maxOut * 100),
    angleErrDeg,
    angleOk,
    lateralErrCm,
    longErrCm,
    parkedReverseBonus,
    wrongDirection: target.directionRule === 'match' && diffOpp <= target.angleTolDeg && allInside,
    readyToWin: allInside && angleOk,
  };
}

/**
 * Integra la secuencia cinemática Ackermann exacta (`challenge.idealManeuver`)
 * usando el Mazda 3 Sedán real (4,66 m, batalla 2,725 m) para producir segmentos
 * 100 % conducibles sin roces + hitos numerados de cambio de marcha / giro.
 */
export function computeIdealTrajectory(challenge, baseVehicle = PARKING_VEHICLES[0]) {
  const segs = challenge.idealManeuver || [];
  if (!segs.length) return { segments: [], milestones: [] };

  let { rx, ry } = bodyCenterToRearAxle(challenge.start.cx, challenge.start.cy, challenge.start.theta, baseVehicle);
  let th = challenge.start.theta;
  const segments = [];
  const milestones = [];
  let stepNum = 1;

  for (let s = 0; s < segs.length; s++) {
    const seg = segs[s];
    const pts = [{ x: rx, y: ry }];
    const dt = 0.04;
    const steps = Math.max(1, Math.round(seg.dur / dt));
    const rad = (seg.steerDeg * Math.PI) / 180;
    const gear = seg.speed < 0 ? 'R' : '1';

    if (seg.showPin) {
      milestones.push({
        num: stepNum++,
        x: rx,
        y: ry,
        theta: th,
        gear,
        tag: seg.tag,
        labelPos: seg.labelPos || 'right',
      });
    }

    for (let i = 0; i < steps; i++) {
      rx += seg.speed * Math.cos(th) * dt;
      ry += seg.speed * Math.sin(th) * dt;
      th += (seg.speed / baseVehicle.wheelbase) * Math.tan(rad) * dt;
      if (i % 2 === 1 || i === steps - 1) {
        pts.push({ x: rx, y: ry });
      }
    }

    segments.push({ gear, steerDeg: seg.steerDeg, tag: seg.tag, pts });
  }

  return { segments, milestones };
}
