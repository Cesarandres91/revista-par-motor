import React from 'react';
import { Moon, Sun } from 'lucide-react';

const NAV_LINKS = [
  { href: '#nivel-cero', label: 'Nivel 0' },
  { href: '#vano-motor', label: 'Capó' },
  { href: '#chasis-completo', label: 'Chasis' },
  { href: '#atlas-piezas', label: 'Atlas 36' },
  { href: '#simuladores', label: 'Simuladores' },
  { href: '#sintomas-moderno', label: 'Síntomas' },
  { href: '#evolucion', label: 'Mazda → Robot' },
];

export default function MastheadNav({ theme, onToggleTheme, progressDone, progressTotal }) {
  const pct = Math.min(100, Math.round((progressDone / Math.max(1, progressTotal)) * 100));

  return (
    <header className="mag-nav">
      <div className="mag-nav-inner">
        <a href="#portada" className="mag-brand">
          <span className="mag-brand-title">
            PAR <span>MOTOR</span>
          </span>
          <span className="mag-brand-issue">Edición Nº 01 · Garaje Escuela</span>
        </a>

        <nav className="mag-nav-links" aria-label="Secciones de la revista">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="mag-nav-actions">
          <div className="progress-pill" title="Progreso global en PAR MOTOR (Nivel 0, Capó, Chasis y Misiones)">
            <span>{pct}%</span>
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

      {/* Mobile horizontal sticky quick-jump strip (never hidden!) */}
      <nav className="mag-mobile-strip" aria-label="Acceso rápido móvil">
        {NAV_LINKS.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
