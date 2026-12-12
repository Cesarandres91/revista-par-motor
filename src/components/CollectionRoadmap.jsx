import React from 'react';
import { BookMarked } from 'lucide-react';
import { MAGAZINE_ROADMAP } from '../data/magazinePlan';

export default function CollectionRoadmap() {
  return (
    <section id="coleccion" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <BookMarked size={14} /> Plan Editorial Completo · 8 Números
        </span>
        <span className="folio-num">Contraportada — Mapa de la Colección</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          La ruta completa: <em>del tornillo al robot</em>
        </h2>
        <p className="sec-deck">
          Este piloto valida el estilo editorial, las fotografías con puntos clicables, las láminas ilustradas y los simuladores interactivos. Una vez aprobado el formato, la colección escalará a estos 8 números completos.
        </p>
      </div>

      <div className="roadmap-grid">
        {MAGAZINE_ROADMAP.map((item) => (
          <article
            key={item.issue}
            className={`issue-card ${item.status === 'piloto' ? 'active-pilot' : ''}`}
          >
            <div>
              <div className="issue-card-top">
                <span className="issue-number">{item.issue}</span>
                <span className={`issue-status ${item.status}`}>
                  {item.status === 'piloto' ? 'Piloto Activo' : 'En plan'}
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
