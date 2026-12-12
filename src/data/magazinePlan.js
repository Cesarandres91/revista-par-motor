export const COVER_PHOTOS = [
  {
    id: 'motor',
    src: '/media/volvo-motor.jpg',
    label: 'Vano motor',
    caption: 'Volvo 245 (serie 240 · 4 cilindros · 5 puertas): bloque Redblock longitudinal y carburador Zenith-Stromberg sin tapas plásticas.',
  },
  {
    id: 'perfil',
    src: '/media/volvo-perfil.jpg',
    label: 'El ladrillo sueco',
    caption: 'Ingeniería directa de los años 70: acero honesto, tracción trasera (RWD) y mecánica diseñada para entenderse y repararse.',
  },
  {
    id: 'tablero',
    src: '/media/volvo-tablero.jpg',
    label: 'Tablero analógico',
    caption: 'Velocímetro mecánico por piola, temperatura, combustible y la perilla manual "CHOKE" para enriquecer la mezcla en frío.',
  },
];

export const GARAGE_COMPARISON = [
  {
    subsystem: 'Alimentación de combustible',
    volvo: 'Carburador Zenith-Stromberg de depresión constante + bomba mecánica (~0,3 bar) + choke manual.',
    mazda: 'Inyección directa Skyactiv-G (~200 bar) dosificada en lazo cerrado por ECU + Sonda Lambda O₂.',
    robot: 'Etapas de potencia PWM regulando corriente eléctrica con realimentación en microsegundos.',
  },
  {
    subsystem: 'Encendido y chispa',
    volvo: '1 bobina (negativo pulsado por platinos/condensador) + distribuidor giratorio + 4 cables.',
    mazda: '4 bobinas individuales sobre bujías de iridio (Coil-on-Plug) con avance digital por ECU.',
    robot: 'Conmutación electrónica trifásica sincronizada por encoders ópticos o sensores Hall.',
  },
  {
    subsystem: 'Tracción y dinámica',
    volvo: 'Motor longitudinal + caja manual + cardán + diferencial trasero (RWD). Escuela pura de equilibrio y sobreviraje.',
    mazda: 'Motor transversal delantero (FWD) + caja Skyactiv-MT 6V + G-Vectoring Control Plus.',
    robot: 'Actuadores independientes por rueda o articulación (torque vectoring digital total).',
  },
  {
    subsystem: 'Frenos y seguridad',
    volvo: 'Discos en las 4 ruedas, servofreno por vacío y doble circuito triangular (2 delanteras + 1 trasera por circuito).',
    mazda: 'Hidráulicos DOT 4 + módulo ABS + control de estabilidad DSC + freno eléctrico Auto-Hold.',
    robot: 'Frenado regenerativo "brake-by-wire" que recupera energía cinética hacia el banco de litio.',
  },
  {
    subsystem: 'Comunicación y diagnóstico',
    volvo: 'Multímetro 12 V, lectura de bujías, oído, tacto y prueba de los 4 pilares (aire/combustible, chispa, compresión, sincronía).',
    mazda: 'Red digital CAN-bus (nacida en automóviles Bosch años 80) + puerto estándar OBD-II con datos en vivo.',
    robot: 'El mismo estándar industrial CAN-bus / EtherCAT + fusión sensorial (IMU, LiDAR, encoders) y control PID.',
  },
];

export const DRIVING_GALLERY_PREVIEWS = [
  {
    id: 'motor-4t',
    title: 'Ciclo Otto de 4 tiempos',
    tag: 'Base universal de combustión',
    gif: '/media/mazda-motor-4t.gif',
    note: 'El mismo latido de 4 fases que une al Volvo 245 de 1978 con el Mazda 3 Skyactiv-G de 2026.',
  },
  {
    id: 'curva',
    title: 'Trazada, freno en recta y ápice',
    tag: 'Física de curvas y Touge',
    gif: '/media/mazda-curva.gif',
    note: 'Frenar en recta para cargar el eje delantero, atacar el vértice y abrir salida progresiva.',
  },
  {
    id: 'suspension',
    title: 'Rigidez de suspensión y balanceo',
    tag: 'Transferencia lateral de pesos',
    gif: '/media/mazda-suspension.gif',
    note: 'Cómo varía la inclinación de carrocería y el apoyo del neumático exterior según la firmeza del conjunto.',
  },
  {
    id: 'paralelo',
    title: 'Geometría de estacionamiento paralelo',
    tag: 'Eje pivote y conducción diaria',
    gif: '/media/mazda-paralelo.gif',
    note: 'Por qué el eje trasero actúa como pivote al entrar de reversa en un espacio ajustado.',
  },
];

export const MAGAZINE_ROADMAP = [
  {
    issue: 'Nº 01',
    status: 'activo',
    era: 'Edición Actual · Desde 0',
    title: 'Anatomía del Auto: Volvo 245 y Mazda 3',
    summary: 'Nivel 0 seguro, capó clásico y moderno, chasis rayos X, Atlas de 36 piezas, 5 simuladores físicos y guía anti-estafas.',
  },
  {
    issue: 'Nº 02',
    status: 'proximo',
    era: 'Chasis y Puesta a Punto',
    title: 'Caja, Diferenciales LSD, Frenos y Geometría Avanzada',
    summary: 'Desarme de sincronizadores, calibración de autoblocantes, purgado de frenos, amortiguación y alineación de pista.',
  },
  {
    issue: 'Nº 03',
    status: 'proximo',
    era: 'Electrónica · Mazda 3',
    title: 'Inyección Directa, Sensores, Red CAN-bus y OBD-II',
    summary: 'Diagnóstico real con escáner, fuel trims (STFT/LTFT), osciloscopio automotriz y arquitectura Skyactiv-G a fondo.',
  },
  {
    issue: 'Nº 04',
    status: 'proximo',
    era: 'Taller Práctico',
    title: 'Manos a la Grasa: Herramientas, Torques y Restauración',
    summary: 'Kit esencial de llaves y torquímetro, mantenimiento paso a paso y restauración integral de un clásico.',
  },
  {
    issue: 'Nº 05',
    status: 'proximo',
    era: 'Conducción',
    title: 'Dominio del Volante: Ciudad, Ruta, Lluvia y Emergencias',
    summary: 'Maniobras de precisión, puntos ciegos, manejo defensivo, frenadas ABS y lectura de tráfico en autopista.',
  },
  {
    issue: 'Nº 06',
    status: 'proximo',
    era: 'Cultura Tuerca · Touge',
    title: 'Curvas, Drifting, Velocidad y Tuning con Física Real',
    summary: 'Punta-taco, transferencia de pesos, puesta a punto RWD/FWD y modificaciones que funcionan de verdad.',
  },
  {
    issue: 'Nº 07',
    status: 'proximo',
    era: 'Futuro Eléctrico',
    title: 'Motores Eléctricos, Baterías, Inversores y ADAS',
    summary: 'Electrónica de potencia, frenado regenerativo, radares, cámaras y arquitectura de vehículos autónomos.',
  },
  {
    issue: 'Nº 08',
    status: 'proximo',
    era: 'Robótica Aplicada',
    title: 'Tu Auto Ya Es un Robot: Del Garaje a la Robótica',
    summary: 'Cinemática, sensores, control PID real, protocolo CAN-bus y proyectos prácticos para construir tus propios robots.',
  },
];
