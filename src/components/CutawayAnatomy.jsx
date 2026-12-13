import React, { useState } from 'react';
import { BookOpen, Camera, Eye, ZoomIn } from 'lucide-react';
import { CUTAWAY_CALLOUTS } from '../data/volvoEngineBay';
import CutawayRedblockSVG from './illustrations/CutawayRedblockSVG';

export default function CutawayAnatomy({ onOpenLightbox }) {
  const [plateView, setPlateView] = useState('svg'); // 'svg' | 'museum'

  return (
    <section id="corte-interno" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <BookOpen size={14} /> Esquema Técnico Anatómico Desplegable
        </span>
        <span className="folio-num">Pág. 01B — Dentro del Bloque Redblock</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          Lo que esconde el <em>hierro fundido</em>
        </h2>
        <p className="sec-deck">
          Al levantar el capó solo ves la coraza exterior. Este corte transversal anatómicamente exacto muestra las capas reales (tapa → culata de aluminio → junta → bloque de hierro) y el cigüeñal plano 0°–180°–180°–0°.
        </p>
      </div>

      <div className="cutaway-grid">
        <figure className="archival-plate" style={{ margin: 0 }}>
          <div className="visual-mode-tabs" style={{ borderBottom: '1px solid var(--rule)' }}>
            <button
              type="button"
              className={`visual-tab-btn ${plateView === 'svg' ? 'active' : ''}`}
              onClick={() => setPlateView('svg')}
            >
              <Eye size={13} /> Esquema exacto (0°–180°–180°–0°)
            </button>
            <button
              type="button"
              className={`visual-tab-btn ${plateView === 'museum' ? 'active' : ''}`}
              onClick={() => setPlateView('museum')}
            >
              <Camera size={13} /> Corte real Volvo B21 + M46 (Museo)
            </button>
          </div>
          {plateView === 'svg' ? (
            <CutawayRedblockSVG />
          ) : (
            <div className="cutaway-real-wrap">
              <img
                src="/media/volvo-b21-m46-cutaway.jpg"
                alt="Corte real de museo de motor Volvo B21 Redblock acoplado a caja manual M46 con overdrive"
                className="zoomable-img"
                onClick={() =>
                  onOpenLightbox?.({
                    src: '/media/volvo-b21-m46-cutaway.jpg',
                    alt: 'Corte real Volvo B21 Redblock + M46 Overdrive',
                    title: 'Volvo B21 Redblock + Caja M46 (Corte de Museo)',
                    kicker: 'Fotografía real · Wikimedia Commons (CC BY-SA 3.0)',
                    caption:
                      'Bloque real de hierro fundido pintado rojo, culata SOHC de aluminio seccionada, correa dentada frontal, filtro de aceite blanco, alternador y caja manual M46 con overdrive trasero.',
                  })
                }
              />
              {onOpenLightbox && (
                <button
                  type="button"
                  className="photo-zoom-trigger"
                  onClick={() =>
                    onOpenLightbox({
                      src: '/media/volvo-b21-m46-cutaway.jpg',
                      alt: 'Corte real Volvo B21 Redblock + M46 Overdrive',
                      title: 'Volvo B21 Redblock + Caja M46 (Corte de Museo)',
                      kicker: 'Fotografía real · Wikimedia Commons (CC BY-SA 3.0)',
                      caption:
                        'Bloque real de hierro fundido pintado rojo, culata SOHC de aluminio seccionada, correa dentada frontal, filtro de aceite blanco, alternador y caja manual M46 con overdrive trasero.',
                    })
                  }
                >
                  <ZoomIn size={14} /> 2× Lupa
                </button>
              )}
            </div>
          )}
          <figcaption className="archival-plate-footer">
            <span>
              {plateView === 'svg'
                ? 'ESQUEMA TÉCNICO ANATÓMICO · 4 CILINDROS EN LÍNEA SOHC (VOLVO B21A REDBLOCK)'
                : 'FOTOGRAFÍA REAL DE CORTE DE MUSEO · VOLVO B21 REDBLOCK + CAJA M46 OVERDRIVE'}
            </span>
            <span>{plateView === 'svg' ? '0°–180°–180°–0° · ORDEN 1–3–4–2' : 'WIKIMEDIA COMMONS · CC BY-SA 3.0'}</span>
          </figcaption>
        </figure>

        <div className="cutaway-callouts">
          {CUTAWAY_CALLOUTS.map((item, idx) => (
            <div key={item.id} className="callout-card">
              <div className="callout-card-top">
                <h3>
                  0{idx + 1}. {item.title}
                </h3>
                <span className="callout-tag">{item.tag}</span>
              </div>
              <p>{item.text}</p>
            </div>
          ))}

          <div className="callout-card" style={{ borderLeftColor: 'var(--blueprint)', background: 'var(--paper-sunk)' }}>
            <div className="callout-card-top">
              <h3>¿Por qué NO explotan juntos 1 y 4?</h3>
              <span className="callout-tag">Desfase 360°</span>
            </div>
            <p>
              Aunque los cilindros exteriores <strong>1 y 4 suben al mismo tiempo</strong> (y 2 y 3 bajan juntos), sus válvulas van <strong>desfasadas 360°</strong>: mientras el cilindro 1 recibe chispa y explota (360°), el cilindro 4 termina el escape (720°/0°). Así cada media vuelta del cigüeñal siempre hay un cilindro entregando empuje suave.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
