import React, { useState } from 'react';
import { ArrowDownRight, Cpu, ShieldCheck, Stethoscope, Wrench, ZoomIn } from 'lucide-react';
import { COVER_PHOTOS } from '../data/magazinePlan';

export default function CoverSpread({ onOpenLightbox }) {
  const [activePhoto, setActivePhoto] = useState(COVER_PHOTOS[0]);

  return (
    <section id="portada" className="cover-section">
      <div className="cover-masthead">
        <div className="cover-meta-row">
          <span className="cover-meta-badge">Edición Nº 01 · Garaje Escuela</span>
          <span>Mecánica Clásica · Automotriz Actual · Conducción · Robótica</span>
          <span>Vol. I · Volvo 245 &amp; Mazda 3 (2026)</span>
        </div>

        <div className="cover-title-row">
          <h1 className="cover-wordmark">
            PAR <span>MOTOR</span>
          </h1>
          <div className="cover-subtitle-box">
            <strong>De cero al robot, abriendo el capó</strong>
            <p>
              Revista interactiva de mecánica aplicada y cultura automotriz: dos autos laboratorio —un Volvo 245 RWD clásico y un Mazda 3 2026— explicados con física real, fotos de taller y simuladores vivos.
            </p>
          </div>
        </div>
      </div>

      <div className="cover-grid">
        <div className="cover-photo-stage">
          <div className="cover-photo-wrap">
            <img src={activePhoto.src} alt={activePhoto.caption} />
            {onOpenLightbox && (
              <button
                type="button"
                className="photo-zoom-trigger"
                aria-label={`Ampliar fotografía: ${activePhoto.label}`}
                onClick={() =>
                  onOpenLightbox({
                    src: activePhoto.src,
                    alt: activePhoto.caption,
                    title: `Volvo 245 · ${activePhoto.label}`,
                    kicker: 'Fotografía propia · Garaje Escuela',
                    caption: activePhoto.caption,
                  })
                }
              >
                <ZoomIn size={14} /> Ampliar
              </button>
            )}
            <div className="cover-photo-overlay">
              <span className="cover-kicker-pill">Garaje Escuela · El Ladrillo Sueco RWD</span>
              <h2 className="cover-headline">Bajo el capó al desnudo</h2>
              <p className="cover-caption">{activePhoto.caption}</p>
            </div>
          </div>

          <div className="cover-photo-switcher cover-photo-switcher-3" role="tablist" aria-label="Fotografías de portada">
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
            <h2>Dos autos laboratorio, una sola física</h2>
            <p className="dropcap">
              En el <strong>Garaje Escuela PAR MOTOR</strong> arrancamos con un <strong>Volvo 245</strong> (<em>240 · 4 cilindros · 5 puertas</em>): un clásico longitudinal de tracción trasera donde todo está expuesto sin tapas plásticas. En paralelo abrimos un <strong>Mazda 3 Core 2.0 (2026)</strong> para ver cómo cada pieza evolucionó hacia sensores, ECU y robótica.
            </p>
            <p>
              Puedes empezar sin saber absolutamente nada en <strong>Nivel 0</strong>, saltar directo a los <strong>5 simuladores físicos</strong> (incluyendo transferencia de pesos estilo <em>touge</em>) o usar el <strong>Traductor de Síntomas</strong> para no quedar perdido en el taller.
            </p>
          </div>

          <ul className="cover-index-list">
            <li>
              <a href="#vano-motor">
                <span className="cover-index-num">P. 01</span>
                <span className="cover-index-text">
                  <strong>Capó Clásico (Volvo 245) ↔ Capó Moderno (Mazda 3)</strong>
                  <small>~8 min · 25 nodos clicables, conexiones reales, Par Motor y fluidos</small>
                </span>
                <ArrowDownRight size={16} />
              </a>
            </li>
            <li>
              <a href="#chasis-completo">
                <span className="cover-index-num">P. 02</span>
                <span className="cover-index-text">
                  <strong>Chasis X-Ray, Decodificador de Neumáticos y Embrague</strong>
                  <small>~7 min · Transmisión RWD, error de velocímetro ±3 % y subida sin pánico</small>
                </span>
                <ArrowDownRight size={16} />
              </a>
            </li>
            <li>
              <a href="#simuladores">
                <span className="cover-index-num">P. 03</span>
                <span className="cover-index-text">
                  <strong>5 Simuladores Físicos (Guiado ↔ Ingeniería) + Audio</strong>
                  <small>~10 min · Vaso de Agua/Touge · 4T Wiebe · 6V/Cuesta · LSD · PID/OBD-II</small>
                </span>
                <ArrowDownRight size={16} />
              </a>
            </li>
            <li>
              <a href="#sintomas-moderno">
                <span className="cover-index-num">P. 04</span>
                <span className="cover-index-text">
                  <strong>Conductor Moderno, Síntomas Anti-Estafas y Atlas (36)</strong>
                  <small>~6 min · ABS lluvia, DOT, semáforo de urgencia y 36 fichas reales</small>
                </span>
                <ArrowDownRight size={16} />
              </a>
            </li>
          </ul>

          <div className="cover-cta-row">
            <a href="#vano-motor" className="btn-primary">
              <Wrench size={14} /> Abrir Capó
            </a>
            <a href="#simuladores" className="btn-secondary">
              <Cpu size={14} /> Simuladores y Touge
            </a>
            <a href="#nivel-cero" className="btn-secondary">
              <ShieldCheck size={14} /> Nivel 0 Seguro
            </a>
            <a href="#sintomas-moderno" className="btn-secondary">
              <Stethoscope size={14} /> Síntomas / Moderno
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
