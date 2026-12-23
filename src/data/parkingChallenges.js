/**
 * Especificaciones reales de fábrica y 12 desafíos métricos (escala 1:1 en metros)
 * para el Simulador Interactivo de Estacionamiento PAR MOTOR, con Modo Fantasma
 * Pedagógico (Ruta Ideal Pro + Ruta Fácil Escuela paso a paso).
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
    spriteKey: 'mazda3_sedan',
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
    spriteKey: 'mazda3_hb',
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
    spriteKey: 'volvo_245',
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
    spriteKey: 'corsa_hb',
    name: 'Compacto Urbano (Swift / 208 / Corsa)',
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
    spriteKey: 'corolla_sedan',
    name: 'Sedán Familiar (Corolla / Sentra / Civic)',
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
    spriteKey: 'subaru_wrx',
    name: 'Deportivo Turbo (Impreza WRX / Rally)',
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
    spriteKey: 'pickup_4x4',
    name: 'Camioneta 4x4 (Hilux / L200 / Ranger)',
    shortName: 'Pickup 5,33 m',
    badge: 'DESAFÍO PESADO · 5,33 M DE LARGO',
    bodyStyle: 'pickup',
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
  {
    id: 'ae86-trueno',
    spriteKey: 'ae86_trueno',
    name: 'Toyota AE86 Sprinter Trueno (Panda)',
    shortName: 'AE86 Trueno',
    badge: 'LEYENDA TOUGE · FAROS POP-UP',
    bodyStyle: 'hatchback',
    transmission: '5MT T50 (1ª · N · R)',
    length: 4.18,
    width: 1.625,
    mirrorWidth: 1.82,
    wheelbase: 2.4,
    frontOverhang: 0.83,
    rearOverhang: 0.95,
    track: 1.355,
    curbTurnRadius: 4.8,
    maxSteerDeg: 37.5,
    steerRatio: 13.2,
    bodyColor: '#ECEAE4',
    bodyHighlight: '#FFFFFF',
    bodyDark: '#B7B4AC',
    note: 'Angosto (1,625 m) y con gran luneta fastback trasera: súper ágil para maniobrar en espacios reducidos.',
  },
  {
    id: 'miata-na',
    spriteKey: 'miata_na',
    name: 'Mazda MX-5 Miata NA Roadster',
    shortName: 'Miata NA',
    badge: 'DESCAPOTABLE · VISIBILIDAD 360°',
    bodyStyle: 'coupe',
    transmission: '5MT (1ª · N · R)',
    length: 3.95,
    width: 1.675,
    mirrorWidth: 1.86,
    wheelbase: 2.265,
    frontOverhang: 0.77,
    rearOverhang: 0.915,
    track: 1.41,
    curbTurnRadius: 4.6,
    maxSteerDeg: 36.5,
    steerRatio: 13.0,
    bodyColor: '#1E6BD6',
    bodyHighlight: '#4D94F7',
    bodyDark: '#124085',
    note: 'Batalla ultra corta (2,265 m) y techo abierto: ves literalmente las 4 esquinas del auto al estacionar.',
  },
  {
    id: 'porsche-944',
    spriteKey: 'porsche_944',
    name: 'Porsche 944 Turbo Coupé',
    shortName: 'Porsche 944',
    badge: 'GUARDABARROS ANCHOS · TRANSAXLE',
    bodyStyle: 'coupe',
    transmission: '5MT (1ª · N · R)',
    length: 4.23,
    width: 1.735,
    mirrorWidth: 1.93,
    wheelbase: 2.4,
    frontOverhang: 0.89,
    rearOverhang: 0.94,
    track: 1.475,
    curbTurnRadius: 5.15,
    maxSteerDeg: 35.0,
    steerRatio: 14.2,
    bodyColor: '#D6241E',
    bodyHighlight: '#F5473E',
    bodyDark: '#8B1310',
    note: 'Trompa larga y aletas traseras ensanchadas: cuida las llantas contra el cordón al retroceder.',
  },
  {
    id: 'golf-gti',
    spriteKey: 'golf_gti',
    name: 'Volkswagen Golf GTI 2.0 TSI',
    shortName: 'Golf GTI',
    badge: 'HOT HATCH · PROPORCIÓN EXACTA',
    bodyStyle: 'hatchback',
    transmission: '6MT (1ª · N · R)',
    length: 4.26,
    width: 1.79,
    mirrorWidth: 2.02,
    wheelbase: 2.63,
    frontOverhang: 0.86,
    rearOverhang: 0.77,
    track: 1.54,
    curbTurnRadius: 5.45,
    maxSteerDeg: 35.5,
    steerRatio: 13.6,
    bodyColor: '#F3F5F8',
    bodyHighlight: '#FFFFFF',
    bodyDark: '#BEC6D4',
    note: 'Cola cortada casi vertical detrás de la luneta: donde termina el vidrio trasero termina el parachoques.',
  },
  {
    id: 'prius-hybrid',
    spriteKey: 'prius_hybrid',
    name: 'Toyota Prius 1.8 Hybrid Liftback',
    shortName: 'Prius Hybrid',
    badge: 'KAMMTAIL AERO · COLA ALTA',
    bodyStyle: 'hatchback',
    transmission: 'e-CVT (D · N · R)',
    length: 4.54,
    width: 1.76,
    mirrorWidth: 1.98,
    wheelbase: 2.7,
    frontOverhang: 0.93,
    rearOverhang: 0.91,
    track: 1.525,
    curbTurnRadius: 5.2,
    maxSteerDeg: 36.5,
    steerRatio: 14.2,
    bodyColor: '#B8CBE0',
    bodyHighlight: '#DCE9F7',
    bodyDark: '#7C90A6',
    note: 'Su doble luneta trasera dividida mejora la visión baja al acercarte en reversa a otro vehículo.',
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
    idealSummary: '1 sola reversa fluida en S (3 tiempos continuos sin avanzar).',
    easySummary: 'Paso a paso con pausas para girar volante detenido + toque final en 1ª para centrar.',
    idealManeuver: [
      {
        speed: -2.0,
        steerDeg: 36,
        dur: 1.02,
        tag: 'R · Tope DER',
        showPin: true,
        labelPos: 'top',
        coachTip: 'Alinea tu eje trasero con su parachoques: pon Reversa y gira TODO a la derecha (+36°) hasta ~42°.',
      },
      {
        speed: -2.0,
        steerDeg: 0,
        dur: 1.32,
        tag: 'R · Recto 0°',
        showPin: true,
        labelPos: 'top',
        coachTip: 'Al ver el faro derecho del auto trasero en tu espejo izquierdo, endereza a 0° y entra en diagonal.',
      },
      {
        speed: -2.0,
        steerDeg: -36,
        dur: 1.02,
        tag: 'R · Tope IZQ',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'Apenas tu espejo derecho libre la esquina del auto delantero, gira TODO a la izquierda (-36°).',
      },
    ],
    easyManeuver: [
      {
        speed: -1.5,
        steerDeg: 36,
        dur: 1.36,
        tag: 'R · Gira detenido DER',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 1: Detenido junto al auto delantero, gira TODO a la derecha (+36°) y retrocede suave hasta 45°.',
      },
      {
        speed: -1.5,
        steerDeg: 0,
        dur: 1.76,
        tag: 'R · Frena y pon 0°',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 2: ¡Frena a 45°! Endereza ruedas a 0° detenido y retrocede recto acercando la rueda al cordón.',
      },
      {
        speed: -1.5,
        steerDeg: -36,
        dur: 1.36,
        tag: 'R · Frena y tope IZQ',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'PASO 3: Cuando tu trompa libre el parachoques delantero, frena, gira TODO a la izquierda (-36°) y cuadra.',
      },
      {
        speed: 1.3,
        steerDeg: 0,
        dur: 0.44,
        tag: '1ª · Centra cómodo',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'PASO 4: Pon 1ª con ruedas rectas (0°) y avanza medio metro para dejar margen igual adelante y atrás.',
      },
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
    idealSummary: 'Arco directo de 90° en 1 sola reversa pasando junto a la columna.',
    easySummary: 'Técnica Escuela en 2 pasos: gira parcial, avanza 1 m en 1ª para cuadrar lejos del pilar y entra 100% recto.',
    idealManeuver: [
      {
        speed: 2.0,
        steerDeg: 0,
        dur: 0.55,
        tag: '1ª · Posiciona',
        showPin: true,
        labelPos: 'left',
        coachTip: 'Avanza en 1ª hasta que tu hombro pase un metro más allá de la columna de hormigón.',
      },
      {
        speed: -2.0,
        steerDeg: 36,
        dur: 2.95,
        tag: 'R · Tope DER',
        showPin: true,
        labelPos: 'right',
        coachTip: 'Pon Reversa con tope DERECHA (+36°) vigilando la columna por tu espejo derecho.',
      },
      {
        speed: -2.0,
        steerDeg: 0,
        dur: 1.65,
        tag: 'R · Recto 0°',
        showPin: true,
        labelPos: 'right',
        coachTip: 'Al ver ambas líneas amarillas paralelas en los espejos, pon volante a 0° y entra hasta el fondo.',
      },
    ],
    easyManeuver: [
      {
        speed: 1.5,
        steerDeg: 0,
        dur: 0.6,
        tag: '1ª · Toma marca',
        showPin: true,
        labelPos: 'left',
        coachTip: 'PASO 1: Avanza suave en 1ª pasando la columna para no encerrar la cola.',
      },
      {
        speed: -1.5,
        steerDeg: 36,
        dur: 3.2,
        tag: 'R · Gira 70° DER',
        showPin: true,
        labelPos: 'right',
        coachTip: 'PASO 2: Retrocede con tope DERECHA (+36°) y FRENA antes de acercarte demasiado a la columna.',
      },
      {
        speed: 1.5,
        steerDeg: -36,
        dur: 0.73,
        tag: '1ª · Cuadra IZQ',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 3: Truco de escuela: avanza ~1 m en 1ª girando a la IZQUIERDA (-36°) para quedar 100% derecho frente al cajón.',
      },
      {
        speed: -1.5,
        steerDeg: 0,
        dur: 3.6,
        tag: 'R · Entra recto 0°',
        showPin: true,
        labelPos: 'right',
        coachTip: 'PASO 4: Ya estás completamente recto y lejos del pilar: pon 0° y retrocede tranquilo mirando ambos espejos.',
      },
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
    idealSummary: 'Apertura rápida y giro continuo a 90° de frente.',
    easySummary: 'Apertura amplia al fondo del pasillo + pausas de volante para no encerrar la rueda trasera interior.',
    idealManeuver: [
      {
        speed: 2.0,
        steerDeg: 24,
        dur: 0.9,
        tag: '1ª · Ábrete abajo',
        showPin: true,
        labelPos: 'top',
        coachTip: 'Ábrete hacia el borde inferior del pasillo para regalarle radio de giro a tu eje trasero.',
      },
      {
        speed: 2.0,
        steerDeg: -24,
        dur: 0.9,
        tag: '1ª · Endereza',
        coachTip: 'Nivela paralelo al pasillo bien lejos de los SUV estacionados.',
      },
      {
        speed: 2.0,
        steerDeg: -36,
        dur: 2.95,
        tag: '1ª · Tope IZQ',
        showPin: true,
        labelPos: 'right',
        coachTip: 'Cuando tu espejo izquierdo toque la primera línea del cajón, gira TODO a la izquierda (-36°).',
      },
      {
        speed: 2.0,
        steerDeg: 0,
        dur: 0.95,
        tag: '1ª · Recto 0°',
        showPin: true,
        labelPos: 'right',
        coachTip: 'Endereza a 0° en los últimos metros y frena suave antes del muro frontal.',
      },
    ],
    easyManeuver: [
      {
        speed: 1.6,
        steerDeg: 24,
        dur: 1.12,
        tag: '1ª · Gana todo el sur',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 1: Aléjate de los autos estacionados pegándote al lado opuesto del pasillo.',
      },
      {
        speed: 1.6,
        steerDeg: -24,
        dur: 1.12,
        tag: '1ª · Pon paralelo',
        coachTip: 'PASO 2: Endereza paralelo al pasillo esperando tu referencia visual.',
      },
      {
        speed: 1.6,
        steerDeg: -36,
        dur: 3.68,
        tag: '1ª · Frena y tope IZQ',
        showPin: true,
        labelPos: 'right',
        coachTip: 'PASO 3: Espejo izquierdo alineado con el parachoques del SUV vecino → gira TODO a la izquierda (-36°).',
      },
      {
        speed: 1.6,
        steerDeg: 0,
        dur: 1.2,
        tag: '1ª · Entra recto 0°',
        showPin: true,
        labelPos: 'right',
        coachTip: 'PASO 4: Pon ruedas rectas (0°) para centrar entre ambos SUV sin golpear el tope delantero.',
      },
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
    idealSummary: 'Giro progresivo directo a -32° desde el carril.',
    easySummary: 'Giro suave con pausa para alinear a 45° usando las líneas amarillas como rieles.',
    idealManeuver: [
      {
        speed: 2.0,
        steerDeg: -32,
        dur: 1.7,
        tag: '1ª · Suave IZQ',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'Gira suave a la izquierda (-32°, sin clavar tope) cuando tu capó apunte al centro del hueco.',
      },
      {
        speed: 2.0,
        steerDeg: 0,
        dur: 2.4,
        tag: '1ª · Recto 45°',
        showPin: true,
        labelPos: 'right',
        coachTip: 'Apenas quedes paralelo a las franjas oblicuas, endereza a 0° y cuida la esquina delantera derecha.',
      },
    ],
    easyManeuver: [
      {
        speed: 1.6,
        steerDeg: -30,
        dur: 2.32,
        tag: '1ª · Medio giro IZQ',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'PASO 1: En diagonal solo necesitas medio giro (-30°): dobla suave cuando tu espejo llegue a la línea amarilla.',
      },
      {
        speed: 1.6,
        steerDeg: 0,
        dur: 2.95,
        tag: '1ª · Frena y pon 0°',
        showPin: true,
        labelPos: 'right',
        coachTip: 'PASO 2: Pon ruedas rectas (0°) y avanza despacio: el parachoques derecho llega primero al cordón.',
      },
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
    idealSummary: 'Maniobra en 3 puntos ágil pegándose al muro sur del callejón.',
    easySummary: 'Maniobra de 3 puntos pausada: te detienes antes del pilar derecho, corriges medio metro en R y entras recto.',
    idealManeuver: [
      {
        speed: 2.0,
        steerDeg: 22,
        dur: 1.0,
        tag: '1ª · Pégate al sur',
        showPin: true,
        labelPos: 'top',
        coachTip: 'Pégate al muro sur del callejón para ganar el máximo radio antes de la esquina.',
      },
      {
        speed: 2.0,
        steerDeg: -22,
        dur: 1.0,
        tag: '1ª · Endereza',
        coachTip: 'Endereza paralelo al muro inferior antes de asomar al patio.',
      },
      {
        speed: 2.0,
        steerDeg: 0,
        dur: 2.95,
        tag: '1ª · Cruza esquina',
        coachTip: 'Avanza recto hasta que tu hombro supere por completo la esquina del edificio.',
      },
      {
        speed: 2.0,
        steerDeg: -36,
        dur: 1.4,
        tag: '1ª · Tope IZQ (3 pts)',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'Gira TODO a la izquierda (-36°) y frena antes de que el parachoques roce el pilar derecho.',
      },
      {
        speed: -2.0,
        steerDeg: 36,
        dur: 0.4,
        tag: 'R · Acomoda DER',
        showPin: true,
        labelPos: 'right',
        coachTip: 'Toque corto en Reversa con tope DERECHA (+36°) para terminar de apuntar al centro del portón.',
      },
      {
        speed: 2.0,
        steerDeg: -36,
        dur: 1.15,
        tag: '1ª · Cuadra IZQ',
        coachTip: 'Termina de alinear con 1ª a la izquierda mirando ambos pilares del garaje.',
      },
      {
        speed: 2.0,
        steerDeg: 0,
        dur: 1.6,
        tag: '1ª · Entra recto',
        showPin: true,
        labelPos: 'left',
        coachTip: 'Volante recto a 0° y entra centrado entre los pilares del garaje.',
      },
    ],
    easyManeuver: [
      {
        speed: 1.6,
        steerDeg: 22,
        dur: 1.25,
        tag: '1ª · Gana muro sur',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 1: Acércate suave al muro inferior para abrir tu radio de entrada.',
      },
      {
        speed: 1.6,
        steerDeg: -22,
        dur: 1.25,
        tag: '1ª · Paralelo al sur',
        coachTip: 'PASO 2: Nivela el auto recto junto al muro sur.',
      },
      {
        speed: 1.6,
        steerDeg: 0,
        dur: 3.76,
        tag: '1ª · Pasa esquina',
        coachTip: 'PASO 3: Avanza hasta ver despejada la boca completa del garaje a tu izquierda.',
      },
      {
        speed: 1.6,
        steerDeg: -36,
        dur: 1.75,
        tag: '1ª · Frena y gira IZQ',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'PASO 4: Gira TODO a la izquierda (-36°) y DETENTE con margen frente al pilar derecho.',
      },
      {
        speed: -1.6,
        steerDeg: 36,
        dur: 0.5,
        tag: 'R · Paso atrás DER',
        showPin: true,
        labelPos: 'right',
        coachTip: 'PASO 5: Gira en seco a tope DERECHA (+36°) y retrocede 80 cm: ¡eso te regala todo el ángulo que faltaba!',
      },
      {
        speed: 1.6,
        steerDeg: -36,
        dur: 1.44,
        tag: '1ª · Termina giro IZQ',
        coachTip: 'PASO 6: Vuelve a 1ª con giro izquierdo hasta quedar perpendicular al garaje.',
      },
      {
        speed: 1.6,
        steerDeg: 0,
        dur: 2.0,
        tag: '1ª · Entra 0°',
        showPin: true,
        labelPos: 'left',
        coachTip: 'PASO 7: Ruedas rectas (0°) y avanza al interior cuidando ambos espejos.',
      },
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
    idealSummary: 'Vuelta en K continua de taller en pasillo real de 6,25 m + entrada de cola junto a la RAM 1200.',
    easySummary: 'Vuelta en K guiada paso a paso girando el volante 100% detenido en cada cambio 1ª ↔ R.',
    idealManeuver: [
      { speed: 2.0, steerDeg: 0, dur: 0.4, tag: '1ª · Sube acceso', coachTip: 'Sube por la rampa oeste mirando el espejo derecho.' },
      { speed: 2.0, steerDeg: 36, dur: 2.95, tag: '1ª · Dobla DER', coachTip: 'Dobla 90° a la derecha manteniéndote pegado a la fila sur.' },
      { speed: 2.0, steerDeg: 0, dur: 3.4, tag: '1ª · Pegado abajo', showPin: true, labelPos: 'top', coachTip: 'Avanza bien pegado abajo (Territory → RAV4 → Peugeot 301) para ganar ancho de K.' },
      { speed: 2.0, steerDeg: -36, dur: 1.42, tag: '1ª · K1 IZQ', showPin: true, labelPos: 'left', coachTip: 'Al pasar el pilar saliente, gira TODO a la izquierda (-36°) hacia el Mercedes.' },
      { speed: -2.0, steerDeg: 36, dur: 0.76, tag: 'R · K2 DER', showPin: true, labelPos: 'right', coachTip: 'Frena antes del Mercedes, gira en seco TODO a la derecha (+36°) y retrocede.' },
      { speed: 2.0, steerDeg: -36, dur: 0.72, tag: '1ª · K3 IZQ', coachTip: 'Segundo avance corto con tope izquierda (-36°) para ganar ángulo en el pasillo.' },
      { speed: -2.0, steerDeg: 36, dur: 0.68, tag: 'R · K4 DER', coachTip: 'Último toque atrás con tope derecha (+36°) cuidando al Peugeot 301.' },
      { speed: 2.0, steerDeg: -36, dur: 2.24, tag: '1ª · Queda Oeste', showPin: true, labelPos: 'bottom', coachTip: 'Completa el giro en 1ª hasta quedar apuntando al Oeste (izquierda).' },
      { speed: -2.0, steerDeg: -28, dur: 1.0, tag: 'R · Alinea a X', showPin: true, labelPos: 'top', coachTip: 'En Reversa baja suavemente la cola (-28°) hacia el nicho junto a la RAM 1200.' },
      { speed: -2.0, steerDeg: 0, dur: 0.9, tag: 'R · Baja suave', coachTip: 'Mantén diagonal corta apuntando al centro de META X.' },
      { speed: -2.0, steerDeg: 28, dur: 1.0, tag: 'R · Endereza', coachTip: 'Contragira (+28°) para quedar paralelo a la RAM 1200.' },
      { speed: -2.0, steerDeg: 0, dur: 3.3, tag: 'R · Entra a META X', coachTip: 'Volante a 0° y retrocede recto cuidando la esquina de hormigón derecha.' },
    ],
    easyManeuver: [
      { speed: 1.7, steerDeg: 0, dur: 0.48, tag: '1ª · Sube acceso', coachTip: 'PASO 1: Sube despacio por el acceso oeste.' },
      { speed: 1.7, steerDeg: 36, dur: 3.47, tag: '1ª · Dobla DER', coachTip: 'PASO 2: Gira a la derecha quedando pegado a los autos de abajo.' },
      { speed: 1.7, steerDeg: 0, dur: 4.0, tag: '1ª · Avanza pegado abajo', showPin: true, labelPos: 'top', coachTip: 'PASO 3: Avanza recto hasta alinear tu hombro con el Peugeot 301 plateado.' },
      { speed: 1.7, steerDeg: -36, dur: 1.67, tag: '1ª · K1 IZQ lento', showPin: true, labelPos: 'left', coachTip: 'PASO 4: Frena, gira TODO a la izquierda (-36°) detenido y sube hacia el Mercedes.' },
      { speed: -1.7, steerDeg: 36, dur: 0.89, tag: 'R · K2 DER lento', showPin: true, labelPos: 'right', coachTip: 'PASO 5: ¡Frena! Gira volante detenido TODO a la derecha (+36°) y retrocede corto.' },
      { speed: 1.7, steerDeg: -36, dur: 0.85, tag: '1ª · K3 IZQ', coachTip: 'PASO 6: Frena, gira detenido TODO a la izquierda (-36°) y avanza medio metro.' },
      { speed: -1.7, steerDeg: 36, dur: 0.8, tag: 'R · K4 DER', coachTip: 'PASO 7: Frena, gira detenido TODO a la derecha (+36°) y retrocede medio metro.' },
      { speed: 1.7, steerDeg: -36, dur: 2.64, tag: '1ª · Queda mirando Oeste', showPin: true, labelPos: 'bottom', coachTip: 'PASO 8: Avanza con tope izquierda hasta quedar mirando hacia la salida.' },
      { speed: -1.7, steerDeg: -28, dur: 1.18, tag: 'R · Baja hacia X', showPin: true, labelPos: 'top', coachTip: 'PASO 9: En Reversa apunta la cola hacia el hueco debajo de la RAM 1200.' },
      { speed: -1.7, steerDeg: 0, dur: 1.06, tag: 'R · Recto suave', coachTip: 'PASO 10: Acércate en diagonal corta vigilando la columna esquina.' },
      { speed: -1.7, steerDeg: 28, dur: 1.18, tag: 'R · Endereza al nicho', coachTip: 'PASO 11: Iguala la línea de la RAM 1200 en tu espejo derecho.' },
      { speed: -1.7, steerDeg: 0, dur: 3.88, tag: 'R · Entra calmo a X', coachTip: 'PASO 12: Ruedas a 0° y retrocede hasta el fondo del cajón.' },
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
  // ==================== 5 NUEVOS CASOS DIFÍCILES (07 AL 11) ====================
  {
    id: 'paralelo-apretado',
    number: '07',
    shortTitle: 'Paralelo Apretado',
    title: '07 · Paralelo Apretado en Calle Estrecha (5,70 m + Furgón)',
    difficulty: 'Difícil · Paralelo Justo',
    worldW: 22.0,
    worldH: 13.5,
    start: { cx: 16.0, cy: 7.45, theta: 0 },
    target: {
      cx: 10.6,
      cy: 10.15,
      length: 5.75,
      width: 2.32,
      angle: 0,
      directionRule: 'match',
      directionLabel: 'Paralelo justo mirando a la derecha (margen < 55 cm)',
      angleTolDeg: 7.5,
    },
    hint: 'Hueco real de centro urbano: solo ~55 cm de margen adelante y atrás, más un furgón estacionado en la acera opuesta. Entra en R a 45° exactos, endereza corto y centra con un toque final en 1ª.',
    physicsNote: 'En huecos menores a 5,8 m el contragiro debe hacerse antes de que la rueda trasera toque el cordón, y casi siempre requiere un ajuste final de 30–50 cm en 1ª para repartir el espacio.',
    idealSummary: 'Entrada precisa a 45° con contragiro temprano y centrado corto.',
    easySummary: 'Pausas de volante en seco en cada hito para no tocar el furgón de enfrente ni el auto trasero.',
    idealManeuver: [
      {
        speed: -1.8,
        steerDeg: 36,
        dur: 1.1,
        tag: 'R · Tope DER',
        showPin: true,
        labelPos: 'top',
        coachTip: 'Ponte cerca del SUV delantero (~55 cm) y mete tope DERECHA (+36°) sin barrer al furgón.',
      },
      {
        speed: -1.8,
        steerDeg: 0,
        dur: 1.45,
        tag: 'R · Diagonal corta',
        showPin: true,
        labelPos: 'top',
        coachTip: 'Recto a 0° en diagonal corta: en huecos de 5,75 m no te metas demasiado profundo.',
      },
      {
        speed: -1.8,
        steerDeg: -36,
        dur: 1.1,
        tag: 'R · Tope IZQ',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'Contragira TODO a la izquierda (-36°) apenas tu parachoques libre la cola del SUV.',
      },
      {
        speed: 1.4,
        steerDeg: 0,
        dur: 0.2,
        tag: '1ª · Centra hueco',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'Toque de 30 cm en 1ª para repartir medio metro exacto adelante y atrás.',
      },
    ],
    easyManeuver: [
      {
        speed: -1.5,
        steerDeg: 36,
        dur: 1.32,
        tag: 'R · Tope DER lento',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 1: Gira detenido TODO a la derecha (+36°) y retrocede lento cuidando el furgón con la trompa.',
      },
      {
        speed: -1.5,
        steerDeg: 0,
        dur: 1.8,
        tag: 'R · Frena y pon 0°',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 2: ¡Frena a 45°! Endereza a 0° en seco antes de seguir bajando hacia el cordón.',
      },
      {
        speed: -1.5,
        steerDeg: -36,
        dur: 1.32,
        tag: 'R · Frena y tope IZQ',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'PASO 3: Frena al librar al SUV, gira TODO a la izquierda (-36°) en seco y mete la trompa.',
      },
      {
        speed: 1.3,
        steerDeg: 0,
        dur: 0.36,
        tag: '1ª · Reparte margen',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'PASO 4: Ruedas a 0° y avanza medio metro en 1ª para centrar perfecto.',
      },
    ],
    markings: {
      type: 'parallel',
      curbY: 11.4,
      roadTopY: 2.1,
      centerLineY: 6.1,
    },
    obstacles: [
      { id: 'top-curb', kind: 'curb', label: 'Vereda opuesta estrecha', cx: 11.0, cy: 1.05, w: 22.0, h: 2.1, angle: 0 },
      { id: 'bottom-curb', kind: 'curb', label: 'Cordón derecho', cx: 11.0, cy: 12.45, w: 22.0, h: 2.1, angle: 0 },
      { id: 'van-opp', kind: 'car', label: 'Furgón de reparto en doble fila', cx: 13.8, cy: 3.35, w: 5.1, h: 1.98, angle: 0, color: '#CBD3DF' },
      { id: 'car-opp-2', kind: 'car', label: 'Auto acera opuesta', cx: 6.8, cy: 3.35, w: 4.5, h: 1.8, angle: 0, color: '#4E5B6B' },
      { id: 'car-rear', kind: 'car', label: 'Sedán estacionado atrás', cx: 5.2, cy: 10.15, w: 4.55, h: 1.8, angle: 0, color: '#584B47' },
      { id: 'car-front', kind: 'car', label: 'SUV estacionado adelante', cx: 16.0, cy: 10.15, w: 4.55, h: 1.84, angle: 0, color: '#2F4E66' },
    ],
  },
  {
    id: 'paralelo-izquierdo',
    number: '08',
    shortTitle: 'Paralelo Izquierdo',
    title: '08 · Paralelo a la Izquierda (Calle 1 Sentido)',
    difficulty: 'Difícil · Lado Invertido',
    worldW: 22.0,
    worldH: 13.5,
    start: { cx: 16.0, cy: 5.95, theta: 0 },
    target: {
      cx: 10.5,
      cy: 3.35,
      length: 6.05,
      width: 2.34,
      angle: 0,
      directionRule: 'match',
      directionLabel: 'Paralelo sobre vereda IZQUIERDA (trompa a la derecha)',
      angleTolDeg: 7.5,
    },
    hint: '¡Espejo invertido! Estacionas sobre el cordón IZQUIERDO de una calle de un sentido: en Reversa gira primero a la IZQUIERDA (tope), endereza al cruzar la línea y haz contragiro a la DERECHA.',
    physicsNote: 'Al cambiar de lado, el cerebro suele girar el volante al revés por costumbre. Regla infalible: en reversa, gira el volante hacia el mismo lado donde está el cordón.',
    idealSummary: 'S simétrica invertida en 1 sola reversa hacia el cordón izquierdo.',
    easySummary: 'Regla anti-confusión con pausas: primero gira hacia el cordón (IZQ), recto 0°, contragiro DER y centra.',
    idealManeuver: [
      {
        speed: -2.0,
        steerDeg: -36,
        dur: 1.02,
        tag: 'R · Tope IZQ',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'El cordón está a tu IZQUIERDA: en Reversa gira primero TODO a la izquierda (-36°).',
      },
      {
        speed: -2.0,
        steerDeg: 0,
        dur: 1.32,
        tag: 'R · Recto 0°',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'Mira tu espejo DERECHO: al ver el frente del auto trasero, endereza a 0°.',
      },
      {
        speed: -2.0,
        steerDeg: 36,
        dur: 1.02,
        tag: 'R · Tope DER',
        showPin: true,
        labelPos: 'top',
        coachTip: 'Al librar el auto delantero con tu espejo izquierdo, contragira TODO a la derecha (+36°).',
      },
    ],
    easyManeuver: [
      {
        speed: -1.6,
        steerDeg: -36,
        dur: 1.28,
        tag: 'R · Tope IZQ lento',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'PASO 1: Regla fácil: gira el volante hacia donde está la vereda (IZQUIERDA -36°) y retrocede a 45°.',
      },
      {
        speed: -1.6,
        steerDeg: 0,
        dur: 1.65,
        tag: 'R · Frena y pon 0°',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'PASO 2: Frena a 45°, pon ruedas rectas (0°) y sube en diagonal hacia la vereda izquierda.',
      },
      {
        speed: -1.6,
        steerDeg: 36,
        dur: 1.28,
        tag: 'R · Frena y tope DER',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 3: Frena al pasar el parachoques vecino, gira TODO a la derecha (+36°) y guarda la trompa.',
      },
      {
        speed: 1.4,
        steerDeg: 0,
        dur: 0.42,
        tag: '1ª · Centra',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 4: Pon 1ª a 0° y avanza medio metro para quedar centrado entre ambos autos.',
      },
    ],
    markings: {
      type: 'parallel-left',
      curbY: 2.1,
      roadBottomY: 11.4,
      centerLineY: 7.2,
    },
    obstacles: [
      { id: 'top-curb', kind: 'curb', label: 'Vereda izquierda (1 sentido)', cx: 11.0, cy: 1.05, w: 22.0, h: 2.1, angle: 0 },
      { id: 'bottom-curb', kind: 'curb', label: 'Vereda derecha', cx: 11.0, cy: 12.45, w: 22.0, h: 2.1, angle: 0 },
      { id: 'car-rear-l', kind: 'car', label: 'Auto atrás (acera izq.)', cx: 4.95, cy: 3.35, w: 4.55, h: 1.8, angle: 0, color: '#45596B' },
      { id: 'car-front-l', kind: 'car', label: 'Auto adelante (acera izq.)', cx: 16.05, cy: 3.35, w: 4.55, h: 1.8, angle: 0, color: '#614D44' },
      { id: 'car-right-1', kind: 'car', label: 'Auto estacionado acera derecha', cx: 12.2, cy: 10.1, w: 4.6, h: 1.84, angle: 0, color: '#535B68' },
      { id: 'planter', kind: 'pillar', label: 'Jardinera de hormigón', cx: 18.8, cy: 10.3, w: 1.4, h: 1.2, angle: 0 },
    ],
  },
  {
    id: 'bateria-columnas',
    number: '09',
    shortTitle: 'Doble Columna',
    title: '09 · Batería 90° Entre Dos Columnas (Pasillo Angosto)',
    difficulty: 'Experto · Doble Pilar',
    worldW: 22.0,
    worldH: 14.2,
    start: { cx: 14.55, cy: 5.2, theta: 0 },
    target: {
      cx: 10.4,
      cy: 10.6,
      length: 5.25,
      width: 2.65,
      angle: -Math.PI / 2,
      directionRule: 'match',
      directionLabel: 'De reversa entre ambas columnas (trompa al pasillo)',
      angleTolDeg: 7.5,
    },
    hint: 'Dos columnas de hormigón protegen el cajón y hay autos estacionados enfrente. Usa el pasillo completo abriéndote ligeramente antes de girar en R a tope a la derecha para enhebrar el eje trasero justo al centro.',
    physicsNote: 'Con dos pilares frontales de 56 cm, entrar con el más mínimo ángulo cruzado hará que tus espejos o puertas traseras toquen uno de los pilares: endereza a 0° en cuanto la cola cruce la boca.',
    idealSummary: 'Enhebrado directo de 1 sola reversa justo al centro de ambas columnas.',
    easySummary: 'Técnica Escuela en 2 pasos: gira parcial, avanza 1 m en 1ª para alinear ambos espejos con los pilares y entra recto.',
    idealManeuver: [
      {
        speed: 1.8,
        steerDeg: 0,
        dur: 0.45,
        tag: '1ª · Toma marca',
        showPin: true,
        labelPos: 'left',
        coachTip: 'Avanza hasta que tu hombro supere la segunda columna (derecha).',
      },
      {
        speed: -1.8,
        steerDeg: 36,
        dur: 3.28,
        tag: 'R · Tope DER',
        showPin: true,
        labelPos: 'right',
        coachTip: 'Retrocede con tope DERECHA (+36°) cuidando la trompa contra los autos de enfrente.',
      },
      {
        speed: -1.8,
        steerDeg: 0,
        dur: 1.55,
        tag: 'R · Recto entre pilares',
        showPin: true,
        labelPos: 'right',
        coachTip: 'Endereza a 0° exacto al cruzar entre los dos pilares de hormigón.',
      },
    ],
    easyManeuver: [
      {
        speed: 1.5,
        steerDeg: 0,
        dur: 0.6,
        tag: '1ª · Pasa columna',
        showPin: true,
        labelPos: 'left',
        coachTip: 'PASO 1: Avanza suave pasando la columna derecha.',
      },
      {
        speed: -1.5,
        steerDeg: 36,
        dur: 3.2,
        tag: 'R · Gira 70° DER',
        showPin: true,
        labelPos: 'right',
        coachTip: 'PASO 2: Retrocede con tope DERECHA (+36°) y FRENA antes de arriesgar el espejo contra la columna.',
      },
      {
        speed: 1.5,
        steerDeg: -36,
        dur: 0.73,
        tag: '1ª · Cuadra frente a pilares',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 3: Avanza ~1 m en 1ª con tope IZQUIERDA (-36°): ahora ves ambas columnas simétricas en tus espejos.',
      },
      {
        speed: -1.5,
        steerDeg: 0,
        dur: 3.4,
        tag: 'R · Entra recto 0°',
        showPin: true,
        labelPos: 'right',
        coachTip: 'PASO 4: Con ruedas 100% rectas (0°), retrocede tranquilo entre ambas columnas sin riesgo de roce.',
      },
    ],
    markings: {
      type: 'bay-bottom',
      bayTopY: 7.95,
      bayBottomY: 13.3,
      aisleTopY: 2.6,
      baysX: [3.2, 6.0, 9.05, 11.75, 14.6, 17.5],
    },
    obstacles: [
      { id: 'top-wall', kind: 'wall', label: 'Muro norte subterráneo', cx: 11.0, cy: 0.45, w: 22.0, h: 0.9, angle: 0 },
      { id: 'bot-wall', kind: 'wall', label: 'Muro fondo cajones', cx: 11.0, cy: 13.75, w: 22.0, h: 0.9, angle: 0 },
      { id: 'opp-car-1', kind: 'car', label: 'Auto estacionado enfrente', cx: 8.5, cy: 1.9, w: 4.55, h: 1.78, angle: 0, color: '#586270' },
      { id: 'opp-car-2', kind: 'car', label: 'SUV enfrente', cx: 15.2, cy: 1.9, w: 4.7, h: 1.84, angle: 0, color: '#394D5C' },
      { id: 'pillar-l', kind: 'pillar', label: 'Columna izquierda', cx: 8.65, cy: 8.35, w: 0.56, h: 0.56, angle: 0 },
      { id: 'pillar-r', kind: 'pillar', label: 'Columna derecha', cx: 12.15, cy: 8.35, w: 0.56, h: 0.56, angle: 0 },
      { id: 'car-l', kind: 'car', label: 'Auto vecino izquierdo', cx: 7.25, cy: 10.65, w: 4.55, h: 1.8, angle: -Math.PI / 2, color: '#465466' },
      { id: 'car-r', kind: 'car', label: 'Auto vecino derecho', cx: 13.45, cy: 10.65, w: 4.55, h: 1.8, angle: -Math.PI / 2, color: '#615145' },
    ],
  },
  {
    id: 'callejon-k-reversa',
    number: '10',
    shortTitle: 'Callejón K-Turn',
    title: '10 · Callejón sin Salida (Vuelta en K + Muelle de Cola)',
    difficulty: 'Experto · Vuelta en K',
    worldW: 23.5,
    worldH: 14.5,
    start: { cx: 5.2, cy: 9.0, theta: 0 },
    target: {
      cx: 19.8,
      cy: 7.25,
      length: 5.25,
      width: 2.75,
      angle: Math.PI,
      directionRule: 'match',
      directionLabel: 'De cola dentro del muelle (trompa mirando a la salida oeste)',
      angleTolDeg: 8.0,
    },
    hint: 'Entras a un patio cerrado donde no puedes girar en U de una vez. Haz una vuelta en K limpia (1ª tope IZQ → R tope DER → 1ª tope IZQ hasta mirar al Oeste) y retrocede recto hacia el muelle.',
    physicsNote: 'La vuelta en K (3 puntos) es la maniobra más útil en pasajes sin salida: aprovecha siempre el giro completo con el auto detenido antes de soltar el embrague.',
    idealSummary: 'Vuelta en K rápida de 3 tiempos en el centro del patio + entrada fluida al muelle.',
    easySummary: 'Vuelta en K con paradas completas para girar el volante en seco y alinear espejos al muelle.',
    idealManeuver: [
      { speed: 2.0, steerDeg: 0, dur: 2.3, tag: '1ª · Entra al patio', showPin: true, labelPos: 'bottom', coachTip: 'Supera el furgón estacionado abajo antes de iniciar tu vuelta en K.' },
      { speed: 2.0, steerDeg: -36, dur: 1.95, tag: '1ª · K1 Tope IZQ', showPin: true, labelPos: 'left', coachTip: 'Gira TODO a la izquierda (-36°) subiendo hacia el muro norte sin tocar el contenedor.' },
      { speed: -2.0, steerDeg: 36, dur: 1.75, tag: 'R · K2 Tope DER', showPin: true, labelPos: 'right', coachTip: 'Invierte a Reversa con TODO a la derecha (+36°) rotando la cola hacia el muelle.' },
      { speed: 2.0, steerDeg: -36, dur: 2.2, tag: '1ª · K3 Queda Oeste', showPin: true, labelPos: 'bottom', coachTip: 'Vuelve a 1ª con tope izquierda (-36°) hasta quedar mirando a la salida oeste.' },
      { speed: -2.0, steerDeg: 24, dur: 1.1, tag: 'R · Alinea al muelle', showPin: true, labelPos: 'top', coachTip: 'Corrige suave (+24°) en Reversa para centrar la cola con la boca del muelle.' },
      { speed: -2.0, steerDeg: -24, dur: 1.1, tag: 'R · Endereza', coachTip: 'Contragira suave (-24°) dejando la carrocería paralela a los muros.' },
      { speed: -2.0, steerDeg: 0, dur: 4.42, tag: 'R · Retrocede al muelle', showPin: true, labelPos: 'top', coachTip: 'Volante a 0° y entra recto hasta el fondo del muelle.' },
    ],
    easyManeuver: [
      { speed: 1.6, steerDeg: 0, dur: 2.88, tag: '1ª · Avanza al centro', showPin: true, labelPos: 'bottom', coachTip: 'PASO 1: Avanza hasta el centro despejado del patio pasando el furgón.' },
      { speed: 1.6, steerDeg: -36, dur: 2.44, tag: '1ª · K1 IZQ lento', showPin: true, labelPos: 'left', coachTip: 'PASO 2: Frena, gira TODO a la izquierda (-36°) en seco y avanza hacia arriba.' },
      { speed: -1.6, steerDeg: 36, dur: 2.19, tag: 'R · K2 DER lento', showPin: true, labelPos: 'right', coachTip: 'PASO 3: ¡Frena! Gira detenido TODO a la derecha (+36°) y retrocede mirando atrás.' },
      { speed: 1.6, steerDeg: -36, dur: 2.75, tag: '1ª · K3 Apunta Oeste', showPin: true, labelPos: 'bottom', coachTip: 'PASO 4: Frena, gira detenido TODO a la izquierda (-36°) y completa los 180°.' },
      { speed: -1.6, steerDeg: 24, dur: 1.38, tag: 'R · Corrige suave', showPin: true, labelPos: 'top', coachTip: 'PASO 5: Sube ligeramente la cola (+24°) para apuntar al centro del muelle.' },
      { speed: -1.6, steerDeg: -24, dur: 1.38, tag: 'R · Nivela espejos', coachTip: 'PASO 6: Iguala ambos muros del muelle en tus espejos.' },
      { speed: -1.6, steerDeg: 0, dur: 5.5, tag: 'R · Entra recto 0°', showPin: true, labelPos: 'top', coachTip: 'PASO 7: Pon volante en 0° y retrocede recto hasta la zona verde.' },
    ],
    markings: {
      type: 'alley-dock',
      dockX: 17.0,
      dockTopY: 5.85,
      dockBottomY: 8.65,
    },
    obstacles: [
      { id: 'top-wall', kind: 'wall', label: 'Muro norte del patio', cx: 11.75, cy: 0.5, w: 23.5, h: 1.0, angle: 0 },
      { id: 'bot-wall', kind: 'wall', label: 'Muro sur del patio', cx: 11.75, cy: 14.0, w: 23.5, h: 1.0, angle: 0 },
      { id: 'east-wall', kind: 'wall', label: 'Muro fondo del muelle', cx: 23.0, cy: 7.25, w: 1.0, h: 14.5, angle: 0 },
      { id: 'dock-top', kind: 'wall', label: 'Muro superior del muelle', cx: 19.75, cy: 3.25, w: 5.5, h: 4.8, angle: 0 },
      { id: 'dock-bot', kind: 'wall', label: 'Muro inferior del muelle', cx: 19.75, cy: 11.25, w: 5.5, h: 4.8, angle: 0 },
      { id: 'west-top', kind: 'wall', label: 'Muro callejón superior', cx: 2.4, cy: 3.1, w: 4.8, h: 4.6, angle: 0 },
      { id: 'dumpster', kind: 'pillar', label: 'Contenedor metálico', cx: 15.6, cy: 2.15, w: 2.0, h: 1.4, angle: 0 },
      { id: 'parked-van', kind: 'car', label: 'Furgón estacionado sur', cx: 8.2, cy: 12.45, w: 4.8, h: 1.88, angle: 0, color: '#5D6673' },
    ],
  },
  {
    id: 'espina-45-reversa',
    number: '11',
    shortTitle: 'Diagonal 45° (R)',
    title: '11 · Diagonal 45° de Reversa (Salida Lista a Avenida)',
    difficulty: 'Difícil · Reversa 45°',
    worldW: 22.0,
    worldH: 14.0,
    start: { cx: 18.6, cy: 9.0, theta: 0 },
    target: {
      cx: 10.6,
      cy: 4.3,
      length: 5.35,
      width: 2.7,
      angle: Math.PI / 4,
      directionRule: 'match',
      directionLabel: 'De reversa en diagonal (+45° mirando hacia la salida)',
      angleTolDeg: 8.0,
    },
    hint: 'Estacionamiento en espina de reversa: pasa el cajón, pon Reversa (R), gira a la IZQUIERDA hasta marcar +45° exactos y endereza a 0° para entrar recto entre los dos SUV con la trompa lista para salir.',
    physicsNote: 'Estacionar en diagonal de reversa es mucho más seguro al salir a una avenida con tráfico porque tienes visibilidad directa hacia adelante sin retroceder a ciegas.',
    idealSummary: 'Arco limpio en Reversa (-32°) directo a +45°.',
    easySummary: 'Medio giro pausado en Reversa (-30°) + parada para cuadrar rieles amarillos en los espejos.',
    idealManeuver: [
      {
        speed: -2.0,
        steerDeg: -32,
        dur: 1.71,
        tag: 'R · Gira IZQ 45°',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'En Reversa gira a la IZQUIERDA (-32°) para meter la cola entre ambos SUV a +45°.',
      },
      {
        speed: -2.0,
        steerDeg: 0,
        dur: 2.95,
        tag: 'R · Recto al cajón',
        showPin: true,
        labelPos: 'left',
        coachTip: 'Apenas quedes paralelo a los SUV vecinos, pon 0° y retrocede hasta antes del cordón.',
      },
    ],
    easyManeuver: [
      {
        speed: -1.6,
        steerDeg: -30,
        dur: 2.31,
        tag: 'R · Giro suave IZQ',
        showPin: true,
        labelPos: 'bottom',
        coachTip: 'PASO 1: Gira detenido a -30° IZQUIERDA y retrocede lento hasta ver las líneas amarillas paralelas.',
      },
      {
        speed: -1.6,
        steerDeg: 0,
        dur: 3.72,
        tag: 'R · Frena y entra 0°',
        showPin: true,
        labelPos: 'left',
        coachTip: 'PASO 2: ¡Frena! Pon ruedas a 0° y retrocede recto: quedarás listo para salir de frente a la avenida.',
      },
    ],
    markings: {
      type: 'diagonal-45-rev',
      curbY: 1.05,
      laneBottomY: 13.0,
      centersX: [6.8, 10.6, 14.4, 18.2],
      centerY: 4.3,
    },
    obstacles: [
      { id: 'top-curb', kind: 'curb', label: 'Vereda / Tope trasero', cx: 11.0, cy: 0.52, w: 22.0, h: 1.05, angle: 0 },
      { id: 'bot-curb', kind: 'curb', label: 'Borde inferior avenida', cx: 11.0, cy: 13.5, w: 22.0, h: 1.0, angle: 0 },
      { id: 'diag-l', kind: 'car', label: 'SUV diagonal izquierdo', cx: 6.8, cy: 4.3, w: 4.6, h: 1.84, angle: Math.PI / 4, color: '#475669' },
      { id: 'diag-r1', kind: 'car', label: 'SUV diagonal derecho', cx: 14.4, cy: 4.3, w: 4.6, h: 1.84, angle: Math.PI / 4, color: '#615146' },
      { id: 'diag-r2', kind: 'car', label: 'Auto diagonal fondo', cx: 18.2, cy: 4.3, w: 4.5, h: 1.8, angle: Math.PI / 4, color: '#3E575E' },
    ],
  },
  {
    id: 'porton-pasaje',
    number: '12',
    shortTitle: 'Portón de Casa',
    title: '12 · Portón de Casa en Pasaje Angosto (Poste + Vereda)',
    difficulty: 'Caso Real · Casa y Poste',
    worldW: 22.5,
    worldH: 15.0,
    start: { cx: 4.6, cy: 5.45, theta: 0 },
    target: {
      cx: 10.4,
      cy: 11.9,
      length: 5.2,
      width: 2.7,
      angle: -Math.PI / 2,
      directionRule: 'match',
      directionLabel: 'De cola dentro del cobertizo de casa (trompa mirando al pasaje)',
      angleTolDeg: 8.0,
    },
    hint: 'El clásico desafío diario de barrio: meter el auto de cola a tu casa desde un pasaje angosto con autos estacionados, taza de árbol a un lado y el poste de luz justo junto al portón corredizo.',
    physicsNote: 'Compare las 2 Rutas Fantasma: la Ruta Ideal usa el “Gancho en J” (abrir la trompa al hueco opuesto para entrar en 1 sola reversa), mientras la Ruta Fácil enseña cómo pasar recto, cuadrar con 1 metro en 1ª y entrar derecho.',
    idealSummary: 'Técnica Pro “Gancho en J”: abres la trompa hacia el hueco opuesto para orientar la cola y entrar en 1 sola reversa.',
    easySummary: 'Técnica Escuela en 2 pasos: pasas recto, giras parcial en R, avanzas 1 m en 1ª para cuadrar frente al portón y entras a 0°.',
    idealManeuver: [
      {
        speed: 2.0,
        steerDeg: 0,
        dur: 3.0,
        tag: '1ª · Llega al portón',
        showPin: true,
        labelPos: 'top',
        coachTip: 'Avanza por el pasaje hasta que tu eje trasero llegue a la altura del portón de tu casa.',
      },
      {
        speed: 2.0,
        steerDeg: -36,
        dur: 1.2,
        tag: '1ª · Gancho IZQ',
        showPin: true,
        labelPos: 'top',
        coachTip: '¡Secreto Pro! Abre la trompa a la IZQUIERDA (-36°) aprovechando el hueco sin autos enfrente: tu cola ya apunta al portón.',
      },
      {
        speed: -2.0,
        steerDeg: 36,
        dur: 1.75,
        tag: 'R · Tope DER',
        showPin: true,
        labelPos: 'right',
        coachTip: 'Pon Reversa con tope DERECHA (+36°) rodeando limpio el poste de luz por tu espejo derecho.',
      },
      {
        speed: -2.0,
        steerDeg: 0,
        dur: 2.6,
        tag: 'R · Recto a casa',
        showPin: true,
        labelPos: 'right',
        coachTip: 'Endereza a 0° antes de cruzar los pilares de la reja y entra suave al cobertizo en 1 sola reversa.',
      },
    ],
    easyManeuver: [
      {
        speed: 1.5,
        steerDeg: -22,
        dur: 0.9,
        tag: '1ª · Toma centro',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 1: Sepárate un poco de los autos de tu vereda tomando la mitad norte del pasaje.',
      },
      {
        speed: 1.5,
        steerDeg: 22,
        dur: 0.9,
        tag: '1ª · Nivela recto',
        coachTip: 'PASO 2: Queda paralelo al pasaje para tener referencias fáciles.',
      },
      {
        speed: 1.5,
        steerDeg: 0,
        dur: 5.0,
        tag: '1ª · Pasa el poste',
        showPin: true,
        labelPos: 'top',
        coachTip: 'PASO 3: Avanza recto pasando el poste de luz con tu parachoques trasero.',
      },
      {
        speed: -1.5,
        steerDeg: 36,
        dur: 3.2,
        tag: 'R · Gira 70° DER',
        showPin: true,
        labelPos: 'right',
        coachTip: 'PASO 4: Gira detenido TODO a la derecha (+36°) y retrocede; FRENA antes de acercarte a la reja o al árbol.',
      },
      {
        speed: 1.5,
        steerDeg: -36,
        dur: 0.73,
        tag: '1ª · Cuadra frente a reja',
        showPin: true,
        labelPos: 'left',
        coachTip: 'PASO 5: Avanza 1 m en 1ª girando TODO a la izquierda (-36°) para quedar 100% derecho frente a tu portón.',
      },
      {
        speed: -1.5,
        steerDeg: 0,
        dur: 4.2,
        tag: 'R · Entra recto 0°',
        showPin: true,
        labelPos: 'right',
        coachTip: 'PASO 6: Con ruedas en 0°, cruza el rebaje de vereda mirando ambos pilares del portón hasta guardar el auto.',
      },
    ],
    markings: {
      type: 'house-driveway',
      curbY: 8.45,
      gateY: 9.5,
      gateLeftX: 8.9,
      gateRightX: 11.9,
      pasajeCenterY: 4.85,
    },
    obstacles: [
      { id: 'top-curb', kind: 'curb', label: 'Vereda norte del pasaje', cx: 11.25, cy: 0.55, w: 22.5, h: 1.1, angle: 0 },
      { id: 'opp-car-l', kind: 'car', label: 'Hatchback vecino enfrente', cx: 4.5, cy: 2.1, w: 4.35, h: 1.76, angle: 0, color: '#4B5B6E' },
      { id: 'opp-car-r', kind: 'car', label: 'Sedán vecino enfrente', cx: 18.8, cy: 2.1, w: 4.45, h: 1.78, angle: 0, color: '#5D5248' },
      { id: 'parked-own-l', kind: 'car', label: 'Auto estacionado junto a tu vereda', cx: 4.2, cy: 7.55, w: 4.4, h: 1.76, angle: 0, color: '#3E5763' },
      { id: 'parked-own-r', kind: 'car', label: 'SUV del vecino derecho', cx: 18.8, cy: 7.55, w: 4.6, h: 1.82, angle: 0, color: '#535A66' },
      { id: 'tree-box', kind: 'pillar', label: 'Taza de árbol en vereda', cx: 7.75, cy: 8.75, w: 0.62, h: 0.62, angle: 0 },
      { id: 'utility-pole', kind: 'pillar', label: 'Poste de luz junto al portón', cx: 12.45, cy: 8.75, w: 0.44, h: 0.44, angle: 0 },
      { id: 'fence-l', kind: 'wall', label: 'Reja y pilar izquierdo del portón', cx: 4.45, cy: 9.5, w: 8.9, h: 0.45, angle: 0 },
      { id: 'fence-r', kind: 'wall', label: 'Reja y pilar derecho del portón', cx: 17.2, cy: 9.5, w: 10.6, h: 0.45, angle: 0 },
      { id: 'yard-l', kind: 'wall', label: 'Muro lateral izquierdo antejardín', cx: 8.2, cy: 12.2, w: 0.7, h: 5.0, angle: 0 },
      { id: 'yard-r', kind: 'wall', label: 'Muro lateral derecho antejardín', cx: 12.6, cy: 12.2, w: 0.7, h: 5.0, angle: 0 },
      { id: 'house-back', kind: 'wall', label: 'Muro fondo del cobertizo', cx: 11.25, cy: 14.6, w: 22.5, h: 0.8, angle: 0 },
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
 * Integra la secuencia cinemática Ackermann exacta (`idealManeuver` o `easyManeuver`)
 * usando el Mazda 3 Sedán de referencia (4,66 m, batalla 2,725 m) para producir:
 *  - segmentos 100 % conducibles sin roces (marcha + ángulo + curva),
 *  - hitos numerados en el mapa (`milestones`),
 *  - pasos pedagógicos interactivos (`steps`) con `coachTip` y puntos objetivo para Modo "¡Sígueme!",
 *  - fotogramas a 25 Hz (`frames`) con pausas reales de giro de volante detenido en Ruta Fácil.
 */
