import React from 'react';
import { BookOpen } from 'lucide-react';
import { CUTAWAY_CALLOUTS } from '../data/volvoEngineBay';

export default function CutawayAnatomy() {
  return (
    <section id="corte-interno" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <BookOpen size={14} /> Lámina Técnica Desplegable
        </span>
        <span className="folio-num">Pág. 02 — Dentro del Bloque Redblock</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          Lo que esconde el <em>hierro fundido</em>
        </h2>
        <p className="sec-deck">
          Al levantar el capó solo ves la coraza exterior. Este corte transversal abre el motor Volvo serie 240 por la mitad para entender cómo cuatro cilindros sincronizados convierten explosiones en giro continuo.
        </p>
      </div>

      <div className="cutaway-grid">
        <figure className="archival-plate" style={{ margin: 0 }}>
          <img
            src="/illustrations/cutaway-redblock-engine.jpg"
            alt="Corte técnico ilustrado del motor Volvo 4 cilindros en línea SOHC Redblock"
          />
          <figcaption className="archival-plate-footer">
            <span>LÁMINA I · MOTOR 4 CILINDROS EN LÍNEA SOHC (ESTILO VOLVO B21 REDBLOCK)</span>
            <span>ORDEN: 1–3–4–2 · 8 VÁLVULAS</span>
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

          <div
            className="callout-card"
            style={{
              borderLeftColor: 'var(--blueprint)',
              background: 'var(--paper-sunk)',
            }}
          >
            <div className="callout-card-top">
              <h3>¿Por qué los pistones van en parejas?</h3>
              <span className="callout-tag">Balance mecánico</span>
            </div>
            <p>
              Fíjate en la ilustración: los cilindros exteriores (1 y 4) suben juntos mientras los centrales (2 y 3) bajan juntos. Así cada media vuelta del cigüeñal siempre hay un cilindro en fase de explosión entregando empuje suave.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
