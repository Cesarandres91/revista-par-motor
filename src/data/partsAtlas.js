export const ATLAS_CATEGORIES = [
  { id: 'all', label: 'Todas (30 piezas)', color: '#D9381E' },
  { id: 'motor', label: 'Motor e Internos', color: '#D9381E' },
  { id: 'alimentacion', label: 'Aire, Combustible y Filtros', color: '#C4841D' },
  { id: 'electrico-termico', label: 'Refrigeración y Electricidad', color: '#1D6FA5' },
  { id: 'transmision', label: 'Transmisión (Motor → Ruedas)', color: '#2F6F4E' },
  { id: 'chasis-ruedas', label: 'Dirección, Frenos, Suspensión y Ruedas', color: '#5B4B8A' },
];

export const PARTS_ATLAS = [
  // ============ 1. MOTOR E INTERNOS ============
  {
    id: 'bujia',
    name: 'Bujía',
    englishName: 'Spark Plug',
    category: 'motor',
    badge: 'Pieza pequeña clave',
    photo: '/parts/bujia.jpg',
    credit: 'Wikimedia Commons · Bosch Yttrium Spark Plug',
    lookFor:
      'Parece un pequeño cilindro blanco de cerámica acanalada con una punta metálica roscada en la base y un diminuto gancho metálico (electrodo de masa) separado por menos de 1 milímetro.',
    howItWorks:
      'Va atornillada en el techo de cada cilindro. Recibe un pulso de 25.000 voltios desde el cable o bobina; como el aire entre sus dos electrodos no deja pasar electricidad fácilmente, el voltaje salta formando un arco eléctrico (chispa azul) que enciende la gasolina comprimida miles de veces por minuto.',
    connectsTo: ['bobina-distribuidor', 'piston-biela', 'junta-culata'],
    wearSigns:
      'Es una ventana de diagnóstico: punta café claro = motor sano; negra con hollín = demasiada gasolina; aceitosa = pasa aceite al cilindro. En clásicos de cobre se cambia cada 20–30 mil km; en Mazda 3 (iridio) dura hasta 100–120 mil km.',
    comparison: 'Volvo 240: bujía de cobre/níquel alimentada por cable grueso. Mazda 3 2026: bujía de punta fina de iridio con bobina individual encima.',
  },
  {
    id: 'piston-biela',
    name: 'Pistón, anillos y biela',
    englishName: 'Piston, Rings & Connecting Rod',
    category: 'motor',
    badge: 'Órgano vital',
    photo: '/parts/piston-biela.jpg',
    credit: 'Wikimedia Commons · Piston & Connecting Rod',
    lookFor:
      'El pistón es un vaso cilíndrico de aluminio con 3 ranuras donde calzan los anillos metálicos; debajo cuelga la biela, una barra forjada de acero con un ojal grande abajo que abraza al cigüeñal.',
    howItWorks:
      'El pistón sube y baja herméticamente dentro del cilindro sellado por sus anillos (dos de compresión arriba y uno rascador de aceite abajo). Cuando la mezcla explota arriba, empuja el pistón hacia abajo y la biela transfiere ese golpe lineal al cigüeñal.',
    connectsTo: ['bujia', 'ciguenal', 'junta-culata'],
    wearSigns:
      'Anillos desgastados provocan humo azul por el escape, consumo de aceite y pérdida de compresión. Un golpe rítmico fuerte ("biela fundida") indica desgaste severo del metal por falta de aceite.',
    comparison: 'Volvo 240: pistones robustos de cabeza plana/cóncava (compresión ~9,3:1). Mazda 3 Skyactiv-G: pistones con cavidad especial esculpida para lograr 13:1 sin detonación.',
  },
  {
    id: 'ciguenal',
    name: 'Cigüeñal',
    englishName: 'Crankshaft',
    category: 'motor',
    badge: 'Eje principal',
    photo: '/parts/ciguenal.jpg',
    credit: 'Wikimedia Commons · Crankshaft',
    lookFor:
      'Un eje pesado de acero forjado lleno de codos desplazados (muñones) y contrapesos semicirculares, muy parecido a los pedales de una bicicleta multiplicados por cuatro.',
    howItWorks:
      'Convierte el movimiento vertical de sube-y-baja de los 4 pistones en rotación continua. Por adelante mueve las poleas de distribución, agua y alternador; por atrás entrega toda la fuerza giratoria al volante de inercia y la transmisión.',
    connectsTo: ['piston-biela', 'correa-distribucion', 'volante-inercia'],
    wearSigns:
      'Rara vez se rompe en uso normal, pero gira flotando sobre una película de aceite en cojinetes ("metales"). Quedarse sin aceite lo raya en segundos.',
    comparison: 'En el Volvo 240 un sensor no lo vigila (el distribuidor lee su giro mecánicamente); en el Mazda 3 un sensor CKP lee sus dientes para saber su ángulo al milímetro.',
  },
  {
    id: 'arbol-levas',
    name: 'Árbol de levas y válvulas',
    englishName: 'Camshaft & Valves',
    category: 'motor',
    badge: 'Sincronización',
    photo: '/parts/arbol-levas.jpg',
    credit: 'Wikimedia Commons · Camshaft',
    lookFor:
      'Una barra metálica con huevos o lóbulos ovalados (levas) sobresaliendo en distintos ángulos a lo largo del eje. Cada lóbulo empuja hacia abajo una válvula con forma de hongo.',
    howItWorks:
      'Al girar sincronizado con el cigüeñal (a la mitad de su velocidad), la parte puntiaguda de cada lóbulo presiona la válvula para abrir el paso de aire fresco (admisión) o dejar salir humo (escape); luego un resorte la cierra de golpe.',
    connectsTo: ['correa-distribucion', 'junta-culata', 'piston-biela'],
    wearSigns:
      'Un tic-tic metálico arriba de la tapa de válvulas suele indicar holgura excesiva de válvulas (en el Volvo 240 se calibran con pastillas) o falta de aceite en la culata.',
    comparison: 'Volvo 240: 1 árbol de levas (SOHC) moviendo 8 válvulas. Mazda 3 2026: 2 árboles (DOHC) moviendo 16 válvulas con variador eléctrico S-VT.',
  },
  {
    id: 'correa-distribucion',
    name: 'Correa de distribución',
    englishName: 'Timing Belt',
    category: 'motor',
    badge: 'Mantenimiento crítico',
    photo: '/parts/correa-distribucion.jpg',
    credit: 'Wikimedia Commons · Timing Belt',
    lookFor:
      'Una banda negra de caucho reforzado con fibra, pero con dientes cuadrados por su cara interna (a diferencia de las correas lisas o acanaladas de accesorios).',
    howItWorks:
      'Engrana los dientes del cigüeñal abajo con el árbol de levas arriba para que nunca resbale ni pierda el ritmo 2:1. Si se salta un diente, el motor pierde fuerza; si se corta, se apaga al instante.',
    connectsTo: ['ciguenal', 'arbol-levas', 'bomba-agua'],
    wearSigns:
      'Grietas en el dorso, goma reseca o más de 60.000 km / 5 años sin cambio. Siempre se reemplaza junto con su rodillo tensor.',
    comparison: 'Volvo 240: correa de goma externa muy fácil de cambiar (y bloque no interferente). Mazda 3 2026: cadena metálica bañada en aceite diseñada para toda la vida del motor.',
  },
  {
    id: 'junta-culata',
    name: 'Empaque (junta) de culata',
    englishName: 'Cylinder Head Gasket',
    category: 'motor',
    badge: 'Sello maestro',
    photo: '/parts/junta-culata.jpg',
    credit: 'Wikimedia Commons · Head Gasket on Block',
    lookFor:
      'Una lámina plana de metal/material compuesto con 4 grandes círculos para los cilindros y decenas de perforaciones pequeñas para el agua y el aceite.',
    howItWorks:
      'Vive prensada como un sándwich entre el bloque motor (abajo) y la culata (arriba). Sella simultáneamente tres mundos que jamás deben mezclarse: las explosiones de los cilindros, el aceite a presión y el refrigerante.',
    connectsTo: ['piston-biela', 'bujia', 'radiador'],
    wearSigns:
      'Sobrecalentamientos severos la queman ("sopladura de empaque"): produce humo blanco denso, burbujas en el depósito de agua y aceite color café con leche.',
    comparison: 'Volvo 240: empaque compuesto clásico. Mazda 3 2026: empaque multicapa de acero (MLS) capaz de sellar la compresión extrema Skyactiv.',
  },

  // ============ 2. ALIMENTACIÓN Y FILTROS ============
  {
    id: 'carburador',
    name: 'Carburador',
    englishName: 'Carburetor',
    category: 'alimentacion',
    badge: 'Mecánica pura',
    photo: '/parts/carburador.jpg',
    credit: 'Wikimedia Commons · Automotive Carburetor',
    lookFor:
      'Cuerpo complejo de aluminio con una garganta de aire, mariposa metálica giratoria, tornillos de latón y una cámara inferior (cuba) donde reposa la gasolina con un flotador.',
    howItWorks:
      'Aprovecha el vacío que succionan los pistones para aspirar gasolina por un pequeño orificio calibrado (chiclé/aguja) y pulverizarla dentro del flujo de aire antes de entrar al motor, sin electricidad ni computadoras.',
    connectsTo: ['filtro-aire', 'piston-biela', 'bujia'],
    wearSigns:
      'Suciedad en los pasos internos, diafragma rasgado o flotador pegado provocan ahogo, olor a bencina cruda, humo negro o ralentí irregular.',
    comparison: 'Corazón de la alimentación del Volvo 240 clásico (Zenith-Stromberg). En el Mazda 3 fue completamente sustituido por inyectores electrónicos.',
  },
  {
    id: 'inyector',
    name: 'Inyector electrónico',
    englishName: 'Fuel Injector',
    category: 'alimentacion',
    badge: 'Era moderna',
    photo: '/parts/inyector.jpg',
    credit: 'Wikimedia Commons · Direct Fuel Injection',
    lookFor:
      'Una válvula metálica esbelta del tamaño de un dedo con conector eléctrico arriba y diminutos microorificios láser en la punta.',
    howItWorks:
      'Es un electroimán ultrarrápido (solenoide o piezoeléctrico) gobernado por la ECU. Al recibir un pulso eléctrico de apenas 2 milisegundos, abre su aguja y atomiza una nube microscópica de gasolina a altísima presión.',
    connectsTo: ['filtro-aire', 'bujia', 'piston-biela'],
    wearSigns:
      'Inyectores sucios o goteando causan tirones, consumo elevado, pérdida de potencia y encendido de la luz "Check Engine".',
    comparison: 'El Volvo 240 a carburador no tiene ninguno. El Mazda 3 2026 usa 4 inyectores directos a hasta ~200 bar dentro de la cámara de combustión.',
  },
  {
    id: 'filtro-aire',
    name: 'Filtro de aire del motor',
    englishName: 'Engine Air Filter',
    category: 'alimentacion',
    badge: 'Consumo frecuente',
    photo: '/parts/filtro-aire.jpg',
    credit: 'Wikimedia Commons · Pleated Paper Air Filter',
    lookFor:
      'Un panel rectangular o anillo circular de papel fibroso doblado en acordeón (para multiplicar su superficie) rodeado por un borde flexible de goma o poliuretano.',
    howItWorks:
      'El motor respira más de 10.000 litros de aire por cada litro de gasolina. Este filtro atrapa polvo, arena e insectos antes de que entren a rayar las paredes de los cilindros como si fueran lija.',
    connectsTo: ['carburador', 'inyector'],
    wearSigns:
      'Cuando se pone gris oscuro y tupido el motor "respira ahogado", gasta más combustible y pierde respuesta. Se cambia cada 10.000–20.000 km en 2 minutos.',
    comparison: 'Principio idéntico tanto en el Volvo 240 (carcasa circular/rectangular) como en el Mazda 3 2026 (caja hermética antes del sensor MAF).',
  },
  {
    id: 'filtro-aceite',
    name: 'Filtro de aceite',
    englishName: 'Spin-On Oil Filter',
    category: 'alimentacion',
    badge: 'Consumo frecuente',
    photo: '/parts/filtro-aceite.jpg',
    credit: 'Wikimedia Commons · Spin-On Oil Filter',
    lookFor:
      'Un bote metálico cilíndrico roscado del tamaño de una lata de bebida (en algunos autos modernos es solo el cartucho de papel interno).',
    howItWorks:
      'Todo el aceite que bombea el motor pasa primero por su papel filtrante plegado para retener partículas microscópicas de hollín y desgaste metálico antes de lubricar cigüeñal y árbol de levas.',
    connectsTo: ['ciguenal', 'arbol-levas', 'piston-biela'],
    wearSigns:
      'Nunca se limpia: se reemplaza nuevo en CADA cambio de aceite. Incluye una válvula bypass de emergencia por si alguna vez se tapa.',
    comparison: 'Tanto el Volvo Redblock como el Mazda 3 Skyactiv-G usan filtros roscados compactos muy fáciles de reemplazar desde abajo.',
  },

  // ============ 3. REFRIGERACIÓN Y ELECTRICIDAD ============
  {
    id: 'radiador',
    name: 'Radiador',
    englishName: 'Engine Cooling Radiator',
    category: 'electrico-termico',
    badge: 'Gestión térmica',
    photo: '/parts/radiador.jpg',
    credit: 'Wikimedia Commons · Automobile Radiator',
    lookFor:
      'Un gran panel rectangular detrás de la parrilla formado por decenas de tubos delgados unidos por finísimas aletas metálicas en zigzag.',
    howItWorks:
      'Recibe el refrigerante a ~90 °C por arriba, lo reparte por sus tubos finos mientras el aire frontal (o el ventilador) cruza las aletas, y lo devuelve mucho más frío al motor por abajo.',
    connectsTo: ['termostato', 'bomba-agua', 'junta-culata'],
    wearSigns:
      'Manchas verdes/blancas de sarro, fugas por gotas o temperatura subiendo en embotellamientos indican obstrucción interna o fisura.',
    comparison: 'Volvo 240: radiador robusto de cobre/latón o aluminio con ventilador mecánico. Mazda 3 2026: aluminio compacto con electroventilador PWM.',
  },
  {
    id: 'termostato',
    name: 'Termostato',
    englishName: 'Wax Thermostatic Valve',
    category: 'electrico-termico',
    badge: 'Pieza pequeña clave',
    photo: '/parts/termostato.jpg',
    credit: 'Wikimedia Commons · Automotive Wax Thermostat',
    lookFor:
      'Una pieza compacta de latón o acero del tamaño de una nuez, con un resorte helicoidal y una cápsula cilíndrica de cobre en el centro.',
    howItWorks:
      'Esa cápsula guarda una cera especial calibrada que se derrite y expande exactamente a ~87–90 °C. En frío mantiene cerrada la salida hacia el radiador para que el motor caliente rápido; al llegar a temperatura ideal, empuja el disco y abre el flujo.',
    connectsTo: ['radiador', 'bomba-agua', 'junta-culata'],
    wearSigns:
      'Si se pega CERRADO: el motor hierve en pocos minutos. Si se pega ABIERTO: el motor tarda una eternidad en calentar y consume más gasolina.',
    comparison: 'Un genial ejemplo de "automatización sin chips": controla temperatura con física pura en el Volvo y con gestión térmica activa en el Mazda 3.',
  },
  {
    id: 'bomba-agua',
    name: 'Bomba de agua (refrigerante)',
    englishName: 'Coolant Water Pump',
    category: 'electrico-termico',
    badge: 'Circulación',
    photo: '/parts/bomba-agua.jpg',
    credit: 'Wikimedia Commons · Automotive Water Pump',
    lookFor:
      'Una carcasa de aluminio atornillada al frente del motor con una polea afuera y una rueda con aspas curvas (impulsor centrífugo) por la cara interna.',
    howItWorks:
      'Gira arrastrada por la correa del motor. Sus aspas impulsan el refrigerante por fuerza centrífuga para que circule sin parar alrededor de los cilindros, la culata, la calefacción de cabina y el radiador.',
    connectsTo: ['radiador', 'termostato', 'correa-distribucion'],
    wearSigns:
      'Goteo de refrigerante por el pequeño orificio "testigo" inferior, juego en la polea o zumbido de rodamiento anuncian que debe cambiarse pronto.',
    comparison: 'Movida por correa mecánica en Volvo 240 y Mazda 3 2.0; en híbridos, eléctricos y robots suele ser una bomba eléctrica independiente.',
  },
  {
    id: 'alternador',
    name: 'Alternador',
    englishName: 'Automotive Alternator',
    category: 'electrico-termico',
    badge: 'Generador 14 V',
    photo: '/parts/alternador.jpg',
    credit: 'Wikimedia Commons · Automotive Alternator',
    lookFor:
      'Carcasa redondeada de aluminio llena de ranuras de ventilación donde se asoman bobinados de cobre, con una polea metálica al frente.',
    howItWorks:
      'La batería solo arranca el auto; luego el alternador (movido por correa) hace girar un electroimán dentro de bobinas fijas de cobre generando electricidad a ~14,2 V para mantener todo encendido y recargar la batería.',
    connectsTo: ['ciguenal', 'bobina-distribuidor', 'motor-arranque'],
    wearSigns:
      'Luz roja de batería encendida con el motor andando, luces tenues que parpadean o batería nueva que se descarga en un día.',
    comparison: 'Volvo 240: alternador Bosch 55–80 A con regulador simple. Mazda 3 2026: alternador inteligente controlado por ECU que desacopla carga al acelerar fuerte.',
  },
  {
    id: 'motor-arranque',
    name: 'Motor de arranque (burro)',
    englishName: 'Starter Motor',
    category: 'electrico-termico',
    badge: 'Arranque 12 V',
    photo: '/parts/motor-arranque.jpg',
    credit: 'Wikimedia Commons · Automotive Starter Motor',
    lookFor:
      'Dos cilindros metálicos pegados en paralelo: el grande es el motor eléctrico de alto par y el pequeño encima es el solenoide, con un piñón dentado (bendix) en la punta.',
    howItWorks:
      'Un motor a gasolina no puede empezar a girar solo. Al girar la llave (o pulsar START), el solenoide empuja el piñoncito contra los dientes del volante de inercia y el motor eléctrico le da el empujón inicial de ~200 RPM hasta que ocurren las primeras explosiones.',
    connectsTo: ['volante-inercia', 'alternador'],
    wearSigns:
      'Un solo "CLAC" seco al girar la llave con batería cargada suele ser solenoide o carbones gastados; un chirrido metálico indica dientes del piñón dañados.',
    comparison: 'Idéntico principio en Volvo 240 y Mazda 3 2026 (reforzado en versiones con sistema i-Stop para soportar decenas de miles de arranques).',
  },
  {
    id: 'bobina-distribuidor',
    name: 'Distribuidor y bobina de encendido',
    englishName: 'Ignition Distributor & Coil',
    category: 'electrico-termico',
    badge: 'Alto voltaje',
    photo: '/parts/bobina-distribuidor.jpg',
    credit: 'Wikimedia Commons · Ignition Distributor',
    lookFor:
      'El distribuidor tiene una tapa plástica marrón o negra con 5 torres (1 entrada central desde la bobina + 4 salidas hacia las bujías) y un brazo rotor giratorio en su interior.',
    howItWorks:
      'La bobina multiplica 12 V a 25.000 V y el distribuidor gira movido por el motor para dirigir cada descarga al cilindro que justo terminó su compresión (orden 1-3-4-2).',
    connectsTo: ['bujia', 'alternador', 'arbol-levas'],
    wearSigns:
      'Tapa rajada o húmeda, rotor quemado o avance de vacío roto causan fallas en lluvia, tirones o imposibilidad de arrancar.',
    comparison: 'Pieza icónica del Volvo 240 clásico. En el Mazda 3 2026 desaparece por completo gracias a 4 bobinas electrónicas individuales comandadas por la ECU.',
  },

  // ============ 4. TRANSMISIÓN (DEL MOTOR A LAS RUEDAS) ============
  {
    id: 'volante-inercia',
    name: 'Volante de inercia',
    englishName: 'Flywheel',
    category: 'transmision',
    badge: 'Puente motor-caja',
    photo: '/parts/volante-inercia.jpg',
    credit: 'Wikimedia Commons · Flywheel',
    lookFor:
      'Un disco grueso y pesado de hierro/acero con una corona llena de dientes por todo su borde exterior y una cara frontal pulida como espejo.',
    howItWorks:
      'Cumple tres trabajos simultáneos: su masa almacena impulso para suavizar los golpes entre explosiones, su borde dentado recibe el golpe del motor de arranque y su cara pulida sirve de pista para que se acople el disco de embrague.',
    connectsTo: ['ciguenal', 'motor-arranque', 'embrague'],
    wearSigns:
      'Manchas azuladas por sobrecalentamiento o surcos profundos provocan vibración ("trepidación") al soltar el pedal de embrague.',
    comparison: 'Volvo 240: volante sólido de hierro muy duradero. Muchos autos modernos usan volantes bimasa con resortes internos para filtrar vibraciones.',
  },
  {
    id: 'embrague',
    name: 'Embrague (disco y prensa)',
    englishName: 'Clutch Disc & Pressure Plate',
    category: 'transmision',
    badge: 'Elemento de desgaste',
    photo: '/parts/embrague.jpg',
    credit: 'Wikimedia Commons · Clutch Disc',
    lookFor:
      'Un disco circular recubierto de material de fricción gris (similar a pastillas de freno) con resortes amortiguadores en el centro y un agujero estriado en el eje.',
    howItWorks:
      'Normalmente un plato con diafragma elástico (prensa) aprieta este disco contra el volante de inercia para que motor y caja giren juntos. Al pisar el pedal de embrague, liberas esa presión y desconectas la transmisión en un instante.',
    connectsTo: ['volante-inercia', 'caja-cambios'],
    wearSigns:
      'Si aceleras en 3ª/4ª, suben rápido las RPM pero el auto no gana velocidad (y huele a quemado): el embrague está "patinando" por desgaste del forro.',
    comparison: 'Tanto el Volvo 240 manual como el Mazda 3 Core 2.0 manual de 6 marchas comparten exactamente esta arquitectura (cable en clásicos, bomba hidráulica en modernos).',
  },
  {
    id: 'caja-cambios',
    name: 'Caja de cambios manual',
    englishName: 'Manual Gearbox / Transmission',
    category: 'transmision',
    badge: 'Multiplicador de par',
    photo: '/parts/caja-cambios.jpg',
    credit: 'Wikimedia Commons · 5-Speed Manual Transmission',
    lookFor:
      'Carcasa robusta de aluminio acanalado con una palanca arriba, un eje de entrada adelante y un eje de salida atrás; adentro es un reloj suizo de engranajes helicoidales bañados en aceite.',
    howItWorks:
      'Como un motor a gasolina solo entrega buena fuerza entre ~1.500 y 6.000 RPM, la caja combina engranajes pequeños con grandes (1ª = mucha fuerza, poca velocidad) hasta grandes con pequeños (5ª/6ª = alta velocidad, bajas RPM).',
    connectsTo: ['embrague', 'cardan', 'diferencial'],
    wearSigns:
      'Cambios que "raspan" al pasar rápido indican sincronizadores desgastados; zumbido constante al rodar apunta a rodamientos o falta de aceite de caja.',
    comparison: 'Volvo 240: caja longitudinal de 4 o 5 marchas (M45/M46/M47) hacia el cardán. Mazda 3 Core: caja Skyactiv-MT transversal de 6 velocidades ultra precisa.',
  },
  {
    id: 'cardan',
    name: 'Árbol cardán y crucetas',
    englishName: 'Driveshaft & Universal Joint',
    category: 'transmision',
    badge: 'Tracción trasera RWD',
    photo: '/parts/cardan.jpg',
    credit: 'Wikimedia Commons · Cardan Shaft',
    lookFor:
      'Un tubo metálico largo conectado en sus puntas por articulaciones en forma de cruz (crucetas o juntas universales) que permiten doblarse en dos ejes mientras gira.',
    howItWorks:
      'Transmite la rotación de la caja delantera hasta el diferencial trasero bajo el piso del auto. Las crucetas permiten que el eje trasero suba y baje con los baches sin doblar ni quebrar el tubo giratorio.',
    connectsTo: ['caja-cambios', 'diferencial'],
    wearSigns:
      'Un golpe metálico ("clonk") al pasar de neutro a primera o vibración en el piso a 80–100 km/h delatan crucetas con juego o soporte central de goma roto.',
    comparison: 'Sello distintivo del Volvo 240 RWD y de deportivos clásicos de drift. El Mazda 3 2.0 tracción delantera no necesita cardán.',
  },
  {
    id: 'diferencial',
    name: 'Diferencial',
    englishName: 'Automotive Differential',
    category: 'transmision',
    badge: 'Magia en curvas',
    photo: '/parts/diferencial.jpg',
    credit: 'Wikimedia Commons · Cutaway Differential Gears',
    lookFor:
      'Un gran engranaje corona cónico abrazado por una jaula central que aloja cuatro pequeños engranajes cónicos enfrentados entre sí (planetarios y satélites).',
    howItWorks:
      'Cuando doblas en una esquina, la rueda exterior recorre más metros que la interior. El diferencial reparte el torque dejando que una rueda acelere exactamente lo que la otra desacelera, evitando que los neumáticos chillen o se arrastren.',
    connectsTo: ['cardan', 'caja-cambios', 'semieje-homocinetica'],
    wearSigns:
      'Zumbido agudo que cambia entre acelerar y soltar el acelerador indica desgaste en el ajuste entre piñón y corona o falta de aceite SAE 80W-90.',
    comparison: 'Volvo 240: diferencial trasero independiente en eje rígido. Mazda 3 2026: diferencial integrado dentro de la misma carcasa de la caja delantera.',
  },
  {
    id: 'semieje-homocinetica',
    name: 'Semieje y junta homocinética',
    englishName: 'CV Axle / Constant-Velocity Joint',
    category: 'transmision',
    badge: 'Giro articulado',
    photo: '/parts/semieje-homocinetica.jpg',
    credit: 'Wikimedia Commons · Constant Velocity Axle',
    lookFor:
      'Una barra metálica que lleva en cada extremo un fuelle de goma negro en forma de acordeón protegiendo una articulación de bolillas de acero bañadas en grasa negra.',
    howItWorks:
      'Lleva la fuerza desde el diferencial directo a la maza de cada rueda motriz. En autos de tracción delantera (como el Mazda 3), la junta homocinética permite transmitir potencia suave incluso con las ruedas dobladas 35° al estacionar.',
    connectsTo: ['diferencial', 'rodamiento-maza', 'llanta-rin'],
    wearSigns:
      'Un "trac-trac-trac" rítmico al acelerar doblando cerrado es el síntoma clásico de una junta homocinética gastada por fuelle de goma roto.',
    comparison: 'El Volvo 240 usa palieres rectos dentro del eje trasero rígido; el Mazda 3 2026 usa dos semiejes delanteros con juntas homocinéticas en cada extremo.',
  },

  // ============ 5. DIRECCIÓN, SUSPENSIÓN, FRENOS Y RUEDAS ============
  {
    id: 'cremallera-direccion',
    name: 'Cremallera y piñón de dirección',
    englishName: 'Rack and Pinion Steering Gear',
    category: 'chasis-ruedas',
    badge: 'Cómo giran las ruedas',
    photo: '/parts/cremallera-direccion.jpg',
    credit: 'Wikimedia Commons · Steering Rack Cutaway',
    lookFor:
      'Una barra larga metálica horizontal con dientes tallados a lo largo, envuelta por dos fuelles de goma a los lados y un eje pequeño (piñón) entrando desde arriba.',
    howItWorks:
      'Cuando giras el volante, haces rotar el piñón pequeño; sus dientes empujan la barra cremallera hacia la izquierda o la derecha, moviendo ambos brazos de dirección a la vez para orientar las ruedas delanteras.',
    connectsTo: ['rotula-brazo', 'rodamiento-maza', 'llanta-rin'],
    wearSigns:
      'Holgura muerta en el volante, fugas de líquido hidráulico por los fuelles o golpeteos secos en calles empedradas.',
    comparison: 'El Volvo 240 popularizó la dirección de cremallera y piñón (más precisa que cajas antiguas); el Mazda 3 suma asistencia eléctrica inteligente (EPS).',
  },
  {
    id: 'rotula-brazo',
    name: 'Terminal de dirección y rótula',
    englishName: 'Tie-Rod End & Ball Joint',
    category: 'chasis-ruedas',
    badge: 'Articulación clave',
    photo: '/parts/rotula-brazo.jpg',
    credit: 'Wikimedia Commons · Tie-Rod & Ball Joint',
    lookFor:
      'Una esfera metálica encapsulada en un socket con un perno saliente y una capucha protectora de goma llena de grasa —igual que la articulación de tu hombro.',
    howItWorks:
      'Permite que la rueda delantera gire hacia izquierda/derecha con la dirección AL MISMO TIEMPO que sube y baja con la suspensión sin trabarse jamás.',
    connectsTo: ['cremallera-direccion', 'amortiguador-espiral', 'rodamiento-maza'],
    wearSigns:
      'Juego en la rueda al sacudirla levantada, vibración en el volante o desgaste irregular en el borde del neumático. Si se rompe por descuido, la rueda puede soltarse.',
    comparison: 'Pieza mecánica prácticamente sin cambios conceptuales entre 1975 y 2026: pura geometría articulada en Volvo 240, Mazda 3 y suspensiones de robots.',
  },
  {
    id: 'amortiguador-espiral',
    name: 'Amortiguador y espiral (MacPherson)',
    englishName: 'MacPherson Strut & Coil Spring',
    category: 'chasis-ruedas',
    badge: 'Estabilidad y confort',
    photo: '/parts/amortiguador-espiral.jpg',
    credit: 'Wikimedia Commons · MacPherson Strut',
    lookFor:
      'Un resorte grueso helicoidal enrollado alrededor de un cilindro telescópico (amortiguador) coronado por un plato con pernos arriba.',
    howItWorks:
      'El espiral se comprime para absorber baches y sostener el peso del coche; el amortiguador empuja aceite a través de diminutas válvulas internas para frenar la oscilación y mantener el neumático pegado al pavimento.',
    connectsTo: ['rotula-brazo', 'rodamiento-maza', 'llanta-rin'],
    wearSigns:
      'Manchas de aceite chorreando por el vástago, nariz que se hunde demasiado al frenar o auto rebotando tras un lomo de toro.',
    comparison: 'Ambos autos (Volvo 240 y Mazda 3) usan esquema MacPherson delantero —el estándar dorado de la industria por compacto y efectivo.',
  },
  {
    id: 'disco-freno',
    name: 'Disco de freno',
    englishName: 'Ventilated Brake Rotor',
    category: 'chasis-ruedas',
    badge: 'Seguridad activa',
    photo: '/parts/disco-freno.jpg',
    credit: 'Wikimedia Commons · Ventilated Disc Brake',
    lookFor:
      'Un disco grueso de hierro fundido pulido con orificios centrales para los pernos de rueda y canales radiales de ventilación en su canto.',
    howItWorks:
      'Gira a la misma velocidad que la rueda. Al ser mordido por las pastillas de freno, la fricción transforma toda la energía cinética del vehículo en calor y la disipa rápidamente al aire.',
    connectsTo: ['caliper-pastillas', 'rodamiento-maza', 'llanta-rin'],
    wearSigns:
      'Vibración en el pedal de freno y volante al frenar en carretera (disco alabeado/doblado) o un borde escalonado profundo en el perímetro por desgaste.',
    comparison: 'Volvo 240 fue pionero en montar discos en las 4 ruedas desde 1974; el Mazda 3 2026 repite la fórmula con mayor diámetro y asistencia ABS/EBD.',
  },
  {
    id: 'caliper-pastillas',
    name: 'Cáliper (pinza) y pastillas de freno',
    englishName: 'Brake Caliper & Brake Pads',
    category: 'chasis-ruedas',
    badge: 'Elemento de desgaste',
    photo: '/parts/caliper-pastillas.jpg',
    credit: 'Wikimedia Commons · Disc Brake Pads',
    lookFor:
      'Las pastillas son bloques de compuesto abrasivo pegados a una placa metálica; van alojadas dentro de la mordaza (cáliper) que abraza al disco como una pinza gigante.',
    howItWorks:
      'Al pisar el freno, la presión hidráulica empuja uno o más pistones dentro del cáliper, apretando ambas pastillas contra las dos caras del disco con toneladas de fuerza controlada.',
    connectsTo: ['disco-freno', 'rodamiento-maza'],
    wearSigns:
      'Chirrido metálico agudo al frenar (aviso del testigo metálico de desgaste). Si se gastan por completo, el hierro raya y arruina el disco.',
    comparison: 'En autos de calle se prioriza frenada silenciosa desde frío; en conducción deportiva / pista se usan compuestos de alta temperatura para evitar fatiga (fading).',
  },
  {
    id: 'rodamiento-maza',
    name: 'Maza y rodamiento de rueda',
    englishName: 'Wheel Hub & Bearing Assembly',
    category: 'chasis-ruedas',
    badge: 'Giro sin fricción',
    photo: '/parts/rodamiento-maza.jpg',
    credit: 'Wikimedia Commons · Wheel Hub Bearing Assembly',
    lookFor:
      'Un bloque circular de acero con los 5 pernos donde se atornilla la rueda y un anillo interno de rodillos o bolillas de acero ultra pulidas.',
    howItWorks:
      'Es la pieza silenciosa que permite que una rueda cargue más de 350 kg de peso y gire a 120 km/h con fricción casi cero, sin calentarse ni frenar el vehículo.',
    connectsTo: ['llanta-rin', 'disco-freno', 'semieje-homocinetica', 'amortiguador-espiral'],
    wearSigns:
      'Un zumbido grave y constante ("uuuuuuh") que sube de tono con la velocidad y cambia al cargar peso hacia un lado en una curva.',
    comparison: 'Volvo 240: rodamientos cónicos ajustables y engrasables a mano. Mazda 3 2026: conjunto maza-rodamiento sellado con anillo magnético para el sensor ABS.',
  },
  {
    id: 'llanta-rin',
    name: 'Llanta (rin)',
    englishName: 'Wheel Rim (Alloy / Steel)',
    category: 'chasis-ruedas',
    badge: 'Soporte estructural',
    photo: '/parts/llanta-rin.jpg',
    credit: 'Wikimedia Commons · Alloy Wheel Rim',
    lookFor:
      'El aro metálico (de acero estampado o aleación de aluminio) con rayos, talón donde calza herméticamente el neumático y los agujeros para los pernos de sujeción.',
    howItWorks:
      'Transmite el par de aceleración y frenado desde la maza hacia el neumático y mantiene sellado el aire comprimido en su interior. Su diámetro (ej. 14", 16", 18"), ancho, apernadura (PCD) y desplazamiento (offset ET) definen cómo calza en el guardabarros.',
    connectsTo: ['neumatico', 'rodamiento-maza', 'disco-freno'],
    wearSigns:
      'Golpes en el borde por baches profundos causan fugas lentas de aire o vibración a partir de 90 km/h (requiere balanceo o reparación).',
    comparison: 'Volvo 245 de tus fotos: clásicas llantas de aleación multirrayo "Corona" de 14" (5×108). Mazda 3 Core 2.0: aleación ligera de 16" (5×114,3).',
  },
  {
    id: 'neumatico',
    name: 'Neumático (cubierta)',
    englishName: 'Pneumatic Tire & Sidewall',
    category: 'chasis-ruedas',
    badge: 'Único contacto al piso',
    photo: '/parts/neumatico.jpg',
    credit: 'Wikimedia Commons · Car Tire Sidewall Markings',
    lookFor:
      'Estructura de caucho compuesto reforzada por dentro con mallas de acero y poliéster; en su costado (flanco) lleva grabado el código exacto de tamaño, carga y velocidad (p. ej. 205/60 R16 92V).',
    howItWorks:
      'Actúa como primer amortiguador, evacua agua por sus surcos para evitar aquaplaning y genera el agarre químico y mecánico que permite acelerar, doblar y frenar. Sin agarre aquí, ningún motor ni freno sirve de nada.',
    connectsTo: ['llanta-rin', 'amortiguador-espiral', 'disco-freno'],
    wearSigns:
      'Dibujo bajo los 1,6 mm legales (testigo TWI), grietas por edad (>6 años), "huevos" en el flanco o desgaste cargado a un solo borde por mala alineación o presión incorrecta.',
    comparison: 'Presión típica: ~30–32 PSI en un Volvo 240 con perfil 70 cómodo vs. 36 PSI en el Mazda 3 2026 con perfil 60 optimizado para eficiencia y respuesta.',
  },
];
