import React, { useState } from 'react';
import { ArrowDownRight, Compass, Cpu, Wrench } from 'lucide-react';
import { COVER_PHOTOS } from '../data/magazinePlan';

export default function CoverSpread() {
  const [activePhoto, setActivePhoto] = useState(COVER_PHOTOS[0]);

  return (
    <section id="portada" className="cover-section">
      <div className="cover-masthead">
        <div className="cover-meta-row">
          <span className="cover-meta-badge">Edición Piloto · Nº 01</span>
          <span>Mecánica Clásica · Automotriz Actual · Conducción · Robótica</span>
          <span>Vol. I · Archivo Interactivo</span>
        </div>

        <div className="cover-title-row">
          <h1 className="cover-wordmark">
            PAR <span>MOTOR</span>
          </h1>
          <div className="cover-subtitle-box">
            <strong>De cero al robot, abriendo el capó</strong>
            <p>
              Revista interactiva de cultura tuerca e ingeniería aplicada: empieza por un Volvo 240 donde cada pieza se ve, y llega hasta el Mazda 3 2026 y la robótica.
            </p>
          </div>
        </div>
      </div>

      <div className="cover-grid">
        <div className="cover-photo-stage">
          <div className="cover-photo-wrap">
            <img src={activePhoto.src} alt={activePhoto.caption} />
            <div className="cover-photo-overlay">
              <span className="cover-kicker-pill">Especial Anatomía · Volvo Serie 240</span>
              <h2 className="cover-headline">Bajo el capó al desnudo</h2>
              <p className="cover-caption">{activePhoto.caption}</p>
            </div>
          </div>

          <div className="cover-photo-switcher" role="tablist" aria-label="Fotografías de portada">
            {COVER_PHOTOS.map((photo) => (
              <button
                key={photo.id}
                type="button"
                role="tab"
                aria-selected={activePhoto.id === photo.id}
                className={`cover-thumb-btn ${activePhoto.id === photo.id ? 'active' : ''}`}
                onClick={() => setActivePhoto(photo)}
              >
                {photo.label}
              </button>
            ))}
          </div>
        </div>

        <aside className="cover-editorial-col">
          <div className="editorial-manifesto">
            <h2>¿Por qué arrancar con un Volvo clásico?</h2>
            <p className="dropcap">
              En un auto moderno las tapas plásticas, sensores y computadoras ocultan la física básica. En cambio, al levantar el capó de este Volvo 245 todo está a la vista: puedes señalar con el dedo dónde entra el aire, cómo se mezcla con gasolina, de dónde sale la chispa y cómo el vacío del motor te ayuda a frenar.
            </p>
            <p>
              Si dominas esta lógica mecánica elemental, entender un <strong>Mazda 3 Core 2.0 2026</strong>, diagnosticar fallas, trazar curvas o diseñar el lazo de control de un <strong>robot</strong> deja de ser un misterio.
            </p>
          </div>

          <ul className="cover-index-list">
            <li>
              <a href="#vano-motor">
                <span className="cover-index-num">P. 01</span>
                <span className="cover-index-text">
                  <strong>Explorador del vano motor</strong>
                  <small>15 piezas clicables, conexiones reales e ilustraciones</small>
                </span>
                <ArrowDownRight size={16} />
              </a>
            </li>
            <li>
              <a href="#chasis-completo">
                <span className="cover-index-num">P. 02</span>
                <span className="cover-index-text">
                  <strong>Chasis X-Ray: transmisión, dirección y neumáticos</strong>
                  <small>Embrague, caja, cardán, diferencial, frenos + decodificador de llantas</small>
                </span>
                <ArrowDownRight size={16} />
              </a>
            </li>
            <li>
              <a href="#atlas-piezas">
                <span className="cover-index-num">P. 03</span>
                <span className="cover-index-text">
                  <strong>Atlas fotográfico real: las 30 piezas</strong>
                  <small>Desde qué es una bujía hasta el diferencial y el neumático</small>
                </span>
                <ArrowDownRight size={16} />
              </a>
            </li>
            <li>
              <a href="#simuladores">
                <span className="cover-index-num">P. 04</span>
                <span className="cover-index-text">
                  <strong>Laboratorio de 4 simuladores vivos</strong>
                  <small>4 tiempos · Marchas RWD/FWD · Dirección/Diferencial · Control PID</small>
                </span>
                <ArrowDownRight size={16} />
              </a>
            </li>
          </ul>

          <div className="cover-cta-row">
            <a href="#vano-motor" className="btn-primary">
              <Wrench size={15} />
              Abrir el capó ahora
            </a>
            <a href="#simuladores" className="btn-secondary">
              <Cpu size={15} />
              Probar simuladores
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
