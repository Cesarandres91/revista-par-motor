import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Cpu,
  GraduationCap,
  Layers,
  Play,
  ShieldCheck,
  Sliders,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import SimulatorsLab from '../SimulatorsLab';
import PartsEncyclopedia from '../PartsEncyclopedia';
import { GARAGE_COMPARISON, MAGAZINE_ROADMAP } from '../../data/magazinePlan';
import { MISSING_PILLARS } from '../../data/missingPillars';
import { MODERN_DRIVER_ESSENTIALS, SYMPTOM_CASES } from '../../data/symptomTranslator';
import { workshopAudio } from '../../utils/workshopAudio';

/**
 * Sección "ESTUDIAR — Academia & Manual de Taller"
 * Convierte todo el contenido teórico, atlas fotográfico, simuladores físicos y plan de 8 ediciones
 * de la revista PAR MOTOR en el motor de aprendizaje y mejora de habilidades del juego.
 */
export default function StudyAcademyModal({
  isOpen,
  onClose,
  initialModuleId = null,
  studyModules = [],
  completedModules = [],
  onCompleteModule,
  mentorSprites = {},
  onOpenPracticeParking,
}) {
  const [tab, setTab] = useState('certifications'); // 'certifications' | 'simulators' | 'atlas' | 'manual'
  const [selectedModId, setSelectedModId] = useState(
    () => initialModuleId || studyModules[0]?.id || 'four-stroke',
  );
  const [activeSimTab, setActiveSimTab] = useState('four-stroke');
  const [atlasPartId, setAtlasPartId] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [justCertifiedId, setJustCertifiedId] = useState(null);

  useEffect(() => {
    if (isOpen && initialModuleId) {
      setTab('certifications');
      setSelectedModId(initialModuleId);
    }
  }, [isOpen, initialModuleId]);

  if (!isOpen) return null;

  const activeModule =
    studyModules.find((m) => m.id === selectedModId) || studyModules[0] || null;
  const isModDone = activeModule ? completedModules.includes(activeModule.id) : false;

  const handleAnswer = (qId, optIdx, correctIdx) => {
    setQuizAnswers((prev) => {
      const next = { ...prev, [qId]: optIdx };
      if (optIdx === correctIdx) {
        workshopAudio.playToolSfx('multimeter');
      } else {
        workshopAudio.playParkBeep(true);
      }

      // Check if all questions in activeModule are answered correctly!
      if (activeModule) {
        const allRight = activeModule.quiz.every((q) => {
          const ans = q.id === qId ? optIdx : next[q.id];
          return ans === q.correctIndex;
        });
        if (allRight && !completedModules.includes(activeModule.id)) {
          workshopAudio.playCashRegister();
          setJustCertifiedId(activeModule.id);
          onCompleteModule?.(activeModule.id, activeModule.perk?.perkId);
        }
      }
      return next;
    });
  };

  return (
    <div className="anime-modal-backdrop" role="dialog" aria-modal="true" aria-label="Estudiar — Academia y Manual del Taller">
      <div className="anime-modal-window academy-window">
        <header className="anime-modal-header">
          <div className="anime-modal-title-group">
            <span className="anime-kicker-badge">
              <GraduationCap size={14} /> MOTOR TEÓRICO PAR MOTOR · ENTRENAMIENTO
            </span>
            <h2>Estudiar: Academia &amp; Manual del Taller</h2>
          </div>

          <div className="academy-header-right">
            <span className="academy-progress-pill">
              <Award size={14} /> Certificaciones: <strong>{completedModules.length}/{studyModules.length}</strong>
            </span>
            <button type="button" className="anime-close-btn" onClick={onClose} aria-label="Cerrar Academia">
              <X size={18} />
            </button>
          </div>
        </header>

        {/* SUB-NAVIGATION TABS */}
        <nav className="academy-nav-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'certifications'}
            className={`academy-tab-btn ${tab === 'certifications' ? 'active' : ''}`}
            onClick={() => setTab('certifications')}
          >
            <Award size={15} /> 1. Certificaciones y Habilidades ({completedModules.length}/{studyModules.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'simulators'}
            className={`academy-tab-btn ${tab === 'simulators' ? 'active' : ''}`}
            onClick={() => setTab('simulators')}
          >
            <Sliders size={15} /> 2. Laboratorio de 6 Simuladores Físicos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'atlas'}
            className={`academy-tab-btn ${tab === 'atlas' ? 'active' : ''}`}
            onClick={() => setTab('atlas')}
          >
            <Wrench size={15} /> 3. Atlas Real de 36 Piezas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'manual'}
            className={`academy-tab-btn ${tab === 'manual' ? 'active' : ''}`}
            onClick={() => setTab('manual')}
          >
            <BookOpen size={15} /> 4. Manual Anti-Estafas &amp; Evolución
          </button>
        </nav>

        <div className="academy-scroll-body">
          {/* TAB 1: CERTIFICATIONS THAT UNLOCK IN-GAME PERKS */}
          {tab === 'certifications' && activeModule && (
            <div className="academy-cert-grid">
              <aside className="academy-module-list">
                <div className="academy-kenji-banner">
                  <img
                    src={mentorSprites.idle || '/media/volvo-perfil.jpg'}
                    alt="Maestro Kenji"
                  />
                  <div>
                    <strong>Maestro Kenji</strong>
                    <p>“Aquí está toda la física real detrás de cada fallo. Aprueba cada módulo para ganar ventaja real en el taller.”</p>
                  </div>
                </div>

                {studyModules.map((mod) => {
                  const done = completedModules.includes(mod.id);
                  const active = mod.id === activeModule.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      className={`academy-mod-item ${active ? 'active' : ''} ${done ? 'done' : ''}`}
                      onClick={() => {
                        setSelectedModId(mod.id);
                        setJustCertifiedId(null);
                      }}
                    >
                      <span className="mod-num">{done ? '✓' : mod.number}</span>
                      <div className="mod-item-copy">
                        <strong>{mod.title}</strong>
                        <small>{mod.perk?.perkName}</small>
                      </div>
                    </button>
                  );
                })}
              </aside>

              <section className="academy-module-detail">
                <div className="academy-mod-head">
                  <div>
                    <span className="anime-chip">MÓDULO {activeModule.number}</span>
                    <h3>{activeModule.title}</h3>
                    <p>{activeModule.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    className="anime-btn-accent"
                    onClick={() => {
                      setActiveSimTab(activeModule.simulatorTab || 'four-stroke');
                      setTab('simulators');
                    }}
                  >
                    <Play size={14} /> Probar en Simulador Físico →
                  </button>
                </div>

                {/* PERK REWARD BOX */}
                {activeModule.perk && (
                  <div className={`academy-perk-card ${isModDone ? 'unlocked' : ''}`}>
                    <Sparkles size={18} />
                    <div>
                      <strong>
                        {isModDone ? '★ HABILIDAD ACTIVA EN TU TALLER: ' : 'RECOMPENSA AL CERTIFICAR: '}
                        {activeModule.perk.perkName}
                      </strong>
                      <p>{activeModule.perk.perkDescription}</p>
                    </div>
                  </div>
                )}

                {/* 3 CORE PHYSICAL TRUTHS */}
                <div className="academy-bullets-box">
                  <h4>Fundamentos Físicos Reales de Taller</h4>
                  <ul>
                    {activeModule.summaryBullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>

                {/* INTERACTIVE CERTIFICATION QUIZ */}
                <div className="academy-quiz-box">
                  <h4>
                    <ShieldCheck size={16} /> Prueba Práctica de Certificación
                  </h4>
                  {activeModule.quiz.map((q, qIdx) => {
                    const picked = quizAnswers[q.id];
                    const isCorrect = picked === q.correctIndex;
                    return (
                      <div key={q.id} className="academy-question-card">
                        <p className="q-prompt">
                          <strong>{qIdx + 1}.</strong> {q.question}
                        </p>
                        <div className="q-options">
                          {q.options.map((opt, oIdx) => {
                            const selected = picked === oIdx;
                            let cls = 'q-opt-btn';
                            if (selected) cls += oIdx === q.correctIndex ? ' right' : ' wrong';
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                className={cls}
                                onClick={() => handleAnswer(q.id, oIdx, q.correctIndex)}
                              >
                                <span>{String.fromCharCode(65 + oIdx)}.</span> {opt}
                              </button>
                            );
                          })}
                        </div>
                        {picked !== undefined && (
                          <div className={`q-feedback ${isCorrect ? 'ok' : 'retry'}`}>
                            <strong>{isCorrect ? '✓ ¡Exacto! ' : '✕ Revisa la física: '}</strong>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {justCertifiedId === activeModule.id && (
                    <div className="academy-certified-celebration">
                      <CheckCircle2 size={20} />
                      <strong>¡CERTIFICACIÓN OBTENIDA! Desbloqueaste “{activeModule.perk?.perkName}”.</strong>
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: LIVE PHYSICS SIMULATORS */}
          {tab === 'simulators' && (
            <div className="academy-embedded-magazine" data-theme="dark">
              <SimulatorsLab
                activeTab={activeSimTab}
                onChangeTab={setActiveSimTab}
                onOpenGame={() => {
                  onClose();
                  onOpenPracticeParking?.();
                }}
              />
            </div>
          )}

          {/* TAB 3: 36-PART REAL PHOTOGRAPHIC & TECHNICAL ATLAS */}
          {tab === 'atlas' && (
            <div className="academy-embedded-magazine" data-theme="dark">
              <PartsEncyclopedia
                activeModalPartId={atlasPartId}
                onOpenPart={setAtlasPartId}
                onCloseModal={() => setAtlasPartId(null)}
              />
            </div>
          )}

          {/* TAB 4: SYMPTOM TRANSLATOR + VOLVO/MAZDA/ROBOTICS + 8-ISSUE CURRICULUM */}
          {tab === 'manual' && (
            <div className="academy-manual-grid">
              <section className="manual-block">
                <h3>
                  <ShieldCheck size={17} /> Guía Rápida de Síntomas Reales y Preguntas Anti-Estafa
                </h3>
                <div className="manual-cards-2col">
                  {SYMPTOM_CASES.map((sc) => (
                    <article key={sc.id} className={`manual-symptom-card urg-${sc.urgency}`}>
                      <span className="urg-pill">{sc.urgencyLabel}</span>
                      <h4>{sc.symptom}</h4>
                      <p>
                        <strong>Causas reales:</strong> {sc.causes}
                      </p>
                      <p>
                        <strong>Qué revisar en frío:</strong> {sc.homeCheck}
                      </p>
                      <p className="anti-scam-q">
                        <strong>Pregunta clave en taller:</strong> {sc.workshopQuestions}
                      </p>
                    </article>
                  ))}
                </div>
              </section>

              <section className="manual-block">
                <h3>
                  <Layers size={17} /> Los 6 Pilares Ocultos del Diagnóstico Real
                </h3>
                <div className="manual-cards-3col">
                  {MISSING_PILLARS.map((mp) => (
                    <article key={mp.id} className="manual-pillar-card">
                      <span className="anime-chip">{mp.badge}</span>
                      <h4>{mp.name}</h4>
                      <p>{mp.summary}</p>
                      <small>
                        <strong>Dato Maestro:</strong> {mp.keyFact}
                      </small>
                    </article>
                  ))}
                </div>
              </section>

              <section className="manual-block">
                <h3>
                  <Cpu size={17} /> Puente Evolutivo: Clásico Analógico (Volvo 245) → Mecatrónico (Mazda 3) → Robótica
                </h3>
                <div className="manual-evo-table-wrap">
                  <table className="manual-evo-table">
                    <thead>
                      <tr>
                        <th>Subsistema</th>
                        <th>Volvo 245 (Analógico)</th>
                        <th>Mazda 3 Skyactiv-G (CAN/ECU)</th>
                        <th>Robótica Moderna</th>
                      </tr>
                    </thead>
                    <tbody>
                      {GARAGE_COMPARISON.map((row) => (
                        <tr key={row.subsystem}>
                          <td>
                            <strong>{row.subsystem}</strong>
                          </td>
                          <td>{row.volvo}</td>
                          <td>{row.mazda}</td>
                          <td>{row.robot}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="manual-block">
                <h3>Esenciales de Conducción Segura &amp; Plan Completo de 8 Módulos</h3>
                <div className="manual-cards-2col">
                  {MODERN_DRIVER_ESSENTIALS.map((ess) => (
                    <article key={ess.id} className="manual-pillar-card">
                      <span className="anime-chip">{ess.tag}</span>
                      <h4>{ess.title}</h4>
                      <p>{ess.summary}</p>
                    </article>
                  ))}
                </div>
                <div className="manual-roadmap-strip">
                  {MAGAZINE_ROADMAP.map((iss) => (
                    <div key={iss.issue} className="roadmap-mini-card">
                      <span>{iss.issue} · {iss.era}</span>
                      <strong>{iss.title}</strong>
                      <p>{iss.summary}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
