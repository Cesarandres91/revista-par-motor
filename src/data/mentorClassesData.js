/**
 * PAR MOTOR — CLASES CON EL MAESTRO KENJI (10 ENSEÑANZAS ESENCIALES)
 *
 * Fundamentos de mecánica real aplicables tanto a la conducción diaria como
 * a los casos de diagnóstico que llegan al taller:
 *  - Qué hace cada pieza (pistón, cigüeñal, árbol de levas, lubricación, etc.)
 *  - Partes clave que debes reconocer bajo el capó
 *  - Fallos típicos del día a día y del taller
 *  - Regla de oro anti-estafa de Kenji
 *  - 3 preguntas prácticas interactivas después de cada enseñanza
 */

export const MENTOR_CLASSES = [
  {
    id: 'class-01-piston-biela',
    number: '01',
    title: 'El Pistón, la Biela y los 4 Tiempos',
    subtitle: 'El corazón que transforma la explosión de gasolina en fuerza mecánica.',
    category: 'Motor Interno',
    partPhoto: '/parts/piston-biela.jpg',
    mentorMood: 'point',
    kenjiIntro:
      '“Si entiendes qué pasa dentro de un cilindro, ya entiendes la mitad de cualquier motor. El pistón es tu martillo de fuerza y los anillos son su sello hermético.”',
    whatItDoes:
      'El pistón sube y baja dentro del cilindro miles de veces por minuto cumpliendo el ciclo de 4 tiempos: Admisión (aspira aire y combustible), Compresión (aprieta la mezcla), Explosión/Fuerza (la bujía enciende la mezcla y empuja el pistón hacia abajo) y Escape (expulsa los gases quemados). La biela conecta el pistón con el cigüeñal.',
    keyParts: [
      'Cabeza del pistón: soporta presiones extremas y temperaturas >1.000 °C en cada explosión.',
      'Anillos de compresión (2 superiores): sellan la cámara para que no escape fuerza hacia el cárter.',
      'Anillo rascador de aceite (inferior): barre el exceso de aceite de las paredes del cilindro para que no se queme.',
      'Biela y cojinetes (metales de biela): transmiten el empuje del pistón al cigüeñal flotando sobre una película micrométrica de aceite.',
    ],
    typicalFailures: [
      'Anillos gastados o pegados: el aceite pasa a la cámara de combustión y sale humo AZUL por el escape con olor a aceite quemado.',
      'Falta de aceite o aceite degradado: se rayan los metales de biela y aparece un golpe metálico seco (“golpe de biela”) que acelera con las RPM.',
      'Baja compresión en un cilindro: el motor vibra en ralentí, pierde fuerza en subidas y registra fallos de encendido (misfire).',
    ],
    relatedCases: ['Caso 01 · Condensación vs Culata', 'Caso 17 · Culata Real WRX'],
    kenjiRule:
      'Humo azul = aceite quemándose (anillos o sellos de válvula). Humo blanco denso dulce = refrigerante en combustión. Vapor tenue en mañana fría = condensación normal.',
    quiz: [
      {
        id: 'mc1-q1',
        question: '¿Cuál es la función principal del anillo inferior (anillo rascador) en un pistón?',
        options: [
          'Generar la chispa eléctrica dentro del cilindro.',
          'Barrer el exceso de aceite de las paredes del cilindro para que no pase a quemarse en la combustión.',
          'Bomba de agua secundaria del bloque motor.',
        ],
        correctIndex: 1,
        explanation:
          'El anillo rascador deja solo una película microscópica lubricante y devuelve el exceso de aceite al cárter; si se gasta, el auto quema aceite y tira humo azul.',
      },
      {
        id: 'mc1-q2',
        question: '¿En cuál de los 4 tiempos el pistón es empujado hacia abajo entregando potencia real al motor?',
        options: [
          'En el tiempo de Explosión / Expansión (justo tras saltar la chispa).',
          'En el tiempo de Escape.',
          'En el tiempo de Admisión.',
        ],
        correctIndex: 0,
        explanation:
          'Solo 1 de los 4 tiempos produce trabajo útil: la expansión de gases quemados tras la ignición. Los otros tres tiempos consumen inercia.',
      },
      {
        id: 'mc1-q3',
        question: 'Un cliente llega preocupado por humo AZUL constante en el escape y consumo alto de aceite. ¿Qué te indica la mecánica?',
        options: [
          'Que la batería está descargada.',
          'Que está pasando aceite hacia la cámara de combustión (anillos de pistón gastados o retenes de válvula).',
          'Que el líquido de frenos tiene humedad.',
        ],
        correctIndex: 1,
        explanation:
          'El humo azulado siempre delata aceite quemándose dentro de los cilindros, distinto del vapor blanco de refrigerante o el humo negro de mezcla muy rica.',
      },
    ],
  },
  {
    id: 'class-02-ciguenal-volante',
    number: '02',
    title: 'El Cigüeñal, Volante de Inercia y Sensor CKP',
    subtitle: 'Cómo el sube-y-baja de los pistones se convierte en rotación hacia las ruedas.',
    category: 'Motor Interno',
    partPhoto: '/parts/ciguenal.jpg',
    mentorMood: 'idle',
    kenjiIntro:
      '“Piensa en el cigüeñal como los pedales de una bicicleta: tus piernas (los pistones) suben y bajan, pero los pedales convierten eso en un giro continuo que mueve la rueda.”',
    whatItDoes:
      'El cigüeñal es el eje principal en la base del motor. Recibe el empuje lineal de las bielas y lo transforma en movimiento rotatorio (par motor o torque). En un extremo lleva el volante de inercia (que suaviza el giro y acopla el embrague) y en el otro la polea que mueve correas de accesorios y distribución.',
    keyParts: [
      'Muñones de bancada y de biela: superficies pulidas a espejo donde gira el cigüeñal sobre película de aceite a presión.',
      'Volante de inercia (Flywheel): disco pesado que almacena energía cinética para que el motor no se detenga entre explosiones y trae los dientes donde engrana el motor de arranque.',
      'Sensor CKP (Posición del Cigüeñal): lee una rueda dentada del cigüeñal para decirle a la ECU exactamente las RPM y cuándo lanzar chispa e inyección.',
      'Retén trasero del cigüeñal: sello circular que evita que el aceite del motor salga hacia el embrague.',
    ],
    typicalFailures: [
      'Sensor CKP fallando en caliente: el motor arranca perfecto en frío, pero al tomar temperatura se apaga de golpe en un semáforo y vuelve a partir tras enfriar 20 minutos.',
      'Retén trasero sudando por PCV tapada: la presión interna del cárter empuja aceite por el retén aunque el retén esté sano.',
      'Baja presión de aceite: destruye en segundos los metales de bancada del cigüeñal.',
    ],
    relatedCases: ['Caso 12 · CKP en Caliente Corolla', 'Caso 05 · PCV Volvo 245'],
    kenjiRule:
      'Si un auto gira con fuerza al dar arranque pero la aguja del tacómetro (RPM) ni se mueve y no hay chispa ni inyección, sospecha de inmediato del Sensor CKP.',
    quiz: [
      {
        id: 'mc2-q1',
        question: '¿Qué transformación mecánica realiza el cigüeñal?',
        options: [
          'Convierte corriente alterna en 12 V continuos.',
          'Transforma el movimiento lineal alternativo (sube y baja) de los pistones en movimiento rotatorio continuo.',
          'Enfría el refrigerante del radiador.',
        ],
        correctIndex: 1,
        explanation:
          'Igual que las bielas y pedales de una bicicleta, el cigüeñal traduce los empujes verticales de cada cilindro en giro (torque) hacia la transmisión.',
      },
      {
        id: 'mc2-q2',
        question: 'Un Corolla arranca bien en frío, pero al llegar a temperatura normal se apaga súbitamente y no vuelve a partir hasta enfriar 20 min. ¿Qué pieza ligada al cigüeñal es la sospechosa clásica?',
        options: [
          'El sensor de posición del cigüeñal (CKP), cuya bobina interna se abre al calentarse.',
          'El filtro de aire de cabina.',
          'Las pastillas de freno traseras.',
        ],
        correctIndex: 0,
        explanation:
          'Sin señal del sensor CKP la ECU no sabe que el cigüeñal está girando, por lo que corta chispa e inyección de inmediato por seguridad.',
      },
      {
        id: 'mc2-q3',
        question: '¿Para qué sirve el volante de inercia atornillado al extremo trasero del cigüeñal?',
        options: [
          'Para guardar líquido limpiaparabrisas.',
          'Para suavizar el giro del motor entre explosiones, ofrecer superficie al embrague y engranar el motor de arranque.',
          'Para medir la presión de los neumáticos.',
        ],
        correctIndex: 1,
        explanation:
          'Sin la masa giratoria del volante de inercia, un motor de 4 cilindros vibraría violentamente y se calaría al soltar el acelerador.',
      },
    ],
  },
  {
    id: 'class-03-arbol-levas-distribucion',
    number: '03',
    title: 'Árbol de Levas, Válvulas y Distribución',
    subtitle: 'El director de orquesta que abre y cierra el motor al milisegundo exacto.',
    category: 'Motor Interno',
    partPhoto: '/parts/arbol-levas.jpg',
    mentorMood: 'warn',
    kenjiIntro:
      '“Si el cigüeñal es el músculo, el árbol de levas es el relojero. Si la correa que los une se corta en un motor de interferencia, pistones y válvulas chocan en una fracción de segundo.”',
    whatItDoes:
      'El árbol de levas es un eje con lóbulos ovalados (levas) ubicado en la culata (cabeza del motor). Al girar, empuja las válvulas de admisión para dejar entrar aire fresco y las de escape para sacar gases quemados. Está sincronizado con el cigüeñal mediante correa o cadena de distribución en relación exacta 2:1 (dos vueltas del cigüeñal por una del árbol de levas).',
    keyParts: [
      'Lóbulos (levas): determinan cuánto se abre cada válvula y durante cuántos grados permanece abierta.',
      'Válvulas de admisión y escape + resortes: sellan herméticamente la cámara durante la compresión y explosión.',
      'Correa o Cadena de distribución + tensor: mantienen sincronizados cigüeñal y árbol de levas. Una correa de goma tiene vida útil fija (60.000–100.000 km o 5 años).',
      'Sistemas variables (VVT / VTEC): usan presión de aceite controlada por solenoides para variar el momento de apertura según RPM.',
    ],
    typicalFailures: [
      'Correa de distribución vencida o tensor ruidoso: si se corta o salta dientes, se doblan válvulas y se rompe el motor (reparación costosísima).',
      'Correa húmeda (bañada en aceite, ej. PureTech): si se usa aceite incorrecto, la goma se deshace y tapa el colador de aceite.',
      'Solenoide VVT/VTEC tapado por aceite viejo: el motor pierde fuerza arriba de 4.000 RPM y enciende Check Engine.',
    ],
    relatedCases: ['Caso 20 · Correa Húmeda 208', 'Caso 16 · VTEC Aceite Civic', 'Caso 27 · Tensor Correa Clio'],
    kenjiRule:
      'Al comprar un auto usado con correa de distribución sin historial comprobable, cámbiala de inmediato con tensor y bomba de agua: ahorrarte $250 hoy puede costarte $2.500 mañana.',
    quiz: [
      {
        id: 'mc3-q1',
        question: '¿Qué función cumple el árbol de levas en el motor?',
        options: [
          'Abrir y cerrar las válvulas de admisión y escape en el instante exacto del ciclo de 4 tiempos.',
          'Frenar las ruedas traseras en bajadas.',
          'Cargar la batería de 12 V.',
        ],
        correctIndex: 0,
        explanation:
          'Los lóbulos del árbol de levas empujan las válvulas en sincronía exacta con la posición de cada pistón.',
      },
      {
        id: 'mc3-q2',
        question: '¿Qué ocurre si se corta la correa de distribución en un motor moderno de interferencia?',
        options: [
          'El auto sigue andando igual pero con menos aire acondicionado.',
          'Se pierde la sincronización y los pistones golpean las válvulas abiertas, doblándolas y causando daños graves.',
          'Solo se apaga la radio.',
        ],
        correctIndex: 1,
        explanation:
          'En motores de interferencia las válvulas abiertas ocupan el mismo espacio al que sube el pistón: sin correa sincronizada, chocan violentamente.',
      },
      {
        id: 'mc3-q3',
        question: '¿Por qué un sistema VVT o VTEC puede dejar de funcionar si extiendes demasiado los cambios de aceite?',
        options: [
          'Porque los actuadores y solenoides variables funcionan con presión de aceite limpia a través de microfiltros que se tapan con lodo.',
          'Porque usan gasolina diésel.',
          'Porque se desinflan los neumáticos.',
        ],
        correctIndex: 0,
        explanation:
          'El aceite sucio obstruye la malla del solenoide VVT/VTEC e impide que la presión hidráulica desplace el árbol de levas o trabe el balancín.',
      },
    ],
  },
  {
    id: 'class-04-lubricacion-pcv',
    number: '04',
    title: 'Lubricación, Aceite de Motor y Válvula PCV',
    subtitle: 'La sangre del motor: cómo leer la varilla y evitar falsas culatas quemadas.',
    category: 'Fluidos y Motor',
    partPhoto: '/parts/varilla-aceite.jpg',
    mentorMood: 'point',
    kenjiIntro:
      '“El aceite no solo resbala: también limpia, enfría y sella. Y saber mirar la varilla en frío te ahorra más estafas que cualquier escáner caro.”',
    whatItDoes:
      'La bomba de aceite aspira lubricante del cárter inferior, lo pasa por el filtro de aceite y lo envía a presión (2–4 bar) hacia el cigüeñal, bielas, pistones y árbol de levas. La válvula PCV ventila los gases que escapan al cárter para que el motor no se infle por dentro.',
    keyParts: [
      'Varilla de nivel: se mide SIEMPRE con motor apagado (OFF) y piso plano entre marcas MIN y MAX.',
      'Filtro de aceite: retiene limaduras y hollín; debe cambiarse en cada cambio de aceite.',
      'Testigo rojo de aceitera en el tablero: mide PRESIÓN de aceite (NO nivel). Si se enciende en marcha, apaga el motor en 3 segundos.',
      'Válvula / Trampa PCV: libera presión interna del cárter hacia la admisión para quemar vapores.',
    ],
    typicalFailures: [
      'Pasta “café con leche” solo bajo el tapón en invierno: en viajes cortos (<10 min) el aceite no llega a 90 °C y condensa vapor de agua normal; si la varilla está limpia, ¡la culata está sana!',
      'Válvula PCV tapada: el cárter se presuriza y el motor empieza a sudar aceite por todos los retenes sanos.',
      'Usar viscosidad incorrecta (ej. 20W-50 en motor moderno 0W-20): tarda demasiado en llegar arriba al arrancar en frío.',
    ],
    relatedCases: ['Caso 01 · Pasta Café con Leche', 'Caso 05 · PCV Volvo 245', 'Caso 25 · CCV BMW E36'],
    kenjiRule:
      'Jamás conduzcas ni una cuadra con el testigo rojo de presión de aceite encendido: sin presión, un motor se funde en menos de 30 segundos.',
    quiz: [
      {
        id: 'mc4-q1',
        question: '¿Qué indica realmente el testigo rojo con forma de aceitera si se enciende con el motor andando?',
        options: [
          'Que toca cambio de aceite en los próximos 500 km.',
          'Pérdida crítica de PRESIÓN de aceite: debes detenerte y apagar el motor de inmediato.',
          'Que el tanque de gasolina está lleno.',
        ],
        correctIndex: 1,
        explanation:
          'Ese testigo es un presostato de emergencia: cuando prende en marcha, las piezas internas ya no están recibiendo lubricación a presión.',
      },
      {
        id: 'mc4-q2',
        question: 'Ves pasta café con leche solo debajo del tapón superior en invierno tras viajes de 5 minutos, pero la varilla sale ámbar limpia y el refrigerante no baja. ¿Qué es?',
        options: [
          'Empaque de culata quemado obligatoriamente.',
          'Condensación inofensiva de humedad porque el aceite nunca alcanzó temperatura de evaporación (>90 °C).',
          'Falla de la caja de cambios.',
        ],
        correctIndex: 1,
        explanation:
          'Si hubiera fuga real de culata, la emulsión estaría en todo el cárter (varilla lechosa) y bajaría el refrigerante.',
      },
      {
        id: 'mc4-q3',
        question: '¿Por qué una válvula PCV tapada hace que el motor transpire aceite por empaques y retenes sanos?',
        options: [
          'Porque los gases de combustión que pasan al cárter no tienen salida, aumentan la presión interna y empujan el aceite hacia afuera.',
          'Porque enfría demasiado el motor.',
          'Porque derrite las bujías.',
        ],
        correctIndex: 0,
        explanation:
          'Antes de gastar una fortuna cambiando retenes de cigüeñal o tapa de válvulas, revisa siempre que la ventilación PCV esté destapada.',
      },
    ],
  },
  {
    id: 'class-05-refrigeracion-termostato',
    number: '05',
    title: 'Refrigeración: Radiador, Termostato y Bomba de Agua',
    subtitle: 'La olla a presión controlada que evita que el motor se funda a 90 °C.',
    category: 'Termodinámica',
    partPhoto: '/parts/termostato.jpg',
    mentorMood: 'warn',
    kenjiIntro:
      '“Un motor a gasolina desperdicia más calor del que convierte en movimiento. Sin el termostato, la bomba de agua y la presión correcta de tapa, en 5 minutos de taco hierve todo.”',
    whatItDoes:
      'La bomba de agua hace circular refrigerante (mezcla 50/50 agua desmineralizada + anticongelante) por conductos internos del bloque y culata. El termostato se mantiene cerrado en frío para que el motor caliente rápido a ~88–92 °C y luego abre paso hacia el radiador frontal, donde el viento y el electroventilador disipan el calor.',
    keyParts: [
      'Termostato: válvula térmica mecánica con cera calibrada; regula la temperatura estable de trabajo.',
      'Bomba de agua: turbina impulsada por correa; trae un orificio testigo (weep hole) que gotea cuando su sello se vence.',
      'Tapa presurizada (~1,0 bar): eleva el punto de ebullición del refrigerante de 100 °C hasta ~126 °C.',
      'Electroventilador y bulbo/sensor ECT: encienden el ventilador al estar detenido en el tráfico.',
    ],
    typicalFailures: [
      'Termostato trabado cerrado: el motor recalienta con el ventilador a fondo, la manguera superior quema (>105 °C) pero la inferior está tibia (~50 °C).',
      'Bomba de agua con rodamiento gastado: silbido metálico en la correa + goteo de refrigerante por el orificio testigo.',
      'Electroventilador sin arrancar en taco: en carretera anda fresco (por el viento), pero detenido en semáforo sube la aguja roja.',
    ],
    relatedCases: ['Caso 10 · Termostato Touge', 'Caso 19 · Electroventilador Accent', 'Caso 31 · Bomba de Agua Mazda'],
    kenjiRule:
      'NUNCA abras la tapa del radiador o vaso de expansión con el motor caliente: al perder la presión de 1 bar, el líquido a 105 °C hierve explosivamente en tu cara.',
    quiz: [
      {
        id: 'mc5-q1',
        question: 'El motor recalienta a 108 °C, el electroventilador gira al máximo, la manguera superior del radiador quema (106 °C) y la inferior está apenas tibia (52 °C). ¿Qué falla?',
        options: [
          'El termostato está trabado cerrado e impide circular el refrigerante por el radiador.',
          'Falta cargar el aire acondicionado.',
          'La batería tiene bajo voltaje.',
        ],
        correctIndex: 0,
        explanation:
          'Si el agua caliente no logra cruzar el radiador, la entrada arde y el retorno queda frío/tibio: síntoma clásico de termostato cerrado.',
      },
      {
        id: 'mc5-q2',
        question: '¿Para qué sirve el pequeño orificio testigo (weep hole) en el cuerpo de una bomba de agua?',
        options: [
          'Para rellenar aceite de motor.',
          'Para avisar con un goteo que el sello mecánico se venció ANTES de que el rodamiento se trabe y corte la correa.',
          'Para medir la presión de gasolina.',
        ],
        correctIndex: 1,
        explanation:
          'Es una alarma mecánica de fábrica: cuando ves gotas bajo la polea de la bomba, es hora de cambiarla de inmediato.',
      },
      {
        id: 'mc5-q3',
        question: '¿Por qué es peligroso abrir la tapa del radiador cuando el motor está caliente?',
        options: [
          'Porque al liberar la presión (~1 bar), el punto de ebullición cae de golpe y el refrigerante hierve violentamente causando quemaduras graves.',
          'Porque se borran los códigos OBD-II.',
          'Porque entra aire frío al tanque de gasolina.',
        ],
        correctIndex: 0,
        explanation:
          'El sistema funciona como una olla a presión: siempre deja enfriar el motor antes de abrir el circuito.',
      },
    ],
  },
  {
    id: 'class-06-encendido-bujias-bobinas',
    number: '06',
    title: 'Encendido: Bujías, Cables y Bobinas (COP)',
    subtitle: 'Cómo nacen 30.000 voltios y por qué un auto falla solo al subir cuestas.',
    category: 'Encendido',
    partPhoto: '/parts/bobina-encendido.jpg',
    mentorMood: 'point',
    kenjiIntro:
      '“Sin chispa a tiempo no hay explosión. Y el mejor truco del taller cuesta cero pesos: intercambiar una bobina de cilindro para ver si la falla viaja con ella.”',
    whatItDoes:
      'El sistema de encendido transforma los 12 voltios de la batería en un pulso de 20.000 a 35.000 voltios mediante bobinas (una por cilindro en autos modernos Coil-on-Plug, o una central con cables en clásicos) para que salte un arco eléctrico limpio en la punta de la bujía.',
    keyParts: [
      'Bobina de encendido (COP): transformador de alto voltaje controlado por la ECU para cada cilindro.',
      'Bujía: soporta calor y presión; la distancia (luz) entre sus electrodos debe ser exacta (típicamente 0,8–1,1 mm).',
      'Cables de alta tensión (en sistemas tradicionales): conducen los 30 kV sin fugas hacia las bujías.',
      'Bota aislante de goma: impide que la alta tensión se escape hacia la culata metálica en vez de saltar en la bujía.',
    ],
    typicalFailures: [
      'Tirones SOLO al subir una cuesta o acelerar fuerte: a mayor presión en el cilindro, la chispa requiere más voltaje (Ley de Paschen) y fuga por una bobina o bota fisurada.',
      'Cable de bujía abierto o bujía gastada (>1,5 mm): motor tiembla en 3 cilindros (P0301–P0304) y olor a gasolina cruda en el escape.',
      'Prueba gratuita de oro: intercambia la bobina del cilindro con falla (#3) con uno sano (#1); si el código cambia de P0303 a P0301, confirmaste 100% que es la bobina.',
    ],
    relatedCases: ['Caso 08 · Bobina COP en Subida', 'Caso 30 · Cable y Bujía VW Gol'],
    kenjiRule:
      'Un fallo en un solo cilindro (P0301–P0304) con olor a bencina casi nunca es bomba de gasolina ni los 4 inyectores: revisa primero bujía, cable o bobina de ese cilindro.',
    quiz: [
      {
        id: 'mc6-q1',
        question: 'Un auto marca código P0303 (falla cilindro 3). Intercambias la bobina #3 con la #1 y ahora marca P0301. ¿Qué demostraste?',
        options: [
          'Que hay que cambiar la bomba de gasolina.',
          'Que esa bobina específica está fallando y movió la falla al cilindro #1.',
          'Que el motor no tiene compresión en el cilindro #3.',
        ],
        correctIndex: 1,
        explanation:
          'El intercambio cruzado de bobinas es la prueba más rápida, barata y científica del taller para confirmar una bobina defectuosa.',
      },
      {
        id: 'mc6-q2',
        question: '¿Por qué una bobina ligeramente agrietada suele fallar al subir una cuesta con acelerador a fondo y no en ralentí?',
        options: [
          'Porque bajo alta carga aumenta la presión dentro del cilindro, exigiendo mucho más voltaje para que salte la chispa (Ley de Paschen).',
          'Porque la gravedad empuja la gasolina hacia atrás.',
          'Porque el velocímetro consume toda la batería.',
        ],
        correctIndex: 0,
        explanation:
          'Al subir la presión de aire en la cámara, cuesta más ionizar el espacio de la bujía y la chispa busca el camino fácil fugando por la grieta de la bota.',
      },
      {
        id: 'mc6-q3',
        question: 'Un cilindro no tiene chispa pero su inyector funciona bien. ¿Qué síntoma típico notarás en el escape?',
        options: [
          'Olor a gasolina cruda sin quemar (y vibración del motor trabajando en 3 cilindros).',
          'Aire frío saliendo por la calefacción.',
          'Aumento de la presión de los neumáticos.',
        ],
        correctIndex: 0,
        explanation:
          'Sin chispa, el combustible inyectado sale sin quemarse hacia el escape (peligroso para el catalizador si se maneja mucho tiempo así).',
      },
    ],
  },
  {
    id: 'class-07-admision-sensores-obd',
    number: '07',
    title: 'Admisión, Sensores (MAF/MAP/Lambda) y OBD-II',
    subtitle: 'Cómo respira el motor, qué son las fugas de vacío y cómo descubrir estafas en usados.',
    category: 'Electrónica y Mezcla',
    partPhoto: '/parts/sonda-lambda.jpg',
    mentorMood: 'idle',
    kenjiIntro:
      '“Un motor moderno es una balanza de precisión: 14,7 partes de aire por 1 de gasolina. Si entra aire ‘pirata’ por una manguera rota, la ECU se vuelve loca tratando de compensar.”',
    whatItDoes:
      'El aire entra por el filtro, pasa por el sensor MAF (mide masa de aire) o el múltiple con sensor MAP (mide vacío/presión), cruza el cuerpo de mariposa y se mezcla con la gasolina dosificada por los inyectores. En el escape, la Sonda Lambda (O₂) verifica si sobró o faltó oxígeno y le dice a la ECU cuánto ajustar (Fuel Trims: STFT/LTFT).',
    keyParts: [
      'Sensor MAF / MAP: calculan exactamente cuánto aire está entrando para dosificar la gasolina justa.',
      'Cuerpo de mariposa y válvula IAC: controlan el aire en aceleración y en ralentí.',
      'Sonda Lambda (O₂): mide el oxígeno residual en el escape para mantener la mezcla en 14,7:1.',
      'Puerto OBD-II: entrega códigos de falla (DTC), Fuel Trims en vivo y Monitores de Emisiones (READY / NOT READY).',
    ],
    typicalFailures: [
      'Fuga de vacío post-MAF (código P0171 Mezcla Pobre): entra aire no medido; el STFT marca +18% en ralentí pero baja a +3% al acelerar.',
      'Válvula IAC carbonizada o manguera MAP rota: ralentí inestable que sube y baja solo en los semáforos.',
      'Estafa en auto usado: vendedor borra la luz Check Engine minutos antes; el escáner muestra 0 DTC pero los Monitores aparecen en NOT READY.',
    ],
    relatedCases: ['Caso 03 · Vacío P0171 Mazda', 'Caso 11 · IAC/MAP Corsa', 'Caso 07 · Pre-compra Anti-Clavos'],
    kenjiRule:
      'Jamás compres un auto usado sin mirar los Monitores OBD-II: 0 códigos con monitores NOT READY significa que borraron las fallas recién para ocultártelas.',
    quiz: [
      {
        id: 'mc7-q1',
        question: 'Un motor marca P0171 (Mezcla Pobre). En ralentí el ajuste de combustible (STFT) está en +19%, pero al acelerar a 2.500 RPM cae a +3%. ¿Qué es?',
        options: [
          'Una fuga de vacío (aire no medido entrando después del sensor MAF).',
          'La computadora ECU quemada.',
          'Falta cambiar las 4 ruedas.',
        ],
        correctIndex: 0,
        explanation:
          'En ralentí hay mucho vacío y poco aire pasando por el MAF, por eso una manguera rota pesa muchísimo; al acelerar el vacío baja y la fuga casi desaparece en proporción.',
      },
      {
        id: 'mc7-q2',
        question: 'Al revisar un auto usado antes de comprarlo, la luz Check Engine está apagada y hay 0 códigos, pero 5 monitores dicen NOT READY. ¿Qué significa?',
        options: [
          'Que el auto está nuevo de fábrica.',
          'Que alguien borró la memoria OBD-II hace muy pocos kilómetros para ocultar fallas pendientes.',
          'Que el tanque de gasolina está por la mitad.',
        ],
        correctIndex: 1,
        explanation:
          'Al borrar códigos, la ECU reinicia sus autochequeos internos a NOT READY hasta completar varios ciclos de manejo.',
      },
      {
        id: 'mc7-q3',
        question: '¿Qué pieza controla el flujo de aire en ralentí y, al llenarse de carbonilla, provoca que las RPM suban y bajen solas en el semáforo?',
        options: [
          'El cuerpo de mariposa / válvula de control de ralentí (IAC).',
          'El diferencial trasero.',
          'El radiador de calefacción.',
        ],
        correctIndex: 0,
        explanation:
          'La carbonilla aceitosa traba el vástago de la IAC o la mariposa, haciendo que la ECU sobrecorrija continuamente el ralentí.',
      },
    ],
  },
  {
    id: 'class-08-electricidad-12v',
    number: '08',
    title: 'Electricidad 12V: Batería, Alternador y Masas',
    subtitle: 'Los 3 números mágicos del multímetro que resuelven el 90% de las fallas eléctricas.',
    category: 'Electricidad 12V',
    partPhoto: '/parts/alternador.jpg',
    mentorMood: 'point',
    kenjiIntro:
      '“Con un multímetro de $15 y sabiendo tres números —12,6 V en reposo, 14,2 V andando y menos de 40 mA dormido— nadie te vuelve a vender una batería ni un alternador innecesario.”',
    whatItDoes:
      'La batería de 12 V almacena energía química para entregar 150–250 amperios al motor de arranque durante 2 segundos. Apenas el motor enciende, el alternador (movido por correa) toma el relevo: alimenta todo el auto y recarga la batería manteniendo ~13,8–14,4 V. La carrocería metálica actúa como el cable negativo (masa).',
    keyParts: [
      'Batería 12V: sana en reposo (OFF) marca ~12,6 V; bajo 12,0 V está descargada.',
      'Alternador + puente de diodos: genera electricidad en marcha (RUN) a ~13,8–14,4 V DC sin rizado AC.',
      'Motor de arranque (burro): motor eléctrico potente que gira el volante de inercia al dar llave.',
      'Cables y trenzas de masa (–): cierran el circuito entre batería, chasis y bloque motor.',
    ],
    typicalFailures: [
      'Masa sulfatada o floja: en reposo marca 12,6 V, pero al dar arranque caen 3+ voltios por resistencia (V = I × R) y gira lentísimo.',
      'Alternador con diodo quemado: batería nueva muere en 2 días, voltaje en RUN queda en ~11,8 V y testigo rojo de batería encendido.',
      'Consumo parasitario (vampiro): un accesorio mal conectado a 12 V constantes consume >250 mA en OFF y descarga la batería en un fin de semana.',
    ],
    relatedCases: ['Caso 02 · Masa Arranque Volvo', 'Caso 06 · Vampiro 12V Mazda', 'Caso 29 · Alternador Yaris'],
    kenjiRule:
      'Al desconectar una batería, quita SIEMPRE primero el borne negativo (–) y conéctalo al último: así evitas cortocircuitos si tu llave toca la carrocería.',
    quiz: [
      {
        id: 'mc8-q1',
        question: 'Con el motor encendido (RUN), ¿qué voltaje sano debes medir en los bornes de la batería si el alternador trabaja bien?',
        options: [
          'Entre 13,8 V y 14,4 V.',
          'Exactamente 9,0 V.',
          'Más de 24,0 V.',
        ],
        correctIndex: 0,
        explanation:
          'El alternador debe superar el voltaje de reposo de la batería (12,6 V) para poder recargarla, regulándose entre 13,8 y 14,4 V.',
      },
      {
        id: 'mc8-q2',
        question: 'Un auto tiene batería sana (12,6 V) pero al dar arranque gira muy lento y mides 3,5 V de caída en el cable negro de masa al bloque. ¿Qué reparas?',
        options: [
          'Limpias y reemplazas el cable/trenza de masa sulfatado (cuesta ~$15).',
          'Cambias batería, alternador y computadora ECU.',
          'Cambias el termostato.',
        ],
        correctIndex: 0,
        explanation:
          'Bajo 200 amperios de arranque, una pequeña resistencia por sulfato en la masa roba varios voltios vitales al motor de arranque.',
      },
      {
        id: 'mc8-q3',
        question: 'Una batería nueva se descarga cada vez que el auto pasa 3 días estacionado, pero en marcha carga 14,2 V. ¿Qué debes medir en OFF?',
        options: [
          'El consumo parasitario en miliamperios (mA): normal dormido es <40 mA; si marca 300–400 mA hay un circuito/accesorio vampiro.',
          'La temperatura del escape.',
          'El espesor de las pastillas de freno.',
        ],
        correctIndex: 0,
        explanation:
          'Si el alternador carga bien en marcha, una descarga en reposo se caza midiendo mA en serie y retirando fusibles uno a uno.',
      },
    ],
  },
  {
    id: 'class-09-transmision-embrague',
    number: '09',
    title: 'Embrague, Caja de Cambios y Aceites GL-4/GL-5',
    subtitle: 'Cómo pasa la fuerza a las ruedas y por qué el lubricante equivocado rompe cajas.',
    category: 'Transmisión',
    partPhoto: '/parts/embrague.jpg',
    mentorMood: 'warn',
    kenjiIntro:
      '“Muchos talleres bajan y cobran cajas de cambios enteras por un simple collarín de embrague o por haber puesto el aceite incorrecto. Aquí aprendes a diferenciarlos de oído.”',
    whatItDoes:
      'El embrague (disco, prensa y rodamiento de empuje o collarín) conecta y desconecta suavemente el motor de la caja de cambios. La caja multiplica el par motor en marchas bajas (1ª para salir y subir) y reduce RPM en marchas largas (5ª/6ª en autopista). El diferencial reparte el giro permitiendo que la rueda exterior gire más rápido en curvas.',
    keyParts: [
      'Disco de embrague y prensa: transmiten el giro por fricción; si el disco se gasta, el motor sube de RPM pero el auto no acelera (“patina”).',
      'Rodamiento de empuje (collarín): empuja la prensa SOLO cuando pisas el pedal izquierdo.',
      'Sincronizadores de bronce: igualan velocidades dentro de la caja manual para que los cambios entren suaves sin rascar.',
      'Aceite de transmisión (GL-4 vs GL-5 vs ATF): cada caja exige una química específica.',
    ],
    typicalFailures: [
      'Chirrido agudo que APARECE solo al pisar el embrague y calla al soltarlo en Neutro: rodamiento de empuje (collarín) seco, NO caja rota.',
      'Poner aceite 80W-90 GL-5 en caja manual GL-4 o con overdrive (ATF): los aditivos de azufre EP del GL-5 atacan el bronce y hacen rascar los cambios.',
      'Pedal de embrague al fondo sin presión: fuga en el cilindro maestro o esclavo hidráulico (bombín), mucho más barato que cambiar el embrague.',
    ],
    relatedCases: ['Caso 33 · Collarín Accent', 'Caso 22 · Esclavo Embrague AE86', 'Caso 05 · Caja M46 ATF Volvo'],
    kenjiRule:
      'No descanses el pie sobre el pedal del embrague en semáforos ni manejando: mantienes el collarín bajo carga todo el tiempo y acortas su vida a la mitad.',
    quiz: [
      {
        id: 'mc9-q1',
        question: 'Un auto manual emite un chirrido agudo ÚNICAMENTE cuando pisas el pedal de embrague, y queda en silencio al soltarlo en Neutro. ¿Qué pieza falla?',
        options: [
          'El rodamiento de empuje (collarín) del embrague.',
          'Todos los engranajes internos de la caja están molidos.',
          'El radiador del motor.',
        ],
        correctIndex: 0,
        explanation:
          'Al pisar el embrague desconectas la caja y cargas el collarín contra la prensa: si el ruido aparece justo al pisar, es el collarín.',
      },
      {
        id: 'mc9-q2',
        question: '¿Por qué es un error grave poner aceite 80W-90 GL-5 en una caja manual que especifica GL-4 o ATF?',
        options: [
          'Porque los aditivos de extrema presión (azufre-fósforo) del GL-5 corroen sincronizadores de bronce y su viscosidad altera la fricción.',
          'Porque el GL-5 es inflamable a temperatura ambiente.',
          'Porque el GL-5 solo sirve para frenos.',
        ],
        correctIndex: 0,
        explanation:
          'GL-5 está formulado para diferenciales hipoidales de acero, no para sincronizadores de bronce ni overdrives hidráulicos.',
      },
      {
        id: 'mc9-q3',
        question: 'Al acelerar fuerte en 4ª marcha subiendo una cuesta, las RPM suben bruscamente de 3.000 a 5.000 pero la velocidad del auto casi no aumenta. ¿Qué indica?',
        options: [
          'Que el disco de embrague está gastado y está patinando.',
          'Que el termostato está abierto.',
          'Que los frenos delanteros están nuevos.',
        ],
        correctIndex: 0,
        explanation:
          'Cuando el material de fricción del disco se acaba, no logra sostener el torque del motor en marchas altas y patina.',
      },
    ],
  },
  {
    id: 'class-10-frenos-suspension-rodamientos',
    number: '10',
    title: 'Frenos, Suspensión, Rodamientos y Homocinéticas',
    subtitle: 'Seguridad pura: cómo leer cada ruido y vibración que llega al volante y los pedales.',
    category: 'Chasis y Seguridad',
    partPhoto: '/parts/disco-freno.jpg',
    mentorMood: 'proud',
    kenjiIntro:
      '“Un motor te hace avanzar, pero los frenos y el chasis te mantienen vivo. Aprende a escuchar el auto en curvas y frenadas: cada pieza canta su propio síntoma.”',
    whatItDoes:
      'Los frenos convierten tu energía cinética en calor mediante presión hidráulica (líquido DOT 4) que empuja las pastillas contra los discos. La suspensión (espirales y amortiguadores) mantiene el neumático pegado al asfalto. Los rodamientos de maza permiten girar la rueda sin fricción y las juntas homocinéticas transmiten tracción a las ruedas delanteras mientras giran.',
    keyParts: [
      'Discos, pastillas y líquido DOT 4: el DOT 4 absorbe humedad del aire y debe renovarse cada 2 años para no hervir en bajadas (Vapor Lock).',
      'Rodamiento de maza: soporta el peso lateral en curvas; dañado produce un zumbido grave continuo que cambia al doblar.',
      'Junta homocinética (semieje) y fuelle de goma: transmite fuerza a ruedas delanteras; si se rompe el fuelle entra polvo y empieza a golpear.',
      'Amortiguadores y rótulas: controlan el rebote y mantienen la geometría de dirección firme.',
    ],
    typicalFailures: [
      'Volante tiembla SOLO al frenar: discos delanteros alabeados (>0,05 mm) o pernos guía trabados (NO es la cremallera).',
      'Zumbido grave a 70+ km/h que sube al doblar a la IZQUIERDA: rodamiento de maza DERECHO (el peso se apoya en la rueda exterior).',
      '“Clac-clac-clac” seco al doblar a tope a baja velocidad saliendo de un estacionamiento: junta homocinética exterior gastada.',
    ],
    relatedCases: ['Caso 04 · Rodamiento Mazda', 'Caso 23 · Homocinética Swift', 'Caso 32 · Discos Civic', 'Caso 10 · DOT 4 Touge'],
    kenjiRule:
      'Tres síntomas que nunca debes confundir: tiembla solo al frenar = discos; zumba fuerte en curva rápida = rodamiento; clac-clac al doblar cerrado lento = homocinética.',
    quiz: [
      {
        id: 'mc10-q1',
        question: 'El auto va suave a 110 km/h, pero el volante tiembla fuerte CADA VEZ que pisas el freno. ¿Cuál es la causa más probable?',
        options: [
          'Discos de freno delanteros alabeados (variación de espesor >0,05 mm).',
          'Cremallera de dirección rota.',
          'Filtro de aire sucio.',
        ],
        correctIndex: 0,
        explanation:
          'Si el volante solo vibra cuando las pastillas muerden el disco, el problema es alabeo térmico en los discos delanteros.',
      },
      {
        id: 'mc10-q2',
        question: 'Escuchas un “clac-clac-clac” metálico rítmico al salir doblando a tope a baja velocidad, y ves grasa salpicada en el interior de la llanta. ¿Qué pieza es?',
        options: [
          'Una junta homocinética (semieje) con su fuelle roto.',
          'El alternador.',
          'El empaque de culata.',
        ],
        correctIndex: 0,
        explanation:
          'Al romperse el fuelle de goma, la grasa se escapa y entra tierra que desgasta las bolillas de la homocinética.',
      },
      {
        id: 'mc10-q3',
        question: '¿Por qué debe cambiarse el líquido de frenos DOT 4 cada 2 años aunque el depósito esté lleno?',
        options: [
          'Porque es higroscópico (absorbe humedad ambiental) y con agua su punto de ebullición cae bajo 155 °C, causando pérdida de pedal (Vapor Lock) en bajadas.',
          'Porque cambia de color a azul.',
          'Porque lubrica las bujías.',
        ],
        correctIndex: 0,
        explanation:
          'Cuando el agua absorbida hierve dentro del cáliper, forma burbujas de vapor comprimibles y el pedal se hunde hasta el piso.',
      },
    ],
  },
];