export function computeIdealTrajectory(challenge, baseVehicle = PARKING_VEHICLES[0], routeMode = 'perfect') {
  const isEasy = routeMode === 'easy';
  const segs =
    isEasy && Array.isArray(challenge.easyManeuver) && challenge.easyManeuver.length
      ? challenge.easyManeuver
      : challenge.idealManeuver || [];
  if (!segs.length) {
    return { segments: [], milestones: [], steps: [], frames: [], totalDuration: 0, routeMode };
  }

  let { rx, ry } = bodyCenterToRearAxle(challenge.start.cx, challenge.start.cy, challenge.start.theta, baseVehicle);
  let th = challenge.start.theta;
  let prevSteer = 0;
  let prevGear = segs[0]?.speed < 0 ? 'R' : '1';
  const segments = [];
  const milestones = [];
  const steps = [];
  const dt = 0.04;

  const firstSteer = Math.max(-baseVehicle.maxSteerDeg, Math.min(baseVehicle.maxSteerDeg, segs[0]?.steerDeg ?? 0));
  const frames = [
    {
      t: 0,
      rx,
      ry,
      theta: th,
      steerDeg: isEasy ? 0 : firstSteer,
      gear: prevGear,
      speed: 0,
      tag: segs[0]?.tag || 'Inicio',
      coachTip: segs[0]?.coachTip || challenge.hint || '',
      stepIdx: 0,
      isPause: isEasy && Math.abs(firstSteer) > 1,
    },
  ];

  let pinNum = 1;
  let elapsed = 0;

  for (let s = 0; s < segs.length; s++) {
    const seg = segs[s];
    const pts = [{ x: rx, y: ry }];
    const moveSteps = Math.max(1, Math.round(seg.dur / dt));
    const clampedSteer = Math.max(-baseVehicle.maxSteerDeg, Math.min(baseVehicle.maxSteerDeg, seg.steerDeg));
    const rad = (clampedSteer * Math.PI) / 180;
    const gear = seg.speed < 0 ? 'R' : '1';
    const coachTip = seg.coachTip || challenge.hint || '';
    const tStart = elapsed;
    const startX = rx;
    const startY = ry;
    const startTheta = th;

    // En Ruta Fácil, cuando cambia el ángulo de volante o la marcha, animamos 0.52s de "giro detenido"
    // para enseñar el hábito real de escuela: frenar, girar el volante en seco y recién mover el auto.
    const needsWheelPause =
      isEasy && (Math.abs(clampedSteer - prevSteer) >= 8 || (s > 0 && gear !== prevGear));
    if (needsWheelPause) {
      const pauseSteps = 13; // 0.52 s
      for (let p = 1; p <= pauseSteps; p++) {
        const u = p / pauseSteps;
        elapsed += dt;
        frames.push({
          t: elapsed,
          rx,
          ry,
          theta: th,
          steerDeg: prevSteer + (clampedSteer - prevSteer) * u,
          gear,
          speed: 0,
          tag: `Frena · Gira volante a ${clampedSteer > 0 ? `+${Math.round(clampedSteer)}° DER` : clampedSteer < 0 ? `${Math.round(clampedSteer)}° IZQ` : '0° Recto'}`,
          coachTip,
          stepIdx: s,
          isPause: true,
        });
      }
    }

    const tMoveStart = elapsed;
    let milestoneNum = null;

    if (seg.showPin) {
      milestoneNum = pinNum++;
      milestones.push({
        num: milestoneNum,
        stepIdx: s,
        x: rx,
        y: ry,
        theta: th,
        gear,
        steerDeg: clampedSteer,
        tag: seg.tag,
        coachTip,
        labelPos: seg.labelPos || 'right',
        t: tStart,
      });
    }

    for (let i = 0; i < moveSteps; i++) {
      rx += seg.speed * Math.cos(th) * dt;
      ry += seg.speed * Math.sin(th) * dt;
      th += (seg.speed / baseVehicle.wheelbase) * Math.tan(rad) * dt;
      elapsed += dt;
      frames.push({
        t: elapsed,
        rx,
        ry,
        theta: th,
        steerDeg: clampedSteer,
        gear,
        speed: seg.speed,
        tag: seg.tag || (gear === 'R' ? 'Reversa' : '1ª'),
        coachTip,
        stepIdx: s,
        isPause: false,
      });
      if (i % 2 === 1 || i === moveSteps - 1) {
        pts.push({ x: rx, y: ry });
      }
    }

    steps.push({
      num: s + 1,
      pinNum: milestoneNum,
      stepIdx: s,
      tStart,
      tMoveStart,
      tEnd: elapsed,
      startX,
      startY,
      startTheta,
      endX: rx,
      endY: ry,
      endTheta: th,
      gear,
      steerDeg: clampedSteer,
      tag: seg.tag || `Paso ${s + 1}`,
      coachTip,
    });

    segments.push({ gear, steerDeg: clampedSteer, tag: seg.tag, coachTip, stepIdx: s, pts });
    prevSteer = clampedSteer;
    prevGear = gear;
  }

  return {
    segments,
    milestones,
    steps,
    frames,
    totalDuration: elapsed,
    routeMode,
    summary: isEasy ? challenge.easySummary : challenge.idealSummary,
  };
}

