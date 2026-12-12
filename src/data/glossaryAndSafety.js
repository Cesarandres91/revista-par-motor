export const GLOSSARY_TERMS = {
  culata: {
    term: 'Culata (tapa de cilindros)',
    short: 'La pieza de aluminio atornillada arriba del bloque motor. Aloja las válvulas, las bujías y el árbol de levas; con un recalentón fuerte puede torcerse.',
  },
  ralenti: {
    term: 'Ralentí',
    short: 'Las revoluciones mínimas (~750–900 RPM) a las que el motor gira solo sin pisar el acelerador, por ejemplo detenido en un semáforo.',
  },
  carter: {
    term: 'Cárter',
    short: 'La bandeja inferior sellada bajo el bloque motor donde reposa el aceite lubricante cuando el motor está apagado y desde donde la bomba lo succiona.',
  },
  'par-motor': {
    term: 'Par motor (Torque)',
    short: 'La fuerza de giro que empuja las ruedas (se mide en N·m o lb·ft). Define cuánto empuje sientes al arrancar o subir una cuesta.',
  },
  potencia: {
    term: 'Potencia (HP / kW)',
    short: 'Qué tan rápido el motor entrega su par motor: kW = (N·m × RPM) / 9549 y HP = (lb·ft × RPM) / 5252. Define la velocidad máxima.',
  },
  estequiometrica: {
    term: 'Mezcla estequiométrica (14,7 : 1)',
    short: 'Proporción exacta EN MASA (14,7 g de aire por 1 g de gasolina) para quemar todo sin sobrantes. En volumen equivale a ~10.000 litros de aire por 1 litro de gasolina.',
  },
  ackermann: {
    term: 'Geometría Ackermann',
    short: 'Diseño de la dirección que hace girar más grados a la rueda interior de una curva que a la exterior, porque describe un círculo más cerrado.',
  },
  miller: {
    term: 'Ciclo Miller (cierre tardío)',
    short: 'Estrategia usada en el Mazda 3 Skyactiv-G a baja carga: deja abierta un instante más la válvula de admisión al subir el pistón para comprimir menos mezcla sin detonar y expandir más.',
  },
  jerk: {
    term: 'Jerk (da/dt · Tirón)',
    short: 'Qué tan bruscamente cambias la aceleración o la frenada. Un pedal brusco dispara el jerk y hace que el auto cabecee y pierda agarre de golpe.',
  },
  sobreviraje: {
    term: 'Sobreviraje (Oversteer)',
    short: 'Cuando la cola del auto desliza hacia afuera en una curva y el frente apunta más adentro de lo que marcaste con el volante (base del drifting controlado).',
  },
  subviraje: {
    term: 'Subviraje (Understeer)',
    short: 'Cuando las ruedas delanteras pierden agarre y el auto tiende a seguir de frente aunque gires más el volante (típico si entras muy pasado o frenas mal).',
  },
  touge: {
    term: 'Touge',
    short: 'Término japonés para los caminos sinuosos de montaña con curvas cerradas y cambios de pendiente, escenario clásico de cultura automotriz e Initial D.',
  },
  drift: {
    term: 'Drifting',
    short: 'Técnica de conducción en circuito cerrado donde se induce y sostiene un sobreviraje controlado dosificando acelerador, transferencia de pesos y contravolante.',
  },
  servofreno: {
    term: 'Servofreno (Booster)',
    short: 'Tambor que aprovecha el vacío del motor (o bomba eléctrica) para multiplicar 4× a 5× la fuerza de tu pie sobre el pedal de freno.',
  },
  'can-bus': {
    term: 'Red CAN-bus',
    short: 'Bus de comunicación digital inventado por Bosch para autos en los años 80 (hoy estándar en robótica) que permite a ECU, ABS y sensores hablar por un par de cables.',
  },
};

