import React, { useState } from 'react';
import {
  Award,
  Car,
  CheckCircle2,
  Flame,
  Gauge,
  Lock,
  Play,
  Sliders,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  PROJECT_CARS,
  SETUP_PRESETS,
  UPGRADE_CATEGORIES,
  computeEffectiveCarSpec,
} from '../../data/projectGarageData';
import { getCarSpriteSrc } from '../../utils/carBodyRenderer';
import { workshopAudio } from '../../utils/workshopAudio';

function MiniCarTopDownSVG({ car, size = 92 }) {
  return (
    <img
      src={getCarSpriteSrc(car)}
      alt={car.name}
      width={size}
      height={Math.round(size * 0.49)}
      className="pg-mini-car-svg"
      style={{ objectFit: 'contain', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.55))' }}
    />
  );
}

export default function ProjectGarageModal({
  isOpen,
  onClose,
  cash = 0,
  garageState,
  mentorSprites = {},
  animeBays = {},
  onBuyCar,
  onSelectActiveCar,
  onBuyOrEquipUpgrade,
  onUpdateSetup,
  onLaunchPilotTrack,
}) {
  const [inspectCarId, setInspectCarId] = useState(() => garageState?.activeCarId || 'mazda3-bp');
  const [subTab, setSubTab] = useState('upgrades'); // 'upgrades' | 'setup'

  if (!isOpen) return null;

  const ownedCars = garageState?.ownedCars || ['mazda3-bp'];
  const activeCarId = garageState?.activeCarId || 'mazda3-bp';
  const selectedBase = PROJECT_CARS.find((c) => c.id === inspectCarId) || PROJECT_CARS[0];
  const isOwned = ownedCars.includes(selectedBase.id);
  const isEquipped = activeCarId === selectedBase.id;
  const spec = computeEffectiveCarSpec(selectedBase.id, garageState);

  const unlockedMap = garageState?.unlockedUpgrades?.[selectedBase.id] || spec.upgrades;
  const bayBg = animeBays[selectedBase.bayKey] || animeBays.mazda;

  return (
    <div
      className="anime-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Box Personal — Garaje de Autos Proyecto Touge"
    >
      <div className="anime-modal-window garage-project-window">
        <header className="anime-modal-header">
          <div className="anime-modal-title-group">
            <span className="anime-kicker-badge">
              <Flame size={13} /> BOX PERSONAL · GARAJE COLECCIONABLE &amp; PREPARACIÓN TOUGE
            </span>
            <h2>Tus Autos Proyecto ({ownedCars.length}/{PROJECT_CARS.length} en el Garaje)</h2>
          </div>

          <div className="market-header-right">
            <div className="market-cash-pill">
              <small>FONDOS TALLER / PISTA</small>
              <strong>${cash.toLocaleString('es-419')}</strong>
            </div>
            <button type="button" className="anime-close-btn" onClick={onClose} aria-label="Cerrar Garaje">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="pg-body-grid">
          {/* LEFT: 4 COLLECTIBLE PROJECT CARS */}
          <aside className="pg-car-roster">
            {PROJECT_CARS.map((car) => {
              const carOwned = ownedCars.includes(car.id);
              const carActive = activeCarId === car.id;
              const carSpec = computeEffectiveCarSpec(car.id, garageState);
              const isSelected = car.id === selectedBase.id;
              const canAfford = cash >= car.unlockPrice;

              return (
                <button
                  key={car.id}
                  type="button"
                  className={`pg-roster-card ${isSelected ? 'selected' : ''} ${carOwned ? 'owned' : 'locked'}`}
                  onClick={() => {
                    setInspectCarId(car.id);
                    workshopAudio.playToolSfx('ratchet');
                  }}
                >
                  <div className="pg-roster-top">
                    <span className={`pg-drive-pill ${car.drivetrain}`}>{car.drivetrainLabel}</span>
                    {carActive ? (
                      <span className="pg-status-pill active">
                        <CheckCircle2 size={11} /> EN PISTA
                      </span>
                    ) : carOwned ? (
                      <span className="pg-status-pill owned">{carSpec.specClass}</span>
                    ) : (
                      <span className={`pg-status-pill price ${canAfford ? 'afford' : ''}`}>
                        {!canAfford && <Lock size={10} />} ${car.unlockPrice}
                      </span>
                    )}
                  </div>

                  <div className="pg-roster-visual-row">
                    <MiniCarTopDownSVG car={car} size={92} />
                    <div className="pg-roster-copy">
                      <strong>{car.shortName}</strong>
                      <small>
                        {carSpec.powerHp} CV · {carSpec.massKg} kg · μ {carSpec.mu.toFixed(2)}
                      </small>
                    </div>
                  </div>
                </button>
              );
            })}

            <div className="pg-kenji-tip-card">
              <img src={mentorSprites.proud || mentorSprites.idle} alt="Maestro Kenji" />
              <div>
                <strong>Economía Taller ⇄ Touge</strong>
                <p>
                  Cada diagnóstico honesto en el taller y cada récord en la Academia de Piloto o Reto Diario financia tus fierros personales.
                </p>
              </div>
            </div>
          </aside>

          {/* RIGHT: ACTIVE INSPECTED PROJECT CAR WORKBENCH */}
          <section className="pg-detail-pane">
            <div className="pg-hero-banner">
              {bayBg && <img src={bayBg} alt={spec.name} className="pg-hero-bg" />}
              <div className="pg-hero-overlay" />
              <div className="pg-hero-content">
                <div className="pg-hero-title-block">
                  <div className="pg-hero-chips">
                    <span className="anime-chip">{spec.drivetrainLabel}</span>
                    <span className="anime-chip" style={{ borderColor: '#F2B824', color: '#F2B824' }}>
                      {spec.specClass} · NIVEL +{spec.totalUpgradeLevels}/10
                    </span>
                    <span className="anime-chip" style={{ borderColor: '#4CD98B', color: '#4CD98B' }}>
                      CORTE {spec.redlineRpm.toLocaleString('es-419')} RPM
                    </span>
                  </div>
                  <h3>{spec.name}</h3>
                  <p>{spec.tagline}</p>
                </div>

                <div className="pg-hero-ctas">
                  {!isOwned ? (
                    <button
                      type="button"
                      className="anime-btn-primary"
                      disabled={cash < spec.unlockPrice}
                      onClick={() => {
                        if (cash < spec.unlockPrice) return;
                        workshopAudio.playCashRegister();
                        onBuyCar?.(spec.id, spec.unlockPrice);
                      }}
                    >
                      <Car size={16} />
                      {cash >= spec.unlockPrice
                        ? `Rescatar Casco Proyecto ($${spec.unlockPrice})`
                        : `Faltan $${spec.unlockPrice - cash} para este casco`}
                    </button>
                  ) : (
                    <>
                      {!isEquipped ? (
                        <button
                          type="button"
                          className="anime-btn-accent"
                          onClick={() => {
                            workshopAudio.playToolSfx('ignition_on');
                            onSelectActiveCar?.(spec.id);
                          }}
                        >
                          <CheckCircle2 size={15} /> Equipar como Auto Activo
                        </button>
                      ) : (
                        <span className="pg-equipped-badge">
                          <CheckCircle2 size={14} /> Auto Equipado
                        </span>
                      )}
                      <button
                        type="button"
                        className="anime-btn-primary"
                        onClick={() => {
                          onSelectActiveCar?.(spec.id);
                          workshopAudio.playToolSfx('ignition_on');
                          onLaunchPilotTrack?.(spec.id);
                        }}
                      >
                        <Play size={15} /> Salir a Pista Touge →
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* LIVE ENGINEERING SPEC METRICS + BARS */}
              <div className="pg-specs-strip">
                <div className="pg-num-specs">
                  <div>
                    <small>POTENCIA / PESO</small>
                    <strong>
                      {spec.powerHp} CV · {spec.massKg} kg
                    </strong>
                  </div>
                  <div>
                    <small>ADHERENCIA (μ)</small>
                    <strong style={{ color: '#4CD98B' }}>{spec.mu.toFixed(2)} G</strong>
                  </div>
                  <div>
                    <small>UMBRAL FADE FRENOS</small>
                    <strong style={{ color: '#4FD1FF' }}>{spec.fadeTempC} °C</strong>
                  </div>
                  <div>
                    <small>CAJA ({spec.gears.length} MARCHAS)</small>
                    <strong style={{ color: '#F2B824' }}>{spec.gears.join(' · ')}</strong>
                  </div>
                </div>

                <div className="pg-bars-grid">
                  {[
                    { label: 'Agarre en Curva', val: spec.ratings.grip, col: '#4CD98B' },
                    { label: 'Frenada & Térmico', val: spec.ratings.braking, col: '#4FD1FF' },
                    { label: 'Cambio de Apoyo (S)', val: spec.ratings.agility, col: '#F2B824' },
                    { label: 'Empuje en Subida', val: spec.ratings.climb, col: '#FF6B4A' },
                  ].map((b) => (
                    <div key={b.label} className="pg-bar-item">
                      <div className="pg-bar-label">
                        <span>{b.label}</span>
                        <strong>{b.val}/100</strong>
                      </div>
                      <div className="pg-bar-track">
                        <div className="pg-bar-fill" style={{ width: `${b.val}%`, background: b.col }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* KENJI SCOUTING NOTE */}
            <div className="pg-kenji-inline-quote">
              <Gauge size={15} />
              <span>{spec.kenjiNote}</span>
            </div>

            {/* SUB-TABS: MECHANICAL UPGRADES vs ALIGNMENT & GEARING SETUP */}
            <div className="pg-subtabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'upgrades'}
                className={subTab === 'upgrades' ? 'active' : ''}
                onClick={() => setSubTab('upgrades')}
              >
                <Wrench size={14} /> Preparación Mecánica (5 Sistemas Reales)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'setup'}
                className={subTab === 'setup' ? 'active' : ''}
                onClick={() => setSubTab('setup')}
              >
                <Sliders size={14} /> Alineación &amp; Relación de Caja (Gratis)
              </button>
            </div>

            {subTab === 'upgrades' ? (
              <div className="pg-upgrades-list">
                {UPGRADE_CATEGORIES.map((cat) => {
                  const activeLvl = spec.upgrades[cat.id] || 0;
                  const maxUnlockedLvl = Math.max(activeLvl, unlockedMap?.[cat.id] || 0);

                  return (
                    <div key={cat.id} className="pg-upgrade-cat-card">
                      <div className="pg-cat-head">
                        <div>
                          <strong>
                            {cat.icon} {cat.name}
                          </strong>
                          <small>Impacto físico: {cat.physicsTarget}</small>
                        </div>
                        <span className="pg-cat-lvl-pill">Etapa {activeLvl}/2</span>
                      </div>

                      <div className="pg-tiers-row">
                        {cat.tiers.map((tier) => {
                          const isEquippedTier = activeLvl === tier.level;
                          const isUnlockedTier = tier.level <= maxUnlockedLvl;
                          // If buying a higher tier, discount what was already invested in lower tiers!
                          const alreadyPaid =
                            maxUnlockedLvl > 0 ? cat.tiers[maxUnlockedLvl]?.price || 0 : 0;
                          const netCost = isUnlockedTier ? 0 : Math.max(0, tier.price - alreadyPaid);
                          const canBuy = isOwned && cash >= netCost;

                          return (
                            <div
                              key={tier.level}
                              className={`pg-tier-box ${isEquippedTier ? 'equipped' : ''} ${isUnlockedTier ? 'unlocked' : ''}`}
                            >
                              <div className="pg-tier-top">
                                <span className="pg-tier-badge">{tier.badge}</span>
                                {isEquippedTier && <span className="pg-tier-active-dot">INSTALADO ✓</span>}
                              </div>
                              <h4>{tier.name}</h4>
                              <p>{tier.desc}</p>

                              <div className="pg-tier-action">
                                {!isOwned ? (
                                  <span className="pg-tier-locked-hint">Rescata el casco primero</span>
                                ) : isEquippedTier ? (
                                  <button type="button" className="pg-tier-btn equipped" disabled>
                                    <CheckCircle2 size={12} /> En uso
                                  </button>
                                ) : isUnlockedTier ? (
                                  <button
                                    type="button"
                                    className="pg-tier-btn equip"
                                    onClick={() => {
                                      workshopAudio.playToolSfx('torque');
                                      onBuyOrEquipUpgrade?.(spec.id, cat.id, tier.level, 0);
                                    }}
                                  >
                                    Montar ($0)
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className={`pg-tier-btn buy ${canBuy ? '' : 'disabled'}`}
                                    disabled={!canBuy}
                                    onClick={() => {
                                      if (!canBuy) return;
                                      workshopAudio.playCashRegister();
                                      onBuyOrEquipUpgrade?.(spec.id, cat.id, tier.level, netCost);
                                    }}
                                  >
                                    <Sparkles size={12} /> Instalar (${netCost})
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="pg-setup-grid">
                <div className="pg-setup-card">
                  <h4>📐 Balance de Chasis (Caída &amp; Convergencia)</h4>
                  <p className="pg-setup-lead">
                    Ajusta en el banco de alineación cómo rota el auto al soltar gas o acariciar el freno entrando al ápice:
                  </p>
                  <div className="pg-setup-options">
                    {SETUP_PRESETS.balance.map((opt) => {
                      const active = spec.setup.balance === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={!isOwned}
                          className={`pg-setup-opt ${active ? 'active' : ''}`}
                          onClick={() => {
                            workshopAudio.playToolSfx('torque');
                            onUpdateSetup?.(spec.id, 'balance', opt.id);
                          }}
                        >
                          <div className="pg-setup-opt-head">
                            <strong>{opt.label}</strong>
                            {active && <Award size={14} />}
                          </div>
                          <small>{opt.desc}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pg-setup-card">
                  <h4>⚙️ Relación Final del Diferencial (Piñón y Corona)</h4>
                  <p className="pg-setup-lead">
                    Adapta el escalonamiento de las {spec.gears.length} marchas ({spec.gearMaxKmh.map((v, i) => `${spec.gears[i]}:${v}`).join(' · ')} km/h) según la topografía:
                  </p>
                  <div className="pg-setup-options">
                    {SETUP_PRESETS.finalDrive.map((opt) => {
                      const active = spec.setup.finalDrive === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={!isOwned}
                          className={`pg-setup-opt ${active ? 'active' : ''}`}
                          onClick={() => {
                            workshopAudio.playToolSfx('ratchet');
                            onUpdateSetup?.(spec.id, 'finalDrive', opt.id);
                          }}
                        >
                          <div className="pg-setup-opt-head">
                            <strong>{opt.label}</strong>
                            {active && <Award size={14} />}
                          </div>
                          <small>{opt.desc}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