/**
 * Convierte una grabación real del jugador en una trayectoria fantasma reproducible ("Mi Fantasma").
 */
export function buildPersonalGhostTrajectory(recordedFrames = []) {
  if (!Array.isArray(recordedFrames) || recordedFrames.length < 2) return null;
  const segments = [];
  const milestones = [];
  const steps = [];
  let curGear = recordedFrames[0].gear || '1';
  let curPts = [{ x: recordedFrames[0].rx, y: recordedFrames[0].ry }];
  let segStartIdx = 0;
  let pinNum = 1;

  const frames = recordedFrames.map((f, idx) => ({
    ...f,
    tag: f.gear === 'R' ? 'Tu Reversa' : 'Tu Avance 1ª',
    coachTip: 'Tu mejor maniobra guardada en este desafío: compárala con la Ruta Ideal o supérala.',
    stepIdx: 0,
    isPause: Math.abs(f.speed || 0) < 0.05,
    _idx: idx,
  }));

  for (let i = 1; i < frames.length; i++) {
    const f = frames[i];
    if (f.gear !== curGear || i === frames.length - 1) {
      curPts.push({ x: f.rx, y: f.ry });
      const sf = frames[segStartIdx];
      const stepIdx = segments.length;
      for (let k = segStartIdx; k <= i; k++) frames[k].stepIdx = stepIdx;
      const tag = curGear === 'R' ? 'Tu Reversa' : 'Tu 1ª';
      milestones.push({
        num: pinNum++,
        stepIdx,
        x: sf.rx,
        y: sf.ry,
        theta: sf.theta,
        gear: curGear,
        steerDeg: Math.round(sf.steerDeg || 0),
        tag,
        coachTip: 'Punto de cambio de marcha en tu mejor estacionamiento.',
        labelPos: curGear === 'R' ? 'right' : 'left',
        t: sf.t,
      });
      steps.push({
        num: stepIdx + 1,
        pinNum: pinNum - 1,
        stepIdx,
        tStart: sf.t,
        tMoveStart: sf.t,
        tEnd: f.t,
        startX: sf.rx,
        startY: sf.ry,
        startTheta: sf.theta,
        endX: f.rx,
        endY: f.ry,
        endTheta: f.theta,
        gear: curGear,
        steerDeg: Math.round(sf.steerDeg || 0),
        tag,
        coachTip: 'Tramo de tu mejor estacionamiento guardado.',
      });
      segments.push({ gear: curGear, steerDeg: sf.steerDeg || 0, tag, stepIdx, pts: curPts });
      curGear = f.gear;
      curPts = [{ x: f.rx, y: f.ry }];
      segStartIdx = i;
    } else if (i % 2 === 0) {
      curPts.push({ x: f.rx, y: f.ry });
    }
  }

  return {
    segments,
    milestones,
    steps,
    frames,
    totalDuration: frames[frames.length - 1].t || 0.1,
    routeMode: 'personal',
    summary: 'Tu propia ruta fantasma grabada al completar este estacionamiento.',
  };
}

