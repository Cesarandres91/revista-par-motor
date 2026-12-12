import React from 'react';
import { Moon, Sun } from 'lucide-react';

export default function MastheadNav({ theme, onToggleTheme, exploredCount, totalParts }) {
  const pct = Math.round((exploredCount / totalParts) * 100);

  return (
    <header className="mag-nav">
      <div className="mag-nav-inner">
        <a href="#portada" className="mag-brand">
          <span className="mag-brand-title">
            PAR <span>MOTOR</span>
          </span>
          <span className="mag-brand-issue">Piloto Nº 01 · Volvo 240</span>
        </a>

        <nav className="mag-nav-links" aria-label="Secciones de la revista">
          <a href="#vano-motor">Vano Motor</a>
          <a href="#chasis-completo">Chasis y Ruedas</a>
          <a href="#atlas-piezas">Atlas 30 Piezas</a>
          <a href="#simuladores">Simuladores</a>
          <a href="#evolucion">Mazda → Robot</a>
        </nav>

        <div className="mag-nav-actions">
          <div className="progress-pill" title="Piezas exploradas en el vano motor">
            <span>
              {exploredCount}/{totalParts}
            </span>
            <span className="progress-pill-bar">
              <i style={{ width: `${pct}%` }} />
            </span>
          </div>
          <button type="button" className="theme-btn" onClick={onToggleTheme}>
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            <span>{theme === 'light' ? 'Taller' : 'Papel'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
