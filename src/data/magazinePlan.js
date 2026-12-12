export const COVER_PHOTOS = [
  {
    id: 'motor',
    src: '/media/volvo-motor.jpg',
    label: 'Vano motor',
    caption: 'Volvo 245 · Bloque Redblock longitudinal con carburador Zenith-Stromberg al descubierto.',
  },
  {
    id: 'perfil',
    src: '/media/volvo-perfil.jpg',
    label: 'Perfil clásico',
    caption: 'Líneas rectas de ingeniería sueca: visibilidad total, acero grueso y accesibilidad mecánica.',
  },
  {
    id: 'tablero',
    src: '/media/volvo-tablero.jpg',
    label: 'Tablero analógico',
    caption: 'Velocímetro mecánico, temperatura, combustible y la perilla "CHOKE" para arranques en frío.',
  },
  {
    id: 'trasera',
    src: '/media/volvo-trasera.jpg',
    label: 'En el garaje',
    caption: 'Un proyecto real de restauración compartiendo techo con el Mazda 3 2026: 50 años de historia frente a frente.',
  },
];

export const GARAGE_COMPARISON = [
  {
    subsystem: 'Alimentación de combustible',
    volvo: 'Carburador mecánico Zenith-Stromberg + choke manual en el tablero.',
    mazda: 'Inyección directa Skyactiv-G a alta presión dosificada por la ECU.',
    robot: 'Driver de potencia PWM regulando corriente eléctrica en microsegundos.',
  },
  {
    subsystem: 'Encendido y chispa',
    volvo: '1 bobina + distribuidor giratorio + 4 cables de alta tensión.',
    mazda: '4 bobinas individuales sobre cada bujía (Coil-on-Plug) sin partes móviles.',
    robot: 'Conmutación electrónica trifásica sincronizada por sensores Hall o encoders.',
  },
  {
    subsystem: 'Tracción y dinámica',
    volvo: 'Motor longitudinal + cardán + diferencial trasero (RWD). Ideal para entender sobreviraje y drift.',
    mazda: 'Motor transversal delantero (FWD) + caja de 6 velocidades + G-Vectoring Control Plus.',
    robot: 'Motores independientes por rueda o articulación (torque vectoring total).',
  },
  {
    subsystem: 'Frenos y control',
    volvo: 'Discos en las 4 ruedas, servofreno por vacío y doble circuito hidráulico triangular.',
    mazda: 'Hidráulicos + ABS + control de estabilidad DSC + freno eléctrico con Auto-Hold.',
    robot: 'Frenado regenerativo "brake-by-wire" que devuelve energía cinética a la batería.',
  },
  {
    subsystem: 'Diagnóstico de fallas',
    volvo: 'Oído, vista, tacto, bujías, lámpara estroboscópica y multímetro básico.',
    mazda: 'Puerto OBD-II, decenas de sensores en bus CAN y telemetría en tiempo real.',
    robot: 'Autodiagnóstico continuo con fusión de sensores (IMU, LiDAR, corriente, temperatura).',
  },
];

export const RECYCLED_ARCHIVE_PREVIEWS = [
  {
    id: 'motor-4t',
    title: 'Ciclo de 4 tiempos',
    origin: 'Reciclado de Mi Mazda 3 · Nº 01',
    gif: '/media/mazda-motor-4t.gif',
    note: 'La base universal que comparten el Volvo 240 y el Mazda 3 Skyactiv-G.',
  },
  {
    id: 'curva',
    title: 'Trazada y vértice en curva',
    origin: 'Reciclado de Mi Mazda 3 · Nº 06',
    gif: '/media/mazda-curva.gif',
    note: 'Frenar en recta, atacar el ápice y abrir trayectoria al acelerar.',
  },
  {
    id: 'suspension',
    title: 'Rigidez de suspensión y balanceo',
    origin: 'Reciclado de Mi Mazda 3 · Nº 07',
    gif: '/media/mazda-suspension.gif',
    note: 'Cómo cambia el apoyo en curva entre suspensión blanda y puesta a punto firme.',
  },
  {
    id: 'paralelo',
    title: 'Geometría al estacionar',
    origin: 'Reciclado de Mi Mazda 3 · Nº 03',
    gif: '/media/mazda-paralelo.gif',
    note: 'Ángulos de giro, eje pivote trasero y dominio espacial del vehículo.',
  },
];

export const MAGAZINE_ROADMAP = [
  {
    issue: 'Nº 01',
    status: 'piloto',
    era: 'Clásico · Desde 0',
    title: 'Anatomía del Vano Motor: Volvo 240',
    summary: 'Los 15 componentes reales bajo el capó, sus conexiones físicas, el ciclo de 4 tiempos y cómo leer un motor sin miedo.',
  },
  {
    issue: 'Nº 02',
    status: 'proximo',
    era: 'Clásico · Chasis',
    title: 'De la Caja al Asfalto: Transmisión, Frenos y Suspensión',
    summary: 'Embrague, engranajes, árbol cardán, diferencial trasero, discos, pastillas, dirección y geometría de ruedas.',
  },
  {
    issue: 'Nº 03',
    status: 'proximo',
    era: 'Moderno · Mazda 3',
    title: 'El Salto Electrónico: Mazda 3 Core 2.0 2026',
    summary: 'Inyección directa Skyactiv-G, sensores, ECU, red CAN-bus, OBD-II y comparación pieza a pieza contra el Volvo.',
  },
  {
    issue: 'Nº 04',
    status: 'proximo',
    era: 'Taller Práctico',
    title: 'Manos a la Grasa: Herramientas, Mantenimiento y Reparación',
    summary: 'Cómo elegir llaves y torquímetro, cambiar fluidos, diagnosticar síntomas por ruido/olor/color y restaurar un clásico.',
  },
  {
    issue: 'Nº 05',
    status: 'proximo',
    era: 'Conducción',
    title: 'Dominio del Volante: Estacionar, Ruta y Física del Agarre',
    summary: 'Puntos ciegos, estacionamiento paralelo y en batería, adelantamientos seguros y círculo de fricción de los neumáticos.',
  },
  {
    issue: 'Nº 06',
    status: 'proximo',
    era: 'Cultura Tuerca',
    title: 'Curvas, Drifting, Velocidad y Tuning con Fundamento',
    summary: 'Transferencia de pesos, subviraje vs. sobreviraje, técnica de drift en tracción trasera, punta-taco y mejoras reales.',
  },
  {
    issue: 'Nº 07',
    status: 'proximo',
    era: 'Futuro Eléctrico',
    title: 'Motores Eléctricos, Baterías y Conducción Autónoma',
    summary: 'Inversores, par instantáneo, frenado regenerativo, radares, cámaras, LiDAR y cómo percibe el mundo un auto moderno.',
  },
  {
    issue: 'Nº 08',
    status: 'proximo',
    era: 'Robótica',
    title: 'Tu Auto Ya Es un Robot: Puente hacia la Robótica',
    summary: 'Sensores → Controlador PID → Actuadores, cinemática, microcontroladores y proyectos para pasar del garaje a construir robots.',
  },
];