/**
 * Mide en vivo qué tan fielmente el jugador va siguiendo la Ruta Fantasma activa.
 */
export function computeGhostComparison(rx, ry, theta, traj) {
  const frames = traj?.frames;
  if (!frames?.length) return null;
  let bestDist = Infinity;
  let bestFrame = frames[0];
  // Stride 2 (~0.08s) for ultra-fast O(N) check inside rAF
  for (let i = 0; i < frames.length; i += 2) {
    const f = frames[i];
    const d = Math.hypot(rx - f.rx, ry - f.ry);
    if (d < bestDist) {
      bestDist = d;
      bestFrame = f;
    }
  }
  const last = frames[frames.length - 1];
  const dLast = Math.hypot(rx - last.rx, ry - last.ry);
  if (dLast < bestDist) {
    bestDist = dLast;
    bestFrame = last;
  }
  const angleDiffDeg = Math.abs(normalizeAngle(theta - bestFrame.theta)) * (180 / Math.PI);
  const distScore = Math.max(0, 100 - bestDist * 42);
  const angScore = Math.max(0, 100 - angleDiffDeg * 1.4);
  const syncPct = Math.round(distScore * 0.72 + angScore * 0.28);
  return {
    distCm: Math.round(bestDist * 100),
    angleDiffDeg: Math.round(angleDiffDeg),
    syncPct,
    nearestTime: bestFrame.t,
    stepIdx: bestFrame.stepIdx ?? 0,
  };
}

