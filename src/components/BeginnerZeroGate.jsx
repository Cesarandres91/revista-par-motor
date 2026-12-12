import React, { useState } from 'react';
import { CheckSquare, ChevronDown, ChevronUp, ShieldAlert, Square, Zap } from 'lucide-react';
import { SAFETY_RULES } from '../data/glossaryAndSafety';
import { TechnicalMiniSVG } from './illustrations/TechnicalMiniSVGs';

const SAFE_CHECKS = [
  {
    id: 'n0-agua',
    title: '1. Tapa azul: agua limpiaparabrisas',
    detail: '100 % segura de abrir y rellenar en cualquier momento (sin presión ni calor). Usa líquido limpiaparabrisas, nunca detergente de cocina.',
  },
  {
    id: 'n0-varilla',
    title: '2. Varilla de aceite (anilla amarilla o metálica)',
    detail: 'Con el auto en plano y motor apagado/frío: saca, limpia con papel, vuelve a meter y lee entre MIN y MAX (~1 litro entre ambas rayas).',
  },
  {
    id: 'n0-refrig',
    title: '3. Mirilla del depósito de refrigerante (solo en frío)',
    detail: 'Míralo por fuera sin destapar: el líquido debe estar entre MIN y MAX. Jamás abras la tapa en caliente.',
  },
  {
    id: 'n0-presion',
    title: '4. Presión de neumáticos en frío (etiqueta en marco de puerta)',
    detail: 'Revisa antes de rodar (30–32 PSI clásico / 36 PSI en Mazda 3). Un neumático bajo gasta más gasolina y alarga la frenada.',
  },
];

export default function BeginnerZeroGate({ checkedItems, onToggleCheck }) {
  const [expanded, setExpanded] = useState(true);
  const [tab, setTab] = useState('checks'); // 'checks' | 'safety' | 'electric'

  return (
    <section id="nivel-cero" className="mag-section zero-gate-section">
      <div className="zero-gate-card">
        <div className="zero-gate-header">
          <div>
            <span className="dossier-block-label">
              <ShieldAlert size={13} /> Nivel 0 · Puerta de Entrada Segura (Opcional · 3 min)
            </span>
            <h2 className="zero-gate-title">¿Primera vez que abres un capó? Empieza aquí sin miedo</h2>
            <p className="dossier-text">
              Si ya tienes base mecánica o quieres ir directo a los simuladores, puedes colapsar este bloque o saltar desde la barra superior. Si partes desde cero, estos 3 pasos te protegen en cualquier auto clásico o moderno.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            {expanded ? 'Ocultar Nivel 0' : 'Abrir Nivel 0'}
          </button>
        </div>

        {expanded && (
          <div className="zero-gate-body">
            <div className="segmented-bar" style={{ marginBottom: 16 }}>
              <button type="button" className={`seg-btn ${tab === 'checks' ? 'active' : ''}`} onClick={() => setTab('checks')}>
                1. Qué revisar tú en frío (Capó clásico y moderno)
              </button>
              <button type="button" className={`seg-btn ${tab === 'safety' ? 'active' : ''}`} onClick={() => setTab('safety')}>
                2. Seguridad Vital de Taller (Caballetes / Batería / GDI)
              </button>
              <button type="button" className={`seg-btn ${tab === 'electric' ? 'active' : ''}`} onClick={() => setTab('electric')}>
                3. Electricidad 12 V sin miedo (Masa, Fusibles y Relés)
              </button>
            </div>

            {tab === 'checks' && (
              <div className="zero-checks-grid">
                {SAFE_CHECKS.map((item) => {
                  const done = checkedItems.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`zero-check-item ${done ? 'done' : ''}`}
                      onClick={() => onToggleCheck(item.id)}
                    >
                      <span className="zero-check-icon">
                        {done ? <CheckSquare size={18} /> : <Square size={18} />}
                      </span>
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.detail}</p>
                      </div>
                    </button>
                  );
                })}
                <div className="analogy-callout" style={{ gridColumn: '1 / -1' }}>
                  <strong>Tip de transición (Volvo 245 vs. auto 2020+):</strong> en un auto moderno con tapa plástica negra encima del motor, los 3 puntos seguros cotidianos siguen siempre expuestos con códigos de color: <strong>tapa azul</strong> (limpiaparabrisas), <strong>anilla amarilla</strong> (varilla de aceite) y <strong>tanque translúcido</strong> (refrigerante en frío).
                </div>
              </div>
            )}

            {tab === 'safety' && (
              <div className="zero-safety-grid">
                <div>
                  <TechnicalMiniSVG kind="jack-stands" />
                </div>
                <div className="safety-rules-list">
                  {SAFETY_RULES.map((rule) => (
                    <div key={rule.id} className={`safety-rule-box sev-${rule.severity}`}>
                      <strong>{rule.title}</strong>
                      <p>{rule.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'electric' && (
              <div className="zero-safety-grid">
                <div>
                  <TechnicalMiniSVG kind="relays-ground" />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="phase-explain-box">
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Zap size={14} /> El secreto que elimina el miedo a los cables
                    </strong>
                    <p>
                      En un automóvil de 12 V no hace falta tender dos cables a cada foco: <strong>toda la carrocería de acero actúa como el cable negativo (“masa”)</strong>. Solo viaja un cable positivo protegido por fusible hasta cada pieza.
                    </p>
                  </div>
                  <p className="dossier-text">
                    <strong>Fusibles:</strong> son un filamento calibrado (10 A, 15 A, 30 A) diseñado para fundirse antes de que un cable se recaliente. Jamás pongas un fusible de mayor amperaje ni un alambre.
                  </p>
                  <p className="dossier-text">
                    <strong>Relés:</strong> permiten que un botón delicado del tablero (0,2 A) cierre un interruptor electromagnético capaz de manejar cargas pesadas (electroventilador, bocina, luces altas o motor de arranque de 30–40 A) sin quemar el interruptor.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
