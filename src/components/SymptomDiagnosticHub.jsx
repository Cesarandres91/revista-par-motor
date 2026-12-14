import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck, Stethoscope, Wrench } from 'lucide-react';
import { MODERN_DRIVER_ESSENTIALS, SYMPTOM_CASES, USED_CAR_CHECKLIST } from '../data/symptomTranslator';

const SYMPTOM_FILTERS = [
  { id: 'all', label: 'Todos los síntomas' },
  { id: 'tablero', label: 'Testigos del tablero' },
  { id: 'ruido', label: 'Ruidos al andar/frenar' },
  { id: 'motor', label: 'Motor y fluidos' },
  { id: 'vibracion', label: 'Pedal y frenos' },
];

export default function SymptomDiagnosticHub({ onOpenWorkshop }) {
  const [activeTab, setActiveTab] = useState('symptoms'); // 'modern' | 'symptoms'
  const [filter, setFilter] = useState('all');
  const [showUsedChecklist, setShowUsedChecklist] = useState(false);

  const visibleCases =
    filter === 'all' ? SYMPTOM_CASES : SYMPTOM_CASES.filter((c) => c.category === filter);

  return (
    <section id="sintomas-moderno" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <Stethoscope size={14} /> Guía Práctica de Calle, Seguridad Activa y Taller Sin Engaños
        </span>
        <span className="folio-num">Pág. 03B — Conductor Moderno y Anti-Estafas</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          Conductor moderno y <em>traductor de síntomas</em>
        </h2>
        <p className="sec-deck">
          Dos herramientas para la vida real: una guía preventiva para autos actuales (ABS en lluvia, DSC, pauta cada 10.000 km, DOT) y un diagnosticador con semáforo de urgencia y preguntas exactas para que nunca te engañen en un taller.
        </p>
      </div>

      {onOpenWorkshop && (
        <div className="workshop-cta-banner">
          <div className="workshop-cta-copy">
            <span className="callout-tag">NUEVO MINI-JUEGO MVP · PROTOCOLO ANTI-ESTAFAS</span>
            <h3>¿Puedes detectar la falla real antes de que estafen al cliente?</h3>
            <p>
              Juega <strong>Turno de Taller</strong>: 5 casos reales con fotos del Volvo 245 y Mazda 3, escáner OBD-II en vivo, prueba de ruta y checklist pre-compra.
            </p>
          </div>
          <button type="button" className="btn-primary workshop-cta-btn" onClick={onOpenWorkshop}>
            <Wrench size={15} /> Abrir Turno de Taller (MVP) →
          </button>
        </div>
      )}

      <div className="segmented-bar" style={{ maxWidth: 660, marginBottom: 20 }}>
        <button
          type="button"
          className={`seg-btn ${activeTab === 'modern' ? 'active' : ''}`}
          onClick={() => setActiveTab('modern')}
        >
          <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          1. Dossier Conductor Moderno (2020+)
        </button>
        <button
          type="button"
          className={`seg-btn ${activeTab === 'symptoms' ? 'active' : ''}`}
          onClick={() => setActiveTab('symptoms')}
        >
          <AlertTriangle size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          2. Traductor de Síntomas y Anti-Estafas
        </button>
      </div>

      {activeTab === 'modern' ? (
        <div className="modern-driver-grid">
          {MODERN_DRIVER_ESSENTIALS.map((card) => (
            <article key={card.id} className="modern-driver-card">
              <span className="callout-tag">{card.tag}</span>
              <h3>{card.title}</h3>
              <p>{card.summary}</p>
              <div className="modern-driver-action">
                <CheckCircle2 size={14} />
                <span>{card.action}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div>
          <div className="explorer-toolbar" style={{ marginBottom: 16 }}>
            <div className="filter-pills">
              {SYMPTOM_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-pill ${filter === f.id ? 'active' : ''}`}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={`toggle-chip ${showUsedChecklist ? 'active' : ''}`}
              onClick={() => setShowUsedChecklist((v) => !v)}
            >
              {showUsedChecklist ? 'Ocultar checklist usado' : 'Checklist compra de usado'}
            </button>
          </div>

          {showUsedChecklist && (
            <div className="used-checklist-box">
              <h4>5 pruebas clave antes de comprar un auto usado</h4>
              <ul>
                {USED_CAR_CHECKLIST.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="symptom-cards-grid">
            {visibleCases.map((item) => (
              <article key={item.id} className={`symptom-card urg-${item.urgency}`}>
                <div className="symptom-card-top">
                  <span className={`urg-pill urg-${item.urgency}`}>{item.urgencyLabel}</span>
                  <span className="symptom-cost">{item.costHint}</span>
                </div>
                <h3>{item.symptom}</h3>
                <p className="symptom-row">
                  <strong>Qué suele ser:</strong> {item.causes}
                </p>
                <p className="symptom-row">
                  <strong>Revisión previa en casa:</strong> {item.homeCheck}
                </p>
                <div className="workshop-quote">
                  <strong>Qué preguntar en el mostrador (anti-estafa):</strong>
                  <span>{item.workshopQuestions}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