/**
 * Interpola la pose exacta del Auto Fantasma (Ghost Car) en un instante t (segundos).
 */
export function sampleGhostFrame(traj, timeSec) {
  const frames = traj?.frames;
  if (!frames || !frames.length) return null;
  if (timeSec <= 0) return frames[0];
  const last = frames[frames.length - 1];
  if (timeSec >= last.t) return last;

  // Binary search for frame bracket
  let lo = 0;
  let hi = frames.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (frames[mid].t <= timeSec) lo = mid;
    else hi = mid;
  }
  const a = frames[lo];
  const b = frames[hi];
  const span = Math.max(1e-6, b.t - a.t);
  const u = Math.max(0, Math.min(1, (timeSec - a.t) / span));
  const dTheta = normalizeAngle(b.theta - a.theta);
  return {
    t: timeSec,
    rx: a.rx + (b.rx - a.rx) * u,
    ry: a.ry + (b.ry - a.ry) * u,
    theta: a.theta + dTheta * u,
    steerDeg: a.steerDeg + (b.steerDeg - a.steerDeg) * u,
    gear: b.gear,
    speed: b.speed,
    tag: b.tag,
    coachTip: b.coachTip || a.coachTip || '',
    stepIdx: b.stepIdx ?? a.stepIdx ?? 0,
    isPause: Boolean(b.isPause),
  };
}
