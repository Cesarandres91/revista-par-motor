export const ATLAS_CATEGORIES = [
  { id: 'all', label: 'Todas (36 piezas)', color: '#D9381E' },
  { id: 'motor', label: 'Motor e Internos', color: '#D9381E' },
  { id: 'alimentacion', label: 'Aire, Combustible y Escape', color: '#C4841D' },
  { id: 'electrico-termico', label: 'Refrigeración y Electricidad', color: '#1D6FA5' },
  { id: 'transmision', label: 'Transmisión (Motor → Ruedas)', color: '#2F6F4E' },
  { id: 'chasis-ruedas', label: 'Dirección, Frenos, Suspensión y Ruedas', color: '#5B4B8A' },
];

export const PARTS_ATLAS = [
  // ============ 1. MOTOR E INTERNOS ============
  {
    id: 'bujia',
    fig: 'FIG. 01',
    name: 'Bujía',
    englishName: 'Spark Plug',
    category: 'motor',
    badge: 'Pieza pequeña clave',
    mediaType: 'real-photo',
    photo: '/parts/bujia.jpg',
    credit: 'Wikimedia Commons · Bosch Yttrium Spark Plug',
    lookFor:
      'Cilindro blanco de cerámica acanalada con punta metálica roscada en la base y un diminuto gancho metálico (electrodo de masa) separado por menos de 1 mm.',
    howItWorks:
      'Atornillada en el techo de la culata. Recibe 20.000–30.000 V; como el aire comprimido es aislante, el voltaje salta entre los electrodos formando un arco azul que enciende la mezcla unos grados ANTES del Punto Muerto Superior (APMS).',
    connectsTo: ['bobina-distribuidor', 'piston-biela', 'junta-culata'],
    wearSigns:
      'Ventana de diagnóstico: punta café claro = combustión sana; negra con hollín = mezcla rica; aceitosa = pasa aceite al cilindro. Cobre (clásicos): 20–30 mil km; iridio (Mazda 3): 100–120 mil km.',
    comparison: 'Volvo 240: bujía de cobre alimentada por cable grueso. Mazda 3 2026: bujía de iridio de punta fina con bobina individual (COP) encima.',
  },
  {
    id: 'piston-biela',
    fig: 'FIG. 02',
    name: 'Pistón, anillos y biela',
    englishName: 'Piston, Rings & Connecting Rod',
    category: 'motor',
    badge: 'Órgano vital',
    mediaType: 'real-photo',
    photo: '/parts/piston-biela.jpg',
    studioMat: true,
    credit: 'Wikimedia Commons · Piston & Connecting Rod',
    lookFor:
      'El pistón es un vaso cilíndrico de aluminio con 3 ranuras para anillos metálicos; debajo cuelga la biela forjada con ojal inferior que abraza al cigüeñal.',
    howItWorks:
      'Sube y baja herméticamente dentro del cilindro sellado por 2 anillos de compresión y 1 rascador de aceite. Al expandirse la explosión arriba, empuja el pistón hacia abajo y la biela transfiere la fuerza al cigüeñal.',
    connectsTo: ['bujia', 'ciguenal', 'junta-culata'],
    wearSigns:
      'Anillos gastados generan humo azul por el escape, consumo de aceite y baja compresión. Golpe metálico rítmico indica holgura en cojinetes de biela por falta de presión de aceite.',
    comparison: 'Volvo 240: pistones robustos (compresión ~9,3:1). Mazda 3 Skyactiv-G: pistón con cavidad esculpida para lograr 13:1 sin detonación.',
  },
  {
    id: 'ciguenal',
    fig: 'FIG. 03',
    name: 'Cigüeñal',
    englishName: 'Flat-Plane Inline-4 Crankshaft',
    category: 'motor',
    badge: 'Eje principal',
    mediaType: 'real-photo',
    photo: '/parts/ciguenal.jpg',
    credit: 'Wikimedia Commons · VW-Audi Inline-4 Forged Crankshaft (CC BY-SA 4.0)',
    lookFor:
      'Eje pesado de acero forjado lleno de muñones desplazados y contrapesos semicirculares, como los pedales de una bicicleta multiplicados por cuatro.',
    howItWorks:
      'En un 4 en línea tiene diseño plano (0°–180°–180°–0°): convierte el sube-y-baja de los pistones en rotación continua. Adelante mueve poleas y distribución; atrás entrega el par al volante de inercia.',
    connectsTo: ['piston-biela', 'correa-distribucion', 'volante-inercia', 'filtro-aceite'],
    wearSigns:
      'Flota sobre una película de aceite a presión en cojinetes ("metales"). Quedarse sin presión de aceite lo raya en segundos.',
    comparison: 'Volvo 240: lectura mecánica de fase vía eje auxiliar/distribuidor. Mazda 3 2026: sensor CKP lee su rueda fónica para informar ángulo exacto a la ECU.',
  },
  {
    id: 'arbol-levas',
    fig: 'FIG. 04',
    name: 'Árbol de levas y válvulas',
    englishName: 'Camshaft & Poppet Valves',
    category: 'motor',
    badge: 'Sincronización',
    mediaType: 'real-photo',
    photo: '/parts/arbol-levas.jpg',
    credit: 'Wikimedia Commons · DOHC Camshaft & Valve Train Cutaway (CC BY-SA 3.0)',
    lookFor:
      'Barra metálica con lóbulos ovalados (levas) sobresaliendo en distintos ángulos que empujan válvulas con forma de hongo.',
    howItWorks:
      'Gira a exactamente la mitad de RPM que el cigüeñal (relación 2:1). Cada lóbulo presiona una válvula de admisión o escape para abrirla en el instante preciso y su resorte la cierra.',
    connectsTo: ['correa-distribucion', 'junta-culata', 'piston-biela'],
    wearSigns:
      'Tic-tic metálico arriba de la culata suele indicar holgura excesiva de válvulas (calibrables por pastillas en Volvo Redblock) o lubricación deficiente.',
    comparison: 'Volvo 240: 1 árbol de levas (SOHC, 8 válvulas). Mazda 3 2026: 2 árboles (DOHC, 16 válvulas) con variador eléctrico S-VT y cierre tardío (ciclo Miller).',
  },
  {
    id: 'correa-distribucion',
    fig: 'FIG. 05',
    name: 'Correa de distribución',
    englishName: 'Toothed Timing Belt',
    category: 'motor',
    badge: 'Mantenimiento crítico',
    mediaType: 'real-photo',
    photo: '/parts/correa-distribucion.jpg',
    objectPosition: '50% 22%',
    credit: 'Wikimedia Commons · Timing Belt',
    lookFor:
      'Banda negra de caucho reforzado con dientes cuadrados en su cara interna para jamás patinar sobre los piñones.',
    howItWorks:
      'Encadena cigüeñal y árbol de levas exactamente 2:1. En los Volvo Redblock SOHC 8V estándar el diseño es no interferente, pero en motores 16V o modernos DOHC su corte dobla válvulas.',
    connectsTo: ['ciguenal', 'arbol-levas', 'bomba-agua'],
    wearSigns:
      'Grietas en el dorso, goma reseca o más de 60.000 km / 5 años sin cambio (reemplazar siempre junto al tensor).',
    comparison: 'Volvo 240: correa de caucho externa fácil de inspeccionar. Mazda 3 2026: cadena metálica bañada en aceite de larga duración.',
  },
  {
    id: 'junta-culata',
    fig: 'FIG. 06',
    name: 'Empaque (junta) de culata',
    englishName: 'Cylinder Head Gasket',
    category: 'motor',
    badge: 'Sello maestro',
    mediaType: 'real-photo',
    photo: '/parts/junta-culata.jpg',
    credit: 'Wikimedia Commons · Head Gasket on Engine Block',
    lookFor:
      'Lámina plana con 4 grandes orificios para los cilindros y decenas de pasajes pequeños para refrigerante y aceite.',
    howItWorks:
      'Prensada con torque exacto entre el bloque y la culata de aluminio. Mantiene separados tres mundos: las explosiones de los cilindros, el aceite a presión y el refrigerante.',
    connectsTo: ['piston-biela', 'bujia', 'radiador', 'pcv-lubricacion-varilla'],
    wearSigns:
      'Recalentamientos severos tuercen la culata de aluminio y queman la junta: humo blanco denso, burbujas en el depósito y agua mezclada con aceite (confirmar siempre con prueba de compresión/gases).',
    comparison: 'Volvo 240: junta compuesta clásica. Mazda 3 2026: junta multicapa de acero (MLS) para sellar la alta presión Skyactiv-G.',
  },

  // ============ 2. ALIMENTACIÓN, FILTROS Y ESCAPE ============
  {
    id: 'carburador',
    fig: 'FIG. 07',
    name: 'Carburador (Depresión constante / Stromberg)',
    englishName: 'Constant-Depression Carburetor (SU / Stromberg)',
    category: 'alimentacion',
    badge: 'Mecánica pura',
    mediaType: 'real-photo',
    photo: '/parts/carburador.jpg',
    credit: 'Wikimedia Commons · SU Constant-Depression Carburetors (Public Domain)',
    lookFor:
      'Cuerpo de aluminio con cúpula de depresión constante, pistón amortiguado y mariposa giratoria. La foto muestra carburadores clásicos SU de depresión constante —arquitectura hermana del Zenith-Stromberg 175 CD-2 con cúpula de aluminio y diafragma que equipa el Volvo 245.',
    howItWorks:
      'Usa el vacío de los pistones para succionar y atomizar gasolina en relación ~14,7 : 1 en masa (~10.000 : 1 en volumen) sin sensores ni ECU (lazo abierto puro).',
    connectsTo: ['filtro-aire', 'bomba-filtro-combustible', 'piston-biela'],
    wearSigns:
      'En Zenith-Stromberg la falla nº 1 es el diafragma de goma rasgado; en cualquier carburador, pasos tapados, flotador pegado o entradas de aire falsas causan ahogo o humo negro.',
    comparison: 'Volvo 240: carburador analógico + choke manual. Mazda 3 2026: sustituido totalmente por 4 inyectores directos GDI.',
  },
  {
    id: 'inyector',
    fig: 'FIG. 08',
    name: 'Inyector electrónico (GDI)',
    englishName: 'High-Pressure Direct Fuel Injector',
    category: 'alimentacion',
    badge: 'Era moderna',
    mediaType: 'real-photo',
    photo: '/parts/inyector.jpg',
    credit: 'Wikimedia Commons · Direct Fuel Injection Cutaway',
    lookFor:
      'Válvula metálica esbelta con conector eléctrico superior y microorificios láser en la punta instalados directo hacia la cámara.',
    howItWorks:
      'Electroimán ultrarrápido comandado por la ECU. En motores GDI como el Mazda 3 dispara gasolina a ~200 bar directamente dentro del cilindro, enfriando la carga y permitiendo 13:1 de compresión.',
    connectsTo: ['bomba-filtro-combustible', 'filtro-aire', 'escape-catalizador-o2'],
    wearSigns:
      'Inyectores sucios causan tirones, consumo elevado y códigos OBD-II de mezcla. ¡Peligro de taller: jamás aflojar líneas GDI presurizadas (~200 bar)!',
    comparison: 'Ausente en Volvo 240 carburado; corazón de la precisión y bajo consumo del Mazda 3 Core 2.0 (2026).',
  },
  {
    id: 'filtro-aire',
    fig: 'FIG. 09',
    name: 'Filtro de aire del motor',
    englishName: 'Pleated Paper Air Filter',
    category: 'alimentacion',
    badge: 'Consumo frecuente',
    mediaType: 'real-photo',
    photo: '/parts/filtro-aire.jpg',
    credit: 'Wikimedia Commons · Clean Pleated Paper Air Filter (CC BY 3.0)',
    lookFor:
      'Panel rectangular o anillo de papel fibroso plegado en acordeón rodeado por un sello elástico de goma.',
    howItWorks:
      'El motor respira ~10.000 litros de aire en VOLUMEN por cada litro de gasolina (que equivale exactamente a 14,7 : 1 en MASA). Este filtro frena polvo y arena antes de que lijen los cilindros.',
    connectsTo: ['carburador', 'inyector'],
    wearSigns:
      'Tupido y oscuro ahoga la admisión y sube el consumo. Cambio sencillo cada 15.000–20.000 km.',
    comparison: 'Presente tanto en el Volvo 240 (desmontado en nuestra foto para ver el carburador) como antes del sensor MAF en el Mazda 3.',
  },
  {
    id: 'filtro-aceite',
    fig: 'FIG. 10',
    name: 'Filtro de aceite',
    englishName: 'Spin-On Oil Filter',
    category: 'alimentacion',
    badge: 'Consumo frecuente',
    mediaType: 'real-photo',
    photo: '/parts/filtro-aceite.jpg',
    credit: 'Wikimedia Commons · Spin-On Oil Filter',
    lookFor:
      'Cilindro metálico roscado del tamaño de una lata con sello de goma circular en su base (o cartucho interno de papel).',
    howItWorks:
      'Retiene hollín y limallas microscópicas del aceite bombeado desde el cárter antes de que entre a los cojinetes del cigüeñal y árbol de levas.',
    connectsTo: ['pcv-lubricacion-varilla', 'ciguenal', 'arbol-levas'],
    wearSigns:
      'Se cambia SIEMPRE nuevo junto con el aceite (cada 10.000 km / 1 año). Trae válvula bypass de emergencia por si llegara a saturarse.',
    comparison: 'Ambos autos (Volvo Redblock y Mazda 3 Skyactiv-G) usan filtros roscados compactos muy fáciles de reemplazar.',
  },
  {
    id: 'escape-catalizador-o2',
    fig: 'FIG. 11',
    name: 'Escape, Catalizador y Sonda Lambda (O₂)',
    englishName: 'Exhaust, Catalytic Converter & O₂ Sensor',
    category: 'alimentacion',
    badge: 'Pilar clave · Control',
    mediaType: 'real-photo',
    photo: '/parts/catalizador-o2.jpg',
    secondaryPhoto: '/parts/sonda-lambda.jpg',
    svgKind: 'exhaust-o2',
    credit: 'Wikimedia Commons · Cutaway Catalytic Converter Honeycomb (CC BY-SA 3.0)',
    lookFor:
      'Múltiple de fundición/acero en el lado derecho del Redblock, seguido por un sensor roscado con cables (Sonda O₂), un tambor cerámico (catalizador) y el silenciador trasero.',
    howItWorks:
      'Conduce los gases quemados afuera, reduce gases tóxicos en el catalizador y permite que la Sonda Lambda mida oxígeno sobrante para cerrar el lazo de control en 14,7:1 (mientras en aceleración a fondo WOT pasa a lazo abierto enriquecido ~12,5:1).',
    connectsTo: ['inyector', 'junta-culata', 'piston-biela'],
    wearSigns:
      'Sonda O₂ fría o defectuosa dispara el consumo y enciende Check Engine; un catalizador tapado ahoga el motor en altas RPM y huele a azufre.',
    comparison: 'Volvo 240 carburado clásico no tenía sonda O₂ ni catalizador (lazo abierto puro); el Mazda 3 2026 usa colector 4-2-1 + doble sonda O₂ monitoreada por ECU.',
  },
  {
    id: 'bomba-filtro-combustible',
    fig: 'FIG. 12',
    name: 'Bomba y filtro de combustible',
    englishName: 'Fuel Pump (Mechanical / In-Tank / GDI) & Filter',
    category: 'alimentacion',
    badge: 'Pilar clave · Alimentación',
    mediaType: 'real-photo',
    photo: '/parts/filtro-combustible.jpg',
    svgKind: 'fuel-circuit',
    credit: 'Wikimedia Commons · Engine Bay Fuel Filter (CC BY 3.0)',
    lookFor:
      'En clásicos: bomba mecánica atornillada al costado del bloque + filtro transparente/metálico en línea. En autos modernos: bomba eléctrica sumergida dentro del tanque + bomba de alta presión GDI en la culata.',
    howItWorks:
      'Suministra gasolina limpia desde el tanque trasero hasta el carburador (~0,3 bar por succión en el Volvo) o hasta el riel de inyección directa (~200 bar en el Mazda 3).',
    connectsTo: ['carburador', 'inyector', 'fusibles-reles-masa'],
    wearSigns:
      'Motor gira con arranque pero no enciende, tirones al subir cuestas o zumbido fuerte bajo el asiento trasero. ¡Peligro de alta presión (~200 bar) en rieles GDI!',
    comparison: 'Bomba mecánica de membrana (Volvo 240) vs. bomba eléctrica sumergida + bomba GDI de alta presión (Mazda 3 2026).',
  },

  // ============ 3. REFRIGERACIÓN Y ELECTRICIDAD ============
  {
    id: 'radiador',
    fig: 'FIG. 13',
    name: 'Radiador',
    englishName: 'Engine Cooling Radiator',
    category: 'electrico-termico',
    badge: 'Gestión térmica',
    mediaType: 'real-photo',
    photo: '/parts/radiador.jpg',
    credit: 'Wikimedia Commons · Sealed Crossflow Engine Radiator (CC BY-SA 3.0)',
    lookFor:
      'Gran panel rectangular detrás de la parrilla lleno de tubos delgados y aletas metálicas en zigzag.',
    howItWorks:
      'Enfría el refrigerante que sale a ~92 °C del bloque entregando el calor al viento frontal y devolviéndolo a ~78 °C a la bomba de agua.',
    connectsTo: ['termostato', 'bomba-agua', 'junta-culata'],
    wearSigns:
      'Sarro verdoso, goteras o aguja de temperatura subiendo en tráfico lento. Usar siempre mezcla 50/50 con agua destilada.',
    comparison: 'Volvo 240: radiador sellado sin tapa (presuriza en el depósito de expansión). Mazda 3 2026: aluminio compacto con electroventilador PWM.',
  },
  {
    id: 'termostato',
    fig: 'FIG. 14',
    name: 'Termostato',
    englishName: 'Wax Thermostatic Valve',
    category: 'electrico-termico',
    badge: 'Pieza pequeña clave',
    mediaType: 'real-photo',
    photo: '/parts/termostato.jpg',
    credit: 'Wikimedia Commons · 88 °C Brass Wax Automotive Thermostat (CC BY-SA 3.0)',
    lookFor:
      'Pieza compacta de latón/acero del tamaño de una nuez con resorte y cápsula central de cera calibrada.',
    howItWorks:
      'En frío permanece cerrado para que el motor alcance temperatura ideal rápido; al llegar a ~87–92 °C la cera se dilata y abre el paso hacia el radiador.',
    connectsTo: ['radiador', 'bomba-agua', 'junta-culata'],
    wearSigns:
      'Pegado cerrado = sobrecalentamiento rápido. Pegado abierto = el motor nunca calienta bien en ruta y gasta más combustible.',
    comparison: 'Automatización térmica puramente física en el Volvo 240; válvula térmica controlada electrónicamente en el Mazda 3 2026.',
  },
  {
    id: 'bomba-agua',
    fig: 'FIG. 15',
    name: 'Bomba de agua automotriz',
    englishName: 'Automotive Coolant Water Pump',
    category: 'electrico-termico',
    badge: 'Circulación',
    mediaType: 'real-photo',
    photo: '/parts/bomba-agua.jpg',
    credit: 'Wikimedia Commons · Cast-Aluminum Car Water Pump (CC BY-SA 3.0)',
    lookFor:
      'Rueda con aspas (impulsor centrífugo) alojada dentro de una carcasa de aluminio atornillada al frente del bloque con polea exterior.',
    howItWorks:
      'Gira arrastrada por la correa del motor e impulsa el refrigerante sin pausa por el bloque, la culata, la calefacción y el radiador.',
    connectsTo: ['radiador', 'termostato', 'correa-distribucion'],
    wearSigns:
      'Goteo por el orificio testigo inferior, juego en la polea o zumbido de rodamiento.',
    comparison: 'Movida por correa en Volvo 240 y Mazda 3; bomba eléctrica independiente en híbridos, EVs y robots.',
  },
  {
    id: 'alternador',
    fig: 'FIG. 16',
    name: 'Alternador',
    englishName: 'Automotive Alternator',
    category: 'electrico-termico',
    badge: 'Generador 14,2 V',
    mediaType: 'real-photo',
    photo: '/parts/alternador.jpg',
    credit: 'Wikimedia Commons · Automotive Alternator',
    lookFor:
      'Carcasa redondeada de aluminio con ranuras de ventilación donde se asoman bobinados de cobre y polea delantera.',
    howItWorks:
      'Convierte energía mecánica de la correa en electricidad regulada a ~14,2 V para sostener todo el auto en marcha y recargar la batería.',
    connectsTo: ['ciguenal', 'bobina-distribuidor', 'motor-arranque', 'fusibles-reles-masa'],
    wearSigns:
      'Testigo rojo de batería encendido en marcha, luces parpadeando o batería nueva descargada al día siguiente.',
    comparison: 'Volvo 240: alternador Bosch con regulador analógico. Mazda 3 2026: alternador inteligente gestionado por ECU.',
  },
  {
    id: 'motor-arranque',
    fig: 'FIG. 17',
    name: 'Motor de arranque (burro)',
    englishName: '12V Starter Motor & Solenoid',
    category: 'electrico-termico',
    badge: 'Arranque 12 V',
    mediaType: 'real-photo',
    photo: '/parts/motor-arranque.jpg',
    credit: 'Wikimedia Commons · Automotive Starter Motor',
    lookFor:
      'Dos cilindros metálicos en paralelo: motor eléctrico grande + solenoide pequeño encima con piñón dentado en la punta.',
    howItWorks:
      'Toma 200–400 A de la batería durante 2 segundos, acopla su piñoncito contra los dientes del volante de inercia y gira el motor a ~200 RPM hasta que ocurren las primeras explosiones.',
    connectsTo: ['volante-inercia', 'alternador', 'fusibles-reles-masa'],
    wearSigns:
      'Un solo "CLAC" seco con batería sana (12,6 V) suele ser solenoide o escobillas gastadas.',
    comparison: 'Mismo principio electromecánico en Volvo 240 y Mazda 3 2026 (reforzado en versiones Start-Stop).',
  },
  {
    id: 'bobina-distribuidor',
    fig: 'FIG. 18',
    name: 'Distribuidor, platinos y bobina',
    englishName: 'Ignition Distributor, Points & Coil',
    category: 'electrico-termico',
    badge: 'Alto voltaje',
    mediaType: 'real-photo',
    photo: '/parts/bobina-distribuidor.jpg',
    credit: 'Wikimedia Commons · 4-Cylinder Ignition Distributor with Vacuum Advance (CC BY-SA 3.0)',
    lookFor:
      'Tapa con 5 torres (1 entrada central desde la bobina + 4 salidas a bujías), rotor giratorio arriba y platinos + condensador (o captor electrónico) abajo.',
    howItWorks:
      'Los platinos abren y cierran el negativo (–1) de la bobina para disparar 25.000 V por inducción, y el rotor reparte la chispa a cada bujía en orden 1–3–4–2.',
    connectsTo: ['bujia', 'alternador', 'arbol-levas', 'fusibles-reles-masa'],
    wearSigns:
      'Tapa rajada o húmeda, platinos quemados o condensador dañado generan fallas en lluvia o ausencia total de chispa.',
    comparison: 'Clásico del Volvo 240; en el Mazda 3 2026 desaparece por completo gracias a 4 bobinas COP controladas por ECU.',
  },
  {
    id: 'pcv-lubricacion-varilla',
    fig: 'FIG. 19',
    name: 'Varilla de aceite, cárter y válvula PCV',
    englishName: 'Oil Sump, Dipstick & PCV Flame Trap',
    category: 'electrico-termico',
    badge: 'Pilar clave · Salud motor',
    mediaType: 'real-photo',
    photo: '/parts/varilla-aceite.jpg',
    svgKind: 'pcv-oil',
    credit: 'Wikimedia Commons · Engine Oil Dipstick Inspection (CC BY-SA 3.0)',
    lookFor:
      'Anilla amarilla/metálica de la varilla en el costado del motor + manguera de ventilación del cárter (trampa de llama PCV en Volvo Redblock).',
    howItWorks:
      'La varilla permite medir nivel real en frío (MIN–MAX ≈ 1 litro), mientras el sensor del tablero avisa falta de PRESIÓN. La PCV evacua gases del cárter para que la presión interna no reviente los retenes.',
    connectsTo: ['filtro-aceite', 'junta-culata', 'ciguenal'],
    wearSigns:
      'Testigo rojo de aceite = apagar motor ya. Trampa PCV tapada en Volvo 240 = fugas súbitas por retenes y tapa de aceite.',
    comparison: 'Misma física de lubricación y ventilación positiva del cárter tanto en el Volvo 240 como en el Mazda 3 2026.',
  },
  {
    id: 'fusibles-reles-masa',
    fig: 'FIG. 20',
    name: 'Fusibles, relés y masa del chasis',
    englishName: 'Fuses, Relays & Chassis Ground',
    category: 'electrico-termico',
    badge: 'Pilar clave · 12 V',
    mediaType: 'real-photo',
    photo: '/parts/caja-fusibles.jpg',
    svgKind: 'relays-ground',
    credit: 'Wikimedia Commons · Automotive Fuse & Relay Box (CC BY-SA 4.0)',
    lookFor:
      'Caja plástica negra con fichas de colores numeradas por amperaje (10 A, 15 A, 30 A) y cubos negros/grises enchufables (relés).',
    howItWorks:
      'La carrocería de acero actúa como cable negativo común ("masa"). El fusible se corta antes de un incendio y el relé usa una señal débil del interruptor para accionar cargas pesadas (electroventilador, luces, arranque).',
    connectsTo: ['alternador', 'motor-arranque', 'bomba-filtro-combustible'],
    wearSigns:
      'Un accesorio que muere de golpe suele ser fusible quemado, relé pegado o terminal de masa oxidado (siempre verificar antes de comprar repuestos caros).',
    comparison: 'Volvo 240: fusibles cerámicos clásicos junto al pie izquierdo. Mazda 3 2026: caja modular inteligente + módulos CAN-bus.',
  },

  // ============ 4. TRANSMISIÓN (DEL MOTOR A LAS RUEDAS) ============
  {
    id: 'volante-inercia',
    fig: 'FIG. 21',
    name: 'Volante de inercia',
    englishName: 'Engine Flywheel & Starter Ring Gear',
    category: 'transmision',
    badge: 'Puente motor-caja',
    mediaType: 'real-photo',
    photo: '/parts/volante-inercia.jpg',
    studioMat: true,
    credit: 'Wikimedia Commons · Cutaway Flywheel & Clutch',
    lookFor:
      'Disco pesado de acero con corona dentada en el perímetro exterior y cara frontal pulida donde apoya el embrague (en el corte se aprecia una versión bimasa moderna).',
    howItWorks:
      'Almacena impulso para suavizar las explosiones, engrana con el motor de arranque por su borde dentado y sirve de pista de fricción al disco de embrague.',
    connectsTo: ['ciguenal', 'motor-arranque', 'embrague'],
    wearSigns:
      'Superficie azulada o surcos por sobrecalentamiento provocan vibración al soltar el pedal de embrague.',
    comparison: 'Volvo 240: volante sólido de hierro muy duradero. Muchos autos actuales emplean bimasa para filtrar vibraciones.',
  },
  {
    id: 'embrague',
    fig: 'FIG. 22',
    name: 'Embrague (disco y prensa)',
    englishName: 'Clutch Disc & Pressure Plate',
    category: 'transmision',
    badge: 'Elemento de desgaste',
    mediaType: 'real-photo',
    photo: '/parts/embrague.jpg',
    credit: 'Wikimedia Commons · Cutaway Flywheel, Clutch Disc & Pressure Plate (CC BY-SA 3.0)',
    lookFor:
      'Disco circular recubierto de material de fricción gris con resortes amortiguadores en el centro y agujero estriado.',
    howItWorks:
      'La prensa aprieta este disco contra el volante de inercia para girar juntos; al pisar el pedal de embrague liberas la presión y desconectas motor y caja.',
    connectsTo: ['volante-inercia', 'caja-cambios'],
    wearSigns:
      'Al acelerar en 3ª/4ª suben las RPM sin ganar velocidad y huele a quemado (embrague patinando). Evita mantenerlo pisado en semáforos.',
    comparison: 'Idéntico principio en Volvo 240 manual (cable) y Mazda 3 Core 2.0 manual de 6 marchas (accionamiento hidráulico).',
  },
  {
    id: 'caja-cambios',
    fig: 'FIG. 23',
    name: 'Caja de cambios manual',
    englishName: 'Manual Gearbox (M46/M47 vs Skyactiv-MT)',
    category: 'transmision',
    badge: 'Multiplicador de par',
    mediaType: 'real-photo',
    photo: '/parts/caja-cambios.jpg',
    credit: 'Wikimedia Commons · 5-Speed Manual Transmission',
    lookFor:
      'Carcasa de aluminio acanalado con ejes de entrada/salida y engranajes helicoidales bañados en aceite en su interior.',
    howItWorks:
      'Combina engranajes de distintos diámetros: marchas cortas (1ª–2ª) multiplican el par para vencer pendientes; marchas largas (5ª–6ª) bajan las RPM en autopista.',
    connectsTo: ['embrague', 'cardan', 'diferencial', 'transmision-automatica'],
    wearSigns:
      'Cambios que raspan indican sincronizadores gastados. ¡Cuidado con el aceite!: GL-4 para sincronizadores de bronce (jamás GL-5), y ATF en Volvo M46 overdrive.',
    comparison: 'Volvo 240: longitudinal 4/5 marchas hacia cardán. Mazda 3 Core: transversal Skyactiv-MT de 6 velocidades.',
  },
  {
    id: 'transmision-automatica',
    fig: 'FIG. 24',
    name: 'Transmisión Automática (AT / DCT / CVT)',
    englishName: 'Torque Converter, Dual-Clutch & CVT',
    category: 'transmision',
    badge: 'Pilar clave · Cajas',
    mediaType: 'real-photo',
    photo: '/parts/transmision-automatica.jpg',
    svgKind: 'auto-trans',
    credit: 'Wikimedia Commons · Hydraulic Torque Converter Cutaway, Porsche Museum (CC BY-SA 3.0)',
    lookFor:
      'En lugar de embrague seco, una AT tradicional lleva un convertidor de par con forma de dona metálica llena de fluido hidráulico ATF.',
    howItWorks:
      'Un impulsor movido por el motor empuja aceite ATF contra una turbina que mueve la caja (como dos ventiladores enfrentados en aceite), cambiando marchas planetarias automáticamente; las DCT alternan dos embragues y las CVT usan poleas de diámetro variable.',
    connectsTo: ['caja-cambios', 'volante-inercia', 'diferencial'],
    wearSigns:
      'Tirones al pasar cambios, patinaje en caliente o fluido ATF oscuro y con olor a quemado exigen cambio de fluido y filtro de caja.',
    comparison: 'Volvo 240 automático (AW70 de 4V) vs. Mazda 3 Skyactiv-Drive (6AT con bloqueo rápido del convertidor para tacto directo).',
  },
  {
    id: 'cardan',
    fig: 'FIG. 25',
    name: 'Árbol cardán y crucetas',
    englishName: 'Driveshaft & Universal Joints',
    category: 'transmision',
    badge: 'Tracción trasera RWD',
    mediaType: 'real-photo',
    photo: '/parts/cardan.jpg',
    credit: 'Wikimedia Commons · Cardan Driveshaft',
    lookFor:
      'Tubo metálico largo unido en sus puntas por articulaciones en cruz (crucetas universales) que permiten doblarse en dos ejes mientras rota.',
    howItWorks:
      'Lleva el par desde la caja delantera hasta el diferencial trasero sorteando el recorrido vertical de la suspensión.',
    connectsTo: ['caja-cambios', 'diferencial'],
    wearSigns:
      'Golpe "clonk" al acoplar 1ª o reversa, o vibración en el piso a 80–100 km/h por cruceta con juego o soporte central roto.',
    comparison: 'Exclusivo de tracción trasera (Volvo 240) o AWD/4x4; ausente en el Mazda 3 2.0 delantero.',
  },
  {
    id: 'diferencial',
    fig: 'FIG. 26',
    name: 'Diferencial (Abierto, LSD y Bloqueado)',
    englishName: 'Automotive Differential Gears',
    category: 'transmision',
    badge: 'Magia en curvas',
    mediaType: 'real-photo',
    photo: '/parts/diferencial.jpg',
    credit: 'Wikimedia Commons · Automotive Differential Cutaway, Porsche Cayenne (CC BY-SA 3.0)',
    lookFor:
      'Gran corona cónica con jaula central que aloja cuatro engranajes satélites/planetarios enfrentados entre sí.',
    howItWorks:
      'Reparte torque permitiendo que la rueda exterior de una curva gire más rápido que la interior. Su punto débil en versión abierta: siempre reparte 50/50 limitado por la rueda con MENOS agarre (si una pisa hielo, el auto se queda clavado). Ahí entran los autoblocantes (LSD de discos o Torsen).',
    connectsTo: ['cardan', 'caja-cambios', 'semieje-homocinetica'],
    wearSigns:
      'Zumbido agudo al acelerar o soltar pedal indica desgaste piñón-corona o falta de valvulina hipoidal SAE 80W-90 GL-5.',
    comparison: 'Volvo 240: diferencial trasero independiente en eje rígido (GL-5). Mazda 3 2026: integrado dentro de la caja delantera.',
  },
  {
    id: 'semieje-homocinetica',
    fig: 'FIG. 27',
    name: 'Semieje y junta homocinética',
    englishName: 'CV Axle / Constant-Velocity Joint',
    category: 'transmision',
    badge: 'Giro articulado',
    mediaType: 'real-photo',
    photo: '/parts/semieje-homocinetica.jpg',
    credit: 'Wikimedia Commons · Constant Velocity Joint',
    lookFor:
      'Barra de acero con fuelles acordeón de goma negra en sus puntas protegiendo una jaula con bolillas de acero bañadas en grasa.',
    howItWorks:
      'Transmite potencia suave desde el diferencial hasta la rueda motriz incluso doblando 35° en autos de tracción delantera (FWD) o suspensión trasera independiente.',
    connectsTo: ['diferencial', 'rodamiento-maza', 'llanta-rin'],
    wearSigns:
      '"Trac-trac-trac" rítmico al acelerar doblando cerrado delata punta homocinética dañada por fuelle roto.',
    comparison: 'El Volvo 240 usa palieres rectos traseros (cero homocinéticas adelante); el Mazda 3 2026 usa dos semiejes homocinéticos delanteros.',
  },

  // ============ 5. DIRECCIÓN, SUSPENSIÓN, FRENOS Y RUEDAS ============
  {
    id: 'cremallera-direccion',
    fig: 'FIG. 28',
    name: 'Cremallera y piñón de dirección',
    englishName: 'Rack and Pinion Steering Gear',
    category: 'chasis-ruedas',
    badge: 'Cómo giran las ruedas',
    mediaType: 'real-photo',
    photo: '/parts/cremallera-direccion.jpg',
    credit: 'Wikimedia Commons · Front Rack & Pinion Steering Assembly (CC BY-SA 2.0)',
    lookFor:
      'Barra horizontal metálica con dientes tallados envuelta en dos fuelles de goma y atacada desde arriba por el piñón de la columna.',
    howItWorks:
      'Convierte el giro del volante (~±540° con desmultiplicación ~16:1) en desplazamiento lateral que empuja y jala las manguetas delanteras hasta ~±34°.',
    connectsTo: ['rotula-brazo', 'geometria-alineacion', 'rodamiento-maza'],
    wearSigns:
      'Juego muerto al centro del volante, pérdida de líquido hidráulico por los fuelles o golpes secos en empedrado.',
    comparison: 'Hidráulica/mecánica en Volvo 240; asistencia eléctrica inteligente (EPS) en Mazda 3 2026.',
  },
  {
    id: 'rotula-brazo',
    fig: 'FIG. 29',
    name: 'Terminal de dirección y rótula',
    englishName: 'Tie-Rod End & Ball Joint',
    category: 'chasis-ruedas',
    badge: 'Articulación clave',
    mediaType: 'real-photo',
    photo: '/parts/rotula-brazo.jpg',
    credit: 'Wikimedia Commons · Tie-Rod & Ball Joint',
    lookFor:
      'Esfera de acero encapsulada con perno roscado y capucha de goma llena de grasa, igual que la articulación de un hombro.',
    howItWorks:
      'Permite que la rueda delantera doble izquierda/derecha mientras sube y baja con la suspensión simultáneamente.',
    connectsTo: ['cremallera-direccion', 'amortiguador-espiral', 'geometria-alineacion'],
    wearSigns:
      'Juego al sacudir la rueda en caballetes, vibración en volante o desgaste irregular. ¡Nunca postergar una rótula con juego!',
    comparison: 'Geometría mecánica universal en clásicos, autos modernos y articulaciones robóticas.',
  },
  {
    id: 'amortiguador-espiral',
    fig: 'FIG. 30',
    name: 'Amortiguador y espiral (MacPherson)',
    englishName: 'MacPherson Strut & Coilover',
    category: 'chasis-ruedas',
    badge: 'Estabilidad y confort',
    mediaType: 'real-photo',
    photo: '/parts/amortiguador-espiral.jpg',
    credit: 'Wikimedia Commons · Complete MacPherson Strut Assembly (Public Domain)',
    lookFor:
      'Resorte helicoidal grueso rodeando un cilindro hidráulico telescópico con base inferior para la mangueta.',
    howItWorks:
      'El espiral soporta el peso y absorbe el impacto del bache; el amortiguador frena la oscilación forzando aceite por válvulas calibradas para mantener la goma pegada al piso.',
    connectsTo: ['rotula-brazo', 'geometria-alineacion', 'rodamiento-maza'],
    wearSigns:
      'Aceite chorreando por el tubo, rebote prolongado tras un bache o distancia de frenado más larga.',
    comparison: 'Esquema MacPherson delantero compartido tanto por el Volvo 240 como por el Mazda 3 2026.',
  },
  {
    id: 'geometria-alineacion',
    fig: 'FIG. 31',
    name: 'Geometría de Alineación (Toe / Camber / Caster)',
    englishName: 'Wheel Alignment Geometry',
    category: 'chasis-ruedas',
    badge: 'Pilar clave · Dinámica',
    mediaType: 'technical-svg',
    svgKind: 'alignment-geo',
    credit: 'Esquema técnico anatómico · PAR MOTOR',
    lookFor:
      'Ángulos milimétricos ajustados en banco de alineación sobre terminales de dirección y brazos de suspensión.',
    howItWorks:
      'Convergencia (Toe) evita arrastre lateral; Caída (Camber) inclina la rueda para apoyar plana en curva; Avance (Caster) inclina el pivote hacia atrás haciendo que el volante vuelva solo al centro.',
    connectsTo: ['cremallera-direccion', 'rotula-brazo', 'neumatico'],
    wearSigns:
      'Volante torcido yendo derecho, auto que tira a un costado o bordes de neumáticos delanteros devorados en pocos meses.',
    comparison: 'Calle busca estabilidad y bajo desgaste; pista y drifting ajustan camber delantero negativo (-2° a -4°) para máximo agarre lateral.',
  },
  {
    id: 'disco-freno',
    fig: 'FIG. 32',
    name: 'Disco de freno ventilado',
    englishName: 'Ventilated Brake Rotor',
    category: 'chasis-ruedas',
    badge: 'Seguridad activa',
    mediaType: 'real-photo',
    photo: '/parts/disco-freno.jpg',
    credit: 'Wikimedia Commons · Ventilated Brake Disc & Caliper (CC BY-SA 3.0)',
    lookFor:
      'Disco grueso de hierro fundido pulido con canales radiales de aire en el canto y orificios centrales para los pernos.',
    howItWorks:
      'Gira junto con la rueda; al ser mordido por las pastillas convierte la energía cinética del vehículo en calor y la disipa al aire.',
    connectsTo: ['caliper-pastillas', 'rodamiento-maza', 'llanta-rin'],
    wearSigns:
      'Vibración en volante/pedal al frenar en ruta (disco alabeado) o espesor por debajo del mínimo grabado en el disco (medir con micrómetro).',
    comparison: 'Discos en las 4 ruedas tanto en Volvo 240 (pionero en 1974) como en Mazda 3 Core 2.0 (con ABS/EBD).',
  },
  {
    id: 'caliper-pastillas',
    fig: 'FIG. 33',
    name: 'Cáliper (pinza) y pastillas de freno',
    englishName: 'Brake Caliper & Pads',
    category: 'chasis-ruedas',
    badge: 'Elemento de desgaste',
    mediaType: 'real-photo',
    photo: '/parts/caliper-pastillas.jpg',
    credit: 'Wikimedia Commons · Floating Brake Caliper & Pad Installed on Rotor (CC BY-SA 4.0)',
    lookFor:
      'Bloques de material abrasivo pegados a una placa metálica alojados dentro de la mordaza hidráulica que abraza el disco.',
    howItWorks:
      'La presión del líquido DOT 4 empuja pistones dentro del cáliper apretando ambas pastillas contra las dos caras del disco.',
    connectsTo: ['disco-freno', 'rodamiento-maza'],
    wearSigns:
      'Chirrido metálico agudo al frenar (testigo de desgaste avisando <3 mm de espesor).',
    comparison: 'Calle: mordida fría y silenciosa. Trackday: compuestos de alta temperatura resistentes al fading.',
  },
  {
    id: 'rodamiento-maza',
    fig: 'FIG. 34',
    name: 'Maza y rodamiento de rueda',
    englishName: 'Wheel Hub & Bearing Assembly',
    category: 'chasis-ruedas',
    badge: 'Giro sin fricción',
    mediaType: 'real-photo',
    photo: '/parts/rodamiento-maza.jpg',
    credit: 'Wikimedia Commons · Sealed 5-Bolt Wheel Hub Bearing Assembly (CC BY 3.0)',
    lookFor:
      'Bloque circular de acero con los 5 pernos donde se monta la llanta y un anillo interno sellado de rodillos o bolillas ultra pulidas.',
    howItWorks:
      'Soporta más de 350 kg por esquina permitiendo que la rueda gire a 120 km/h con fricción casi nula.',
    connectsTo: ['llanta-rin', 'disco-freno', 'semieje-homocinetica', 'amortiguador-espiral'],
    wearSigns:
      'Zumbido grave que sube con la velocidad y cambia de intensidad al cargar peso a un lado en curva.',
    comparison: 'Volvo 240: rodamientos cónicos engrasables. Mazda 3 2026: maza sellada con anillo magnético para el sensor de velocidad ABS/DSC.',
  },
  {
    id: 'llanta-rin',
    fig: 'FIG. 35',
    name: 'Llanta (rin)',
    englishName: 'Wheel Rim (Diameter / Width J / Offset ET)',
    category: 'chasis-ruedas',
    badge: 'Soporte estructural',
    mediaType: 'real-photo',
    photo: '/parts/llanta-rin.jpg',
    credit: 'Wikimedia Commons · Alloy Wheel Rim',
    lookFor:
      'Aro metálico (acero o aleación de aluminio) con rayos, asiento hermético para el talón del neumático y agujeros para los pernos.',
    howItWorks:
      'Transmite el torque y frenado hacia la goma. Sus 4 cifras clave son: diámetro (p. ej. 14", 16"), ancho en pulgadas (6.5J), apernadura PCD (5×108 / 5×114,3) y desplazamiento Offset (ET en mm).',
    connectsTo: ['neumatico', 'rodamiento-maza', 'disco-freno'],
    wearSigns:
      'Golpes en el borde por baches generan fugas lentas o vibración sobre 90 km/h; un Offset ET incorrecto hace rozar el neumático contra el amortiguador o el guardabarros.',
    comparison: 'Volvo 245: aleación Corona 14" (5×108, ET20). Mazda 3 Core 2.0: aleación 16" (5×114,3, ET45).',
  },
  {
    id: 'neumatico',
    fig: 'FIG. 36',
    name: 'Neumático (cubierta y código DOT)',
    englishName: 'Pneumatic Tire, TWI & DOT Date Code',
    category: 'chasis-ruedas',
    badge: 'Único contacto al piso',
    mediaType: 'real-photo',
    photo: '/parts/neumatico.jpg',
    credit: 'Wikimedia Commons · Car Tire Tread & Sidewall',
    lookFor:
      'Estructura de caucho con mallas internas de acero/poliéster; en el costado lleva código de medida (205/60 R16 92V) y un óvalo DOT de 4 dígitos (semana + año).',
    howItWorks:
      'Primer amortiguador del auto, evacua agua para evitar aquaplaning y genera todo el agarre del Círculo de Fricción para acelerar, doblar y frenar.',
    connectsTo: ['llanta-rin', 'geometria-alineacion', 'disco-freno'],
    wearSigns:
      'Taco al nivel del testigo TWI (1,6 mm), edad DOT >6 años (caucho endurecido aunque tenga dibujo), grietas o desgaste en un solo hombro.',
    comparison: 'Volvo 240: 185/70 R14 88T (~30–32 PSI). Mazda 3 Core 2.0: 205/60 R16 92V (36 PSI).',
  },
];
