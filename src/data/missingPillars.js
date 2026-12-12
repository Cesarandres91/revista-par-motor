export const MISSING_PILLARS = [
  {
    id: 'escape-catalizador-o2',
    name: 'Escape, Catalizador y Sonda Lambda (O₂)',
    englishName: 'Exhaust Manifold, Catalytic Converter & Oxygen Sensor',
    svgKind: 'exhaust-o2',
    badge: 'Pilar 01 · Emisiones y Control',
    summary:
      'Los gases quemados no desaparecen mágicamente: salen por el múltiple de escape, pasan por la Sonda Lambda (que mide oxígeno residual para avisarle a la ECU si la mezcla fue rica o pobre), se limpian en el catalizador y pierden ruido en el silenciador.',
    keyFact:
      'Sin la Sonda Lambda calentada (~300 °C), la ECU trabaja en OPEN LOOP (a ciegas usando tablas fijas) y el auto gasta mucha más gasolina.',
  },
  {
    id: 'bomba-filtro-combustible',
    name: 'Bomba y Filtro de Combustible',
    englishName: 'Fuel Pump (Mechanical / In-Tank / GDI) & Filter',
    svgKind: 'fuel-circuit',
    badge: 'Pilar 02 · Alimentación Real',
    summary:
      'La gasolina viaja desde el tanque trasero hasta el motor. En el Volvo 240 carburado una bomba mecánica atornillada al bloque la succiona a ~0,3 bar; en el Mazda 3 2026 una bomba eléctrica sumergida la empuja y una bomba mecánica de alta presión en la culata la eleva hasta ~200 bar.',
    keyFact:
      'Regla de taller: cuando un clásico gira con el arranque pero no enciende, la mitad de las veces es filtro tapado o membrana de bomba rota.',
  },
  {
    id: 'pcv-lubricacion-varilla',
    name: 'Cárter, Varilla de Aceite y Válvula PCV',
    englishName: 'Oil Sump, Dipstick, Oil Pressure & Flame Trap (PCV)',
    svgKind: 'pcv-oil',
    badge: 'Pilar 03 · Salud del Motor',
    summary:
      'El aceite reposa en el cárter abajo. La varilla mide nivel en frío (entre MIN y MAX suele haber ~1 litro), mientras que el testigo rojo del tablero mide PRESIÓN (si enciende andando, apaga el motor de inmediato). La válvula PCV / trampa de llama ventila los gases del cárter.',
    keyFact:
      'Clásico consejo Volvo Redblock: si se tapa la "trampa de llama" (PCV), la sobrepresión interna empuja aceite afuera y revienta retenes del cigüeñal.',
  },
  {
    id: 'fusibles-reles-masa',
    name: 'Electricidad 12 V: Masa, Fusibles y Relés',
    englishName: 'Chassis Ground, Fuses & Automotive Relays',
    svgKind: 'relays-ground',
    badge: 'Pilar 04 · Pierde el Miedo a los Cables',
    summary:
      'Toda la carrocería metálica del auto actúa como el cable negativo de retorno ("masa"), ahorrando kilómetros de cobre. Los fusibles se queman a propósito antes de que un cable se incendie, y los relés permiten que un botón pequeño active cargas pesadas (electroventilador, luces, arranque).',
    keyFact:
      'Antes de cambiar un motor o bomba "muerto", revisa siempre tres cosas con un multímetro de 12 V: fusible, clic del relé y limpieza del cable de masa.',
  },
  {
    id: 'transmision-automatica',
    name: 'Transmisión Manual vs. Automática (AT / DCT / CVT)',
    englishName: 'Clutch vs. Torque Converter vs. Dual-Clutch & CVT',
    svgKind: 'auto-trans',
    badge: 'Pilar 05 · Tipos de Caja',
    summary:
      'Una caja manual acopla motor y ruedas con un disco de fricción (embrague). Una automática tradicional (AT, como la Skyactiv-Drive del Mazda 3) usa un convertidor de par hidráulico con aceite en movimiento y engranajes planetarios; las DCT usan dos embragues alternados y las CVT poleas variables.',
    keyFact:
      'Una automática moderna bloquea el convertidor de par a velocidad crucero para lograr la misma eficiencia mecánica que una caja manual.',
  },
  {
    id: 'geometria-alineacion',
    name: 'Alineación: Convergencia (Toe), Caída (Camber) y Avance (Caster)',
    englishName: 'Wheel Alignment Geometry (Toe / Camber / Caster)',
    svgKind: 'alignment-geo',
    badge: 'Pilar 06 · Por Qué el Volante Vuelve Solo',
    summary:
      'Las ruedas no van perfectamente rectas ni verticales: la Convergencia (Toe) evita que se arrastren de lado; la Caída (Camber) inclina la rueda para maximizar pisada en curva; y el Avance (Caster) inclina el pivote hacia atrás para que el volante vuelva solo al centro al soltarlo.',
    keyFact:
      'La convergencia desajustada es la culpable nº 1 de destruir un par de neumáticos delanteros nuevos en apenas dos meses.',
  },
];

export const TORQUE_POWER_FORMULA = {
  kwFormula: 'kW = (Torque [N·m] × RPM) / 9549',
  hpFormula: 'HP = (Torque [lb·ft] × RPM) / 5252',
  crossoverRpm: 5252,
  explanation:
    'La potencia siempre es el producto del par motor por la velocidad angular (ω = 2π·RPM/60). Por pura matemática de unidades, en sistema imperial las curvas de Torque (lb·ft) y Potencia (HP) se cruzan SIEMPRE exactamente a 5.252 RPM (y en sistema métrico N·m vs kW se cruzan a 9.549 RPM).',
};
