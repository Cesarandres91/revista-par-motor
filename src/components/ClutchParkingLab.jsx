import React, { useState } from 'react';
import { AlertCircle, Car, ParkingCircle } from 'lucide-react';
import DrivingPlatesSVG from './illustrations/DrivingPlatesSVG';

export default function ClutchParkingLab({ onOpenParkingSim }) {
  const [pedal, setPedal] = useState(55); // 100% = pressed to floor (disengaged), 0% = released (engaged)
  const [gas, setGas] = useState(25);
  const [slope, setSlope] = useState('hill'); // 'flat' | 'hill'

  // Determine real clutch bite-point behavior
  // Bite point lies around pedal 35%–60%
  let statusTitle = 'Desembragado (Motor libre)';
  let statusColor = '#4BA3DF';
  let statusText =
    'Pedal a fondo: el disco de embrague está separado del volante de inercia. El motor gira suave en ralentí, pero recuerda no quedarte apretándolo en semáforos largos (gasta el rodamiento de empuje): pasa a Neutro.';

  if (pedal > 65) {
    if (slope === 'hill') {
      statusTitle = 'Pedal a fondo en subida (mantén freno de mano o pie)';
      statusColor = '#E0A33A';
      statusText =
        'Como el motor está desconectado de las ruedas, el auto caería hacia atrás si sueltas el freno. Sube suavemente el pie izquierdo hasta el Punto de Mordida (~45 %) mientras das 1.500 RPM.';
    }
  } else if (pedal >= 35 && pedal <= 65) {
    if (gas >= 15) {
      statusTitle = '★ PUNTO DE MORDIDA PERFECTO (Arranque suave)';
      statusColor = '#1D7A4C';
      statusText =
        'El disco empieza a rozar suavemente con el volante de inercia: sientes una leve vibración y baja un poco la aguja de RPM. En subida, aquí el auto se sostiene solo y avanza limpio al soltar el freno de mano.';
    } else {
      statusTitle = 'Punto de mordida sin gas (tiembla)';
      statusColor = '#E0A33A';
      statusText =
        slope === 'hill'
          ? 'En una subida sin un toque de acelerador (~15–25 %), las RPM caen bajo 600 y el motor tiembla antes de apagarse. Acompaña suavemente con el pie derecho.'
          : 'En terreno plano el auto empieza a moverse despacito solo con el ralentí (útil al estacionar).';
    }
  } else {
    // pedal < 35 (released fast)
    if (gas < 15 && slope === 'hill') {
      statusTitle = '¡MOTOR APAGADO (CALADO) EN SUBIDA!';
      statusColor = '#D9381E';
      statusText =
        'Soltaste el embrague demasiado rápido sin suficiente acelerador para vencer la pendiente. ¡Cero pánico!: pisa freno + embrague a fondo, gira la llave/botón, sube freno de mano y sal tranquilo desde el punto de mordida.';
    } else if (gas > 70) {
      statusTitle = 'Acoplado con exceso de gas (tirón / olor a disco)';
      statusColor = '#E0A33A';
      statusText =
        'Exceso de acelerador al acoplar produce sacudida y desgaste prematuro del forro de fricción.';
    } else {
      statusTitle = 'Embrague 100 % acoplado (En marcha)';
      statusColor = '#1D7A4C';
      statusText =
        'Volante de inercia y disco giran solidarios 1:1 sin patinar ni desgastarse. Saca el pie izquierdo del pedal y apóyalo en el descansapié.';
    }
  }

  return (
    <div id="embrague-estacionar" className="clutch-parking-card">
      <div className="torque-fluids-head">
        <div>
          <span className="dossier-block-label">
            <Car size={13} /> Laboratorio Práctico · Conducción Manual y Maniobras
          </span>
          <h3>Punto de mordida del embrague en subida y estacionamiento paralelo</h3>
        </div>
        <span className="folio-num">ANTI-PÁNICO PARA CONDUCTORES NUEVOS</span>
      </div>

      <div className="clutch-parking-grid">
        {/* LEFT: Interactive Clutch Bite Point Simulator */}
        <div className="clutch-col">
          <div className="segmented-bar" style={{ marginBottom: 12 }}>
            <button type="button" className={`seg-btn ${slope === 'flat' ? 'active' : ''}`} onClick={() => setSlope('flat')}>
              Terreno plano
            </button>
            <button type="button" className={`seg-btn ${slope === 'hill' ? 'active' : ''}`} onClick={() => setSlope('hill')}>
              Subida con tráfico detrás
            </button>
          </div>

          {/* Visual Plate Gap Diagram */}
          <div className="clutch-visual-bar" aria-label="Separación entre volante de inercia y disco de embrague">
            <div className="clutch-flywheel">VOLANTE MOTOR</div>
            <div
              className="clutch-gap"
              style={{ width: `${Math.max(4, Math.round((pedal / 100) * 68))}px` }}
            >
              {pedal <= 65 && pedal >= 35 ? 'ROCE' : pedal < 35 ? '1:1' : 'LIBRE'}
            </div>
            <div className="clutch-disc">DISCO → CAJA</div>
          </div>

          <div className="control-group" style={{ marginTop: 12 }}>
            <div className="control-label-row">
              <span>Pedal de embrague (100 % = a fondo · 0 % = suelto)</span>
              <span>{pedal} %</span>
            </div>
            <input type="range" min={0} max={100} step={5} value={pedal} onChange={(e) => setPedal(Number(e.target.value))} />
          </div>

          <div className="control-group" style={{ marginTop: 8 }}>
            <div className="control-label-row">
              <span>Pedal del acelerador</span>
              <span>{gas} %</span>
            </div>
            <input type="range" min={0} max={100} step={5} value={gas} onChange={(e) => setGas(Number(e.target.value))} />
          </div>

          <div className="phase-explain-box" style={{ borderLeftColor: statusColor, marginTop: 12 }}>
            <strong style={{ color: statusColor }}>{statusTitle}</strong>
            <p>{statusText}</p>
          </div>

          <div className="panic-protocol">
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <AlertCircle size={14} /> Protocolo anti-pánico si se apaga el motor en subida
            </strong>
            <ol>
              <li>Pisa <strong>freno y embrague a fondo</strong> (ignora bocinazos: primero seguridad).</li>
              <li>Sube el <strong>freno de mano</strong> (o activa Auto-Hold en el Mazda 3) y vuelve a dar arranque.</li>
              <li>Engrana 1ª, sube el pie izquierdo lento al <strong>punto de mordida (~45 %)</strong> con un toque de gas (~1.500 RPM).</li>
              <li>Cuando sientas la nariz levantarse levemente, baja el freno de mano y sales sin retroceder un centímetro.</li>
            </ol>
          </div>
        </div>

        {/* RIGHT: Interactive Parallel Parking Geometry */}
        <div className="parking-col">
          <div className="control-label-row" style={{ marginBottom: 8 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ParkingCircle size={14} style={{ color: 'var(--blueprint)' }} /> Geometría del Estacionamiento en Paralelo
            </span>
          </div>
          <div className="parking-gif-box">
            <DrivingPlatesSVG kind="paralelo" />
          </div>
          <ol className="parking-steps">
            <li><strong>Alineación inicial:</strong> ponte paralelo al auto de adelante a unos 50 cm, con ambos espejos o ejes traseros parejos.</li>
            <li><strong>Giro total hacia la vereda:</strong> retrocede suave hasta ver en tu espejo exterior el auto de atrás completo (~45°).</li>
            <li><strong>Endereza y entra:</strong> pon el volante recto y baja hasta que tu espejo pase el parachoques trasero del auto de adelante.</li>
            <li><strong>Contragiro total:</strong> gira todo hacia la calle para meter la trompa (recuerda que el eje trasero es el pivote, por eso de reversa entras con un solo movimiento).</li>
          </ol>
          {onOpenParkingSim && (
            <button type="button" className="parking-launch-cta" onClick={onOpenParkingSim}>
              <ParkingCircle size={15} /> Abrir Juego de Estacionamiento y Curvas (Mazda 3 · Móvil y PC) →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
