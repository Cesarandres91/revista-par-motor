import React from 'react';
import { BookMarked } from 'lucide-react';
import { MAGAZINE_ROADMAP } from '../data/magazinePlan';

export default function CollectionRoadmap() {
  return (
    <section id="coleccion" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <BookMarked size={14} /> Colección Completa · 8 Números
        </span>
        <span className="folio-num">Contraportada — Mapa Editorial PAR MOTOR</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          La ruta completa: <em>del tornillo al robot</em>
        </h2>
        <p className="sec-deck">
          Cada número profundiza un eslabón de la ingeniería automotriz y la cultura de conducción hasta llevarte desde el primer vistazo al capó hacia la electrónica, el taller y la robótica moderna.
        </p>
      </div>

      <div className="roadmap-grid">
        {MAGAZINE_ROADMAP.map((item) => (
          <article
            key={item.issue}
            className={`issue-card ${item.status === 'activo' ? 'active-pilot' : ''}`}
          >
            <div>
              <div className="issue-card-top">
                <span className="issue-number">{item.issue}</span>
                <span className={`issue-status ${item.status === 'activo' ? 'piloto' : 'proximo'}`}>
                  {item.status === 'activo' ? 'En lectura' : 'Próximo'}
                </span>
              </div>
              <div className="issue-era">{item.era}</div>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