export const SAFETY_RULES = [
  {
    id: 'caballetes',
    severity: 'critico',
    title: 'Jamás te metas bajo un auto sostenido solo por el gato',
    detail:
      'El gato solo sirve para levantar el vehículo. Apoya siempre caballetes (borriquetas) únicamente en la pestaña reforzada del zócalo o en los largueros estructurales del chasis —NUNCA en el cárter de aceite ni en la chapa del piso—, coloca cuñas en las ruedas opuestas y deja freno de mano + 1ª (o P).',
  },
  {
    id: 'bateria-hidrogeno',
    severity: 'critico',
    title: 'Baterías 12 V: orden de bornes y gas hidrógeno',
    detail:
      'Al desconectar, saca siempre primero el negativo (–) para que si la llave metálica toca el chasis no produzca un cortocircuito explosivo; al reconectar, pon primero el positivo (+) y al final el negativo (–). Evita chispas cerca de la batería: durante la carga libera gas hidrógeno inflamable.',
  },
  {
    id: 'gdi-presion',
    severity: 'critico',
    title: 'Riel de inyección directa GDI (~200 bar en autos modernos)',
    detail:
      'A diferencia de un carburador clásico (~0,3 bar), el riel de combustible de un Mazda 3 Skyactiv-G opera cerca de 200 bar incluso recién apagado. Nunca aflojes cañerías de alta presión: un chorro fino puede causar lesión grave por inyección cutánea.',
  },
  {
    id: 'calor-correas',
    severity: 'alto',
    title: 'Tapa de refrigerante en caliente y partes giratorias',
    detail:
      'Nunca abras el depósito de expansión ni el radiador con el motor caliente (el líquido a >120 °C hierve explosivamente al perder presión). Con el motor encendido, mantén manos, pelo, mangas y ropa lejos de correas y del ventilador mecánico.',
  },
];

export const INCOMPATIBLE_FLUIDS = [
  {
    fluid: 'Aceite de motor',
    classic: 'Volvo 240: 10W-40 o 15W-40 (mineral/semisintético según desgaste)',
    modern: 'Mazda 3 Skyactiv-G: 0W-20 100 % sintético de baja fricción',
    warning: 'Revisar con varilla en terreno plano y frío (entre MIN y MAX ≈ 1 litro).',
    level: 'ok',
  },
  {
    fluid: 'Caja manual (GL-4 vs. GL-5 y Volvo M46)',
    classic: 'Volvo M46 con overdrive: exige ATF Tipo F/G (¡NO 80W-90!). Cajas con bronce: GL-4.',
    modern: 'Mazda 3 Skyactiv-MT: fluido específico 75W-80 GL-4 de baja viscosidad',
    warning: 'Nunca echar valvulina GL-5 donde pide GL-4: sus aditivos EP corroen sincronizadores de bronce.',
    level: 'bad',
  },
  {
    fluid: 'Diferencial trasero (hipoidal)',
    classic: 'Volvo 240 eje trasero: SAE 80W-90 API GL-5 (o aditivo LSD si es autoblocante)',
    modern: 'En FWD (Mazda 3) el diferencial comparte aceite dentro de la caja delantera.',
    warning: 'Sin GL-5 de extrema presión los dientes hipoidales del diferencial trasero se destruyen.',
    level: 'warn',
  },
  {
    fluid: 'Refrigerante (50/50)',
    classic: '50 % concentrado + 50 % agua destilada (ebullición ~126–129 °C a ~1 bar, congela a -37 °C)',
    modern: 'Mazda FL22 pre-diluido listo para usar (no diluir nuevamente)',
    warning: 'Jamás usar agua de la llave: el sarro obstruye el radiador y corroe la culata de aluminio.',
    level: 'warn',
  },
  {
    fluid: 'Líquido de frenos (DOT 4)',
    classic: 'DOT 4 en doble circuito triangular (cambio cada 2 años)',
    modern: 'DOT 4 de baja viscosidad para válvulas rápidas de ABS/DSC (cambio cada 2 años)',
    warning: 'Es higroscópico (absorbe humedad y pierde punto de ebullición) y COME la pintura del auto si gotea.',
    level: 'bad',
  },
];
