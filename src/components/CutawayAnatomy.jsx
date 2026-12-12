import React from 'react';
import { BookOpen } from 'lucide-react';
import { CUTAWAY_CALLOUTS } from '../data/volvoEngineBay';
import CutawayRedblockSVG from './illustrations/CutawayRedblockSVG';

export default function CutawayAnatomy() {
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
          <CutawayRedblockSVG />
          <figcaption className="archival-plate-footer">
            <span>ESQUEMA TÉCNICO ANATÓMICO · 4 CILINDROS EN LÍNEA SOHC (VOLVO B21A REDBLOCK)</span>
            <span>0°–180°–180°–0° · ORDEN 1–3–4–2</span>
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
