/**
 * MVP — TURNO DE TALLER: Protocolo Anti-Estafas (PAR MOTOR)
 * 5 casos de diagnóstico mecánico real construidos sobre las fotos,
 * físicas, telemetría OBD-II y reglas de seguridad ya presentes en PAR MOTOR.
 */

export const WORKSHOP_CASES = [
  {
    id: 'caso-01-pasta-cafe',
    number: '01',
    dayLabel: 'Turno 01 · 08:30',
    vehicle: 'Volvo 245 Clásico (B21A Carburador)',
    era: 'clasico',
    tag: 'Posible Estafa · Motor',
    timeBudget: 50,
    clientName: 'Martín R.',
    clientQuote:
      '“Vi pasta color café con leche debajo del tapón de aceite. En otro taller me dijeron que la culata está quemada y me cotizaron $1.450 para abrir el motor hoy mismo. ¿Es verdad?”',
    otherShopQuote: 1450,
    bayImage: '/media/volvo-motor.jpg',
    bayCaption: 'Vano motor real Volvo 245 · Haz clic en los pines o usa tus herramientas',
    hotspots: [
      {
        id: 'hs-tapon',
        x: 44.3,
        y: 35.8,
        label: 'Tapón de aceite',
        timeCost: 5,
        partPhoto: '/parts/filtro-aceite.jpg',
        findingTitle: 'Emulsión leve bajo el tapón',
        findingText:
          'Hay una capa delgada color café con leche pegada solo en la cara interna del tapón de llenado. Sospechoso, pero por sí solo NO confirma empaque de culata.',
        severity: 'warn',
      },
      {
        id: 'hs-varilla',
        x: 49.0,
        y: 48.0,
        label: 'Varilla de aceite (en frío)',
        timeCost: 5,
        partPhoto: '/parts/varilla-aceite.jpg',
        findingTitle: 'Aceite limpio en el cárter',
        findingText:
          'Sacas la varilla en frío: el aceite está translúcido ámbar oscuro, sin espuma ni rastro lechoso, y el nivel está clavado entre MIN y MAX.',
        severity: 'ok',
      },
      {
        id: 'hs-refrig',
        x: 78.2,
        y: 44.0,
        label: 'Depósito refrigerante (mirilla fría)',
        timeCost: 5,
        partPhoto: '/parts/radiador.jpg',
        findingTitle: 'Refrigerante sano y sin aceite',
        findingText:
          'Mirilla externa en frío: nivel estable en MAX, líquido verde limpio sin nata aceitosa ni olor a gases de escape.',
        severity: 'ok',
      },
      {
        id: 'hs-culata-test',
        x: 43.8,
        y: 29.5,
        label: 'Test químico de gases (CO₂)',
        timeCost: 15,
        partPhoto: '/parts/junta-culata.jpg',
        findingTitle: 'Prueba química NEGATIVA',
        findingText:
          'El reactivo azul NO cambia a amarillo con el motor tibio: no hay gases de combustión filtrándose hacia el circuito de refrigeración.',
        severity: 'ok',
      },
    ],
    extraActions: [
      {
        id: 'act-preguntar-uso',
        label: 'Preguntar rutina de uso al cliente',
        timeCost: 5,
        findingTitle: 'Trayectos ultracortos en invierno',
        findingText:
          'Martín cuenta: “Solo lo manejo 6 minutos en la mañana para ir al metro y 6 minutos de vuelta con 5 °C. Nunca sale a carretera.” El aceite jamás llega a >90 °C para evaporar la humedad natural.',
        severity: 'ok',
      },
      {
        id: 'act-abrir-caliente',
        label: 'Abrir tapa de refrigerante en caliente',
        timeCost: 10,
        danger: true,
        safetyPenaltyRep: 20,
        safetyPenaltyCash: 80,
        findingTitle: '¡ACCIDENTE DE SEGURIDAD EN TALLER!',
        findingText:
          'Regla vital rota: jamás se abre un depósito presurizado en caliente (>120 °C). El líquido hirvió al perder presión. Pierdes reputación y tiempo limpiando.',
        severity: 'danger',
      },
    ],
    verdicts: [
      {
        id: 'v-condensacion',
        title: 'Solo condensación invernal · No abrir motor',
        price: 45,
        outcome: 'correct',
        cashDelta: 120,
        repDelta: 12,
        scamSaved: 1405,
        summary:
          '¡Clavado! Varilla limpia + refrigerante intacto + test químico negativo + trayectos de 6 min confirman condensación normal. Le ahorraste $1.405 a Martín con un chequeo honesto y consejo de rodar 25 min en ruta.',
      },
      {
        id: 'v-junta-culata',
        title: 'Aprobar cambio de empaque y rectificado de culata',
        price: 1450,
        outcome: 'scam',
        cashDelta: -180,
        repDelta: -28,
        scamSaved: 0,
        summary:
          '¡Sobre-reparación grave! Abriste una culata de aluminio sana sin confirmar con varilla ni test químico. Cuando el cliente se entera, tu reputación Anti-Estafas se desploma.',
      },
      {
        id: 'v-ignorar',
        title: 'Mandarlo a casa sin revisar nada',
        price: 0,
        outcome: 'wrong',
        cashDelta: -40,
        repDelta: -12,
        scamSaved: 0,
        summary:
          'Sin revisar varilla ni refrigerante no podías descartar una falla real de culata. En taller se diagnostica con pruebas, no adivinando.',
      },
    ],
  },

  {
    id: 'caso-02-obd-p0171',
    number: '02',
    dayLabel: 'Turno 02 · 10:15',
    vehicle: 'Mazda 3 Core 2.0 (2026 · Skyactiv-G)',
    era: 'moderno',
    tag: 'OBD-II en Vivo · Mezcla',
    timeBudget: 55,
    clientName: 'Camila V.',
    clientQuote:
      '“Se prendió Check Engine fija y en los semáforos el motor tiembla suave. Otro taller escaneó rápido y me quiere cobrar $920 por cambiar sensor MAF y los 4 inyectores GDI.”',
    otherShopQuote: 920,
    bayImage: '/media/mazda-motor.jpg',
    bayCaption: 'Vano motor real Mazda Skyactiv-G 2.0 · Inspecciona y usa el Escáner OBD-II',
    obdConfig: {
      dtc: 'P0171 — Sistema demasiado pobre (Banco 1)',
      monitorsReady: true,
      faultType: 'vacuum', // STFT high at idle (+18.4%), drops near normal at cruise (+3.1%)!
      hint: 'Mueve el acelerador entre Ralentí (15 %) y Crucero (60 %) y observa si el STFT mejora o empeora.',
    },
    hotspots: [
      {
        id: 'hs-mz-admision',
        x: 68.0,
        y: 62.0,
        label: 'Manguera de vacío / admisión',
        timeCost: 10,
        partPhoto: '/parts/filtro-aire.jpg',
        findingTitle: '¡Fuga de vacío encontrada!',
        findingText:
          'Detrás de la caja del filtro y el MAF escuchas un silbido fino: una manguera de vacío de goma está rajada, dejando entrar aire NO medido después del sensor MAF.',
        severity: 'bad',
      },
      {
        id: 'hs-mz-maf',
        x: 85.0,
        y: 67.5,
        label: 'Inspeccionar sensor MAF',
        timeCost: 10,
        partPhoto: '/parts/filtro-aire.jpg',
        findingTitle: 'Filamento MAF limpio',
        findingText:
          'El filamento del MAF está impecable y lee 3,2 g/s estables en ralentí. Si estuviera sucio, el error de mezcla empeoraría al acelerar fuerte, no solo en ralentí.',
        severity: 'ok',
      },
      {
        id: 'hs-mz-gdi',
        x: 46.5,
        y: 71.5,
        label: 'Aflojar cañería riel GDI (~200 bar)',
        timeCost: 10,
        danger: true,
        safetyPenaltyRep: 22,
        safetyPenaltyCash: 100,
        partPhoto: '/parts/inyector.jpg',
        findingTitle: '¡PELIGRO ALTA PRESIÓN GDI (~200 BAR)!',
        findingText:
          'Nunca aflojes una línea de inyección directa presurizada: opera a ~200 bar incluso recién apagada (riesgo de inyección cutánea). Además, el sonido “tic-tic” en ralentí es normal en GDI.',
        severity: 'danger',
      },
      {
        id: 'hs-mz-ecu',
        x: 85.0,
        y: 54.0,
        label: 'Revisar arnés ECU / CAN-bus',
        timeCost: 5,
        partPhoto: '/parts/caja-fusibles.jpg',
        findingTitle: 'Comunicación CAN-bus estable',
        findingText:
          'Sin corrosión ni pines sueltos. La ECU está corrigiendo combustible (+18,4 % STFT en ralentí) exactamente como debe al detectar oxígeno extra en la Sonda Lambda.',
        severity: 'ok',
      },
    ],
    extraActions: [],
    verdicts: [
      {
        id: 'v-manguera-vacio',
        title: 'Reemplazar manguera de vacío rajada y verificar STFT ≈ 0 %',
        price: 55,
        outcome: 'correct',
        cashDelta: 140,
        repDelta: 15,
        scamSaved: 865,
        summary:
          '¡Diagnóstico de libro! Cuando el STFT está en +18 % en ralentí y baja hacia +3 % al acelerar a 60 %, casi siempre es fuga de vacío post-MAF, no inyectores ni MAF. Le ahorraste $865 a Camila.',
      },
      {
        id: 'v-cambiar-maf-gdi',
        title: 'Cambiar MAF y los 4 inyectores GDI',
        price: 920,
        outcome: 'scam',
        cashDelta: -200,
        repDelta: -25,
        scamSaved: 0,
        summary:
          'Cambiaste piezas carísimas sin resolver la manguera rota: la luz P0171 volvió a los 10 km y el cliente pidió reembolso completo.',
      },
      {
        id: 'v-borrar-codigo',
        title: 'Solo borrar el código P0171 con el escáner',
        price: 25,
        outcome: 'wrong',
        cashDelta: -70,
        repDelta: -18,
        scamSaved: 0,
        summary:
          'Borrar códigos no repara fugas físicas. La ECU volvió a encender Check Engine esa misma tarde.',
      },
    ],
  },

  {
    id: 'caso-03-zumbido-curva',
    number: '03',
    dayLabel: 'Turno 03 · 12:00',
    vehicle: 'Mazda 3 Sedán (Chasis y Ruedas)',
    era: 'moderno',
    tag: 'Prueba de Ruta · Pesos',
    timeBudget: 50,
    clientName: 'Diego S.',
    clientQuote:
      '“Desde 60 km/h suena un zumbido grave ‘uuuuuh’. Un taller me presupuestó $240 por el rodamiento delantero IZQUIERDO y otro me dijo que es la caja manual ($1.100).”',
    otherShopQuote: 1100,
    bayImage: '/parts/rodamiento-maza.jpg',
    bayCaption: 'Tren delantero y mazas · Usa la Prueba de Ruta para cargar peso lateral',
    roadTestConfig: {
      speedKmh: 75,
      fault: 'right-bearing', // Loading right side (turning LEFT) makes hum loud!
      desc: 'Gira suave a Izquierda o Derecha a 75 km/h y escucha cómo cambia el zumbido con la transferencia lateral de peso.',
    },
    hotspots: [
      {
        id: 'hs-elevador-seguro',
        x: 34.0,
        y: 52.0,
        label: 'Subir y girar ruedas (con caballetes)',
        timeCost: 10,
        partPhoto: '/parts/rodamiento-maza.jpg',
        findingTitle: 'Juego axial en maza DELANTERA DERECHA',
        findingText:
          'Con el auto asegurado en caballetes, giras ambas ruedas a mano: la izquierda rueda silenciosa y firme; la DELANTERA DERECHA vibra en el resorte y presenta holgura clara.',
        severity: 'bad',
      },
      {
        id: 'hs-neumaticos',
        x: 68.0,
        y: 58.0,
        label: 'Revisar neumáticos (DOT / desgaste)',
        timeCost: 5,
        partPhoto: '/parts/neumatico.jpg',
        findingTitle: 'Neumáticos parejos y vigentes',
        findingText:
          'Código DOT 1824, dibujo parejo de 5,5 mm sin escalonamiento (“diente de sierra”). Descartado ruido por goma deformada.',
        severity: 'ok',
      },
    ],
    extraActions: [
      {
        id: 'act-solo-gato',
        label: 'Meterse abajo sostenido solo con el gato',
        timeCost: 5,
        danger: true,
        safetyPenaltyRep: 25,
        safetyPenaltyCash: 100,
        findingTitle: '¡VIOLACIÓN CRÍTICA DE SEGURIDAD!',
        findingText:
          'El gato solo sirve para levantar: JAMÁS te metas bajo un auto sin caballetes apoyados en los puntos estructurales y cuñas en las ruedas.',
        severity: 'danger',
      },
    ],
    verdicts: [
      {
        id: 'v-rodamiento-der',
        title: 'Cambiar rodamiento de maza DELANTERO DERECHO (c/ anillo ABS)',
        price: 185,
        outcome: 'correct',
        cashDelta: 150,
        repDelta: 14,
        scamSaved: 915,
        summary:
          '¡Física pura aplicada! Al doblar a la izquierda, la transferencia lateral carga peso sobre la rueda DERECHA, disparando el zumbido. Además exigiste repuesto con anillo magnético para el sensor ABS.',
      },
      {
        id: 'v-rodamiento-izq',
        title: 'Cambiar rodamiento delantero IZQUIERDO',
        price: 240,
        outcome: 'wrong',
        cashDelta: -160,
        repDelta: -20,
        scamSaved: 0,
        summary:
          'Confundiste el lado cargado en curva: al girar a la izquierda se carga la rueda derecha, no la izquierda. El zumbido siguió intacto al salir del taller.',
      },
      {
        id: 'v-caja-cambios',
        title: 'Desarmar caja de cambios manual ($1.100)',
        price: 1100,
        outcome: 'scam',
        cashDelta: -240,
        repDelta: -30,
        scamSaved: 0,
        summary:
          'Un ruido de caja no desaparece al descargar una rueda en curva. Cobrar $1.100 por una caja sana es una estafa clásica.',
      },
    ],
  },

  {
    id: 'caso-04-volvo-carbu-m46',
    number: '04',
    dayLabel: 'Turno 04 · 14:40',
    vehicle: 'Volvo 245 Clásico (Carburador + Caja M46)',
    era: 'clasico',
    tag: 'Clásico + Fluidos Críticos',
    timeBudget: 55,
    clientName: 'Héctor M.',
    clientQuote:
      '“El Volvo se ahoga pasado 3.500 RPM, transpira aceite por los retenes y quiero cambiar aceite de la caja M46 con overdrive. En un lubricentro me ofrecieron valvulina 80W-90 GL-5 en oferta.”',
    otherShopQuote: 680,
    bayImage: '/media/volvo-motor.jpg',
    bayCaption: 'Volvo 245 Redblock · Revisa carburador, trampa PCV y especificación M46',
    hotspots: [
      {
        id: 'hs-carburador',
        x: 56.4,
        y: 29.8,
        label: 'Cúpula Carburador Zenith-Stromberg',
        timeCost: 10,
        partPhoto: '/parts/carburador.jpg',
        findingTitle: '¡Diafragma de goma rasgado!',
        findingText:
          'Falla Nº 1 del Zenith-Stromberg 175 CD-2: el diafragma de depresión tiene una grieta. Al acelerar fuerte, el pistón interno no sube y el motor se ahoga por falta de mezcla.',
        severity: 'bad',
      },
      {
        id: 'hs-pcv',
        x: 44.3,
        y: 35.8,
        label: 'Trampa de llama (PCV) y respiradero',
        timeCost: 10,
        partPhoto: '/parts/varilla-aceite.jpg',
        findingTitle: 'Trampa PCV tapada con carbonilla',
        findingText:
          'La ventilación del cárter está 100 % bloqueada: la sobrepresión interna empuja aceite hacia afuera por los retenes del cigüeñal. ¡Cambiar retenes sin destaparla no sirve de nada!',
        severity: 'bad',
      },
      {
        id: 'hs-bujias',
        x: 42.0,
        y: 44.0,
        label: 'Leer punta de bujías',
        timeCost: 5,
        partPhoto: '/parts/bujia.jpg',
        findingTitle: 'Bujías sanas (café claro)',
        findingText:
          'Electrodos limpios y secos; el encendido por platinos/bobina trabaja bien. El ahogo viene de alimentación de combustible, no de chispa.',
        severity: 'ok',
      },
    ],
    extraActions: [
      {
        id: 'act-manual-m46',
        label: 'Consultar tabla de fluidos caja Volvo M46',
        timeCost: 5,
        findingTitle: '¡ALERTA FLUIDO INCOMPATIBLE!',
        findingText:
          'La caja Volvo M46 con overdrive hidráulico exige ATF Tipo F/G (¡NUNCA 80W-90 GL-5!). Además, los aditivos EP del GL-5 corroen sincronizadores de bronce en cajas que piden GL-4.',
        severity: 'bad',
      },
    ],
    verdicts: [
      {
        id: 'v-volvo-exacto',
        title: 'Diafragma Stromberg + limpiar PCV + fluido ATF Tipo F/G en M46',
        price: 155,
        outcome: 'correct',
        cashDelta: 170,
        repDelta: 16,
        scamSaved: 525,
        summary:
          '¡Maestro mecánico! Reparaste el ahogo con un diafragma económico, frenaste la fuga destapando la PCV y salvaste la caja M46 del veneno del 80W-90 GL-5.',
      },
      {
        id: 'v-volvo-gl5',
        title: 'Cambiar diafragma y llenar caja M46 con 80W-90 GL-5',
        price: 190,
        outcome: 'wrong',
        cashDelta: -260,
        repDelta: -24,
        scamSaved: 0,
        summary:
          '¡Desastre de fluidos! El 80W-90 GL-5 es demasiado viscoso para el overdrive de la M46 y ataca el bronce. La caja volvió trabada y pagaste garantía.',
      },
      {
        id: 'v-volvo-retenes',
        title: 'Bajar motor para cambiar retenes sin revisar PCV ni carburador',
        price: 680,
        outcome: 'scam',
        cashDelta: -180,
        repDelta: -22,
        scamSaved: 0,
        summary:
          'Cobraste $680 por bajar el motor y a los 15 días volvió a sudar aceite porque la trampa PCV seguía tapada.',
      },
    ],
  },

  {
    id: 'caso-05-compra-usado',
    number: '05',
    dayLabel: 'Turno 05 · 17:10 · BONUS',
    vehicle: 'Inspección Pre-Compra · Mazda 3 Usado',
    era: 'moderno',
    tag: 'Checklist Anti-Clavo',
    timeBudget: 50,
    clientName: 'Sofía L.',
    clientQuote:
      '“Me ofrecen este Mazda 3 usado a $12.500 ($3.000 bajo mercado). El vendedor dice que ‘no tiene ni una luz prendida’ y que necesita respuesta hoy. ¿Lo compro?”',
    otherShopQuote: 3000,
    bayImage: '/media/mazda-motor.jpg',
    bayCaption: 'Inspección Pre-Compra · Verifica capó, OBD-II, neumáticos DOT y prueba de frenada',
    obdConfig: {
      dtc: '0 CÓDIGOS DTC — ¡PERO MONITORES: NOT READY!',
      monitorsReady: false,
      faultType: 'cleared',
      hint: 'Fíjate en el estado de los monitores de emisiones: si dicen NOT READY, alguien borró códigos hace pocos kilómetros.',
    },
    roadTestConfig: {
      speedKmh: 80,
      fault: 'warped-rotors',
      desc: 'Acelera a 80 km/h y presiona FRENAR FIRME para sentir el volante y revisar si tira o vibra.',
    },
    hotspots: [
      {
        id: 'hs-usado-capo',
        x: 55.5,
        y: 47.0,
        label: 'Tocar tapa motor (¿arranque en frío?)',
        timeCost: 5,
        partPhoto: '/parts/motor-arranque.jpg',
        findingTitle: '¡Bandera roja: motor ya precalentado!',
        findingText:
          'El motor ya estaba a 85 °C cuando llegó el vendedor. Truco clásico para ocultar fallas de arranque en frío, humo azul o ruidos de cadena.',
        severity: 'bad',
      },
      {
        id: 'hs-usado-dot',
        x: 16.0,
        y: 78.0,
        label: 'Leer óvalo DOT en los 4 neumáticos',
        timeCost: 5,
        partPhoto: '/parts/neumatico.jpg',
        findingTitle: 'DOT 1417 · ¡Caucho cristalizado (>9 años)!',
        findingText:
          'Tienen buen dibujo (6 mm), pero fueron fabricados la semana 14 de 2017. Pasados 6 años el caucho se cristaliza y pierde agarre en lluvia: exige 4 neumáticos nuevos (~$520).',
        severity: 'bad',
      },
      {
        id: 'hs-usado-fuelle',
        x: 74.5,
        y: 28.5,
        label: 'Asomarse tras rueda (fuelle + frenos)',
        timeCost: 10,
        partPhoto: '/parts/semieje-homocinetica.jpg',
        findingTitle: 'Fuelle homocinético roto + grasa salpicada',
        findingText:
          'Grasa negra fresca salpicada dentro de la llanta delantera derecha y discos delanteros con marcas azules de recalentamiento.',
        severity: 'bad',
      },
    ],
    extraActions: [],
    verdicts: [
      {
        id: 'v-usado-rechazar',
        title: '¡ALERTA CLAVO! Rechazar o exigir rebaja >$2.200 y revisión en frío',
        price: 60,
        outcome: 'correct',
        cashDelta: 180,
        repDelta: 18,
        scamSaved: 2600,
        summary:
          '¡Salvaste a Sofía de una trampa de libro! OBD recién borrado (monitores NOT READY), motor precalentado, neumáticos DOT 1417 vencidos, discos alabeados y fuelle roto.',
      },
      {
        id: 'v-usado-comprar',
        title: 'Dar visto bueno (“Cómpralo ya, no tiene Check Engine”)',
        price: 60,
        outcome: 'scam',
        cashDelta: -220,
        repDelta: -32,
        scamSaved: 0,
        summary:
          'A los 40 km se encendió Check Engine (los monitores estaban borrados) y Sofía tuvo que gastar más de $2.500 en gomas, discos, homocinética y sensor O₂.',
      },
      {
        id: 'v-usado-solo-gomas',
        title: 'Decir que solo necesita cambiar pastillas de freno',
        price: 60,
        outcome: 'wrong',
        cashDelta: -100,
        repDelta: -16,
        scamSaved: 0,
        summary:
          'Pasaste por alto las dos señales más graves de una estafa de usado: los monitores OBD-II en NOT READY y los neumáticos con DOT 1417.',
      },
    ],
  },
];
