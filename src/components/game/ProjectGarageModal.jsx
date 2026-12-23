import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Award,
  Car,
  CheckCircle2,
  Flame,
  Gauge,
  Lock,
  Palette,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import {
  FINE_TUNE_DEFAULTS,
  PROJECT_CARS,
  SETUP_PRESETS,
  UPGRADE_CATEGORIES,
  VISUAL_CATALOG,
  computeEffectiveCarSpec,
} from '../../data/projectGarageData';
import { drawCarStudioPreview, subscribeCarSpritesReady } from '../../utils/carBodyRenderer';
import { workshopAudio } from '../../utils/workshopAudio';
import DynoRoomPanel from './DynoRoomPanel';

function LiveCarStudioCanvas({
  carSpec,
  width = 104,
  height = 54,
  steerDeg = -16,
  headlightsOn = true,
  backfireAlpha = 0,
  className = '',
}) {
  const canvasRef = useRef(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    return subscribeCarSpritesReady(() => setTick((t) => t + 1));
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    drawCarStudioPreview(canvasRef.current, carSpec, {
      steerDeg,
      headlightsOn,
      backfireAlpha,
    });
  }, [carSpec, steerDeg, headlightsOn, backfireAlpha, tick]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={className}
      style={{ filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.55))' }}
    />
  );
}

const VISUAL_SECTIONS = [
  { key: 'paints', stateField: 'paintId', title: '🎨 Pintura de Carrocería (Cabina de Barniz)' },
  { key: 'rims', stateField: 'rimsId', title: '🛞 Llantas Forjadas & Clásicas' },
  { key: 'calipers', stateField: 'caliperId', title: '🛑 Cálipers de Freno Pintados' },
  { key: 'headlights', stateField: 'headlightId', title: '💡 Ópticas & Neblineros Nocturnos' },
  { key: 'exhaustAero', stateField: 'exhaustAeroId', title: '🔥 Escape Inox, Fogonazo & Kit Aero Carbono' },
];

export default function ProjectGarageModal({
  isOpen,
  onClose,
  cash = 0,
  garageState,
  defeatedRivals = [],
  mentorSprites = {},
  animeBays = {},
  onBuyCar,
  onSelectActiveCar,
  onBuyOrEquipUpgrade,
  onBuyOrEquipCharacter,
  onUpdateSetup,
  onBuyOrEquipVisual,
  onLaunchPilotTrack,
}) {
  const [inspectCarId, setInspectCarId] = useState(() => garageState?.activeCarId || 'mazda3-bp');
  const [subTab, setSubTab] = useState('upgrades'); // 'upgrades' | 'dyno' | 'setup' | 'visuals'
  const [previewFlame, setPreviewFlame] = useState(0);

  useEffect(() => {
    if (!previewFlame) return undefined;
    const id = window.setTimeout(() => setPreviewFlame(0), 480);
    return () => window.clearTimeout(id);
  }, [previewFlame]);

  if (!isOpen) return null;

  const ownedCars = garageState?.ownedCars || ['mazda3-bp'];
  const activeCarId = garageState?.activeCarId || 'mazda3-bp';
  const selectedBase = PROJECT_CARS.find((c) => c.id === inspectCarId) || PROJECT_CARS[0];
  const isOwned = ownedCars.includes(selectedBase.id);
  const isEquipped = activeCarId === selectedBase.id;
  const spec = computeEffectiveCarSpec(selectedBase.id, garageState);
  const stockSpec = computeEffectiveCarSpec(selectedBase.id, null);

  const unlockedMap = garageState?.unlockedUpgrades?.[selectedBase.id] || spec.upgrades;
  const unlockedCharacters = garageState?.unlockedCharacters?.[selectedBase.id] || ['balanced_oem'];
  const unlockedVisualKeys = garageState?.unlockedVisuals?.[selectedBase.id] || [];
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
              <Flame size={13} /> BOX PERSONAL · DYNO, TUNING FINO &amp; ESTÉTICA TUERCA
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
          {/* LEFT: 4 COLLECTIBLE PROJECT CARS WITH LIVE CUSTOM PAINT/AERO */}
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
                    <LiveCarStudioCanvas
                      carSpec={carSpec}
                      width={102}
                      height={52}
                      headlightsOn={carOwned}
                      className="pg-mini-car-svg"
                    />
                    <div className="pg-roster-copy">
                      <strong>{car.shortName}</strong>
                      <small>
                        {carSpec.powerHp} CV · {carSpec.torqueNm} Nm · {carSpec.massKg} kg
                      </small>
                    </div>
                  </div>
                </button>
              );
            })}

            <div className="pg-kenji-tip-card">
              <img src={mentorSprites.proud || mentorSprites.idle} alt="Maestro Kenji" />
              <div>
                <strong>Taller ⇄ Dyno ⇄ Duelos 1v1</strong>
                <p>
                  Prueba tus curvas de par en la Sala Dyno y derrota a los 5 Jefes Nocturnos para ganar trofeos estéticos exclusivos.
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
                      {spec.specClass} · {spec.engineCharacter.name.split(' (')[0]}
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
                          <CheckCircle2 size={15} /> Equipar Auto Activo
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
                    <small>DYNO (CV / PAR)</small>
                    <strong>
                      {spec.powerHp} CV · {spec.torqueNm} Nm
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
                    <small>PESO / REPARTO FRENO</small>
                    <strong style={{ color: '#F2B824' }}>
                      {spec.massKg} kg · {spec.setup.brakeBiasPct}% Del
                    </strong>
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

            {/* 4 SUB-TABS: UPGRADES | DYNO ROOM | FINE SETUP SLIDERS | TUERCA VISUALS */}
            <div className="pg-subtabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'upgrades'}
                className={subTab === 'upgrades' ? 'active' : ''}
                onClick={() => setSubTab('upgrades')}
              >
                <Wrench size={14} /> Preparación (5 Sistemas)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'dyno'}
                className={subTab === 'dyno' ? 'active' : ''}
                onClick={() => setSubTab('dyno')}
              >
                <Activity size={14} /> Sala Dyno &amp; Carácter Motor
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'setup'}
                className={subTab === 'setup' ? 'active' : ''}
                onClick={() => setSubTab('setup')}
              >
                <Sliders size={14} /> Puesta a Punto Fina
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subTab === 'visuals'}
                className={subTab === 'visuals' ? 'active' : ''}
                onClick={() => setSubTab('visuals')}
              >
                <Palette size={14} /> Estética, Llantas &amp; Aero
              </button>
            </div>

            {/* TAB 1: 5 MECHANICAL SYSTEMS */}
            {subTab === 'upgrades' && (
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
            )}

            {/* TAB 2: INTERACTIVE DYNO ROLLER BENCH & ENGINE CHARACTER TRADE-OFFS */}
            {subTab === 'dyno' && (
              <DynoRoomPanel
                spec={spec}
                stockSpec={stockSpec}
                isOwned={isOwned}
                cash={cash}
                unlockedCharacters={unlockedCharacters}
                onBuyOrEquipCharacter={onBuyOrEquipCharacter}
              />
            )}

            {/* TAB 3: ALIGNMENT, GEARING & 4 FINE-TUNING SLIDERS */}
            {subTab === 'setup' && (
              <div className="pg-setup-wrap">
                <div className="pg-sliders-card">
                  <div className="pg-sliders-head">
                    <div>
                      <h4>🎛️ Banco de Reglaje Fino (Telemetría Mecánica Real)</h4>
                      <p>
                        Ajusta sin costo presiones, reparto hidráulico, mapa ECU y dureza antes de encarar un descenso o duelo nocturno.
                      </p>
                    </div>
                    {isOwned && (
                      <button
                        type="button"
                        className="pg-reset-setup-btn"
                        onClick={() => {
                          workshopAudio.playToolSfx('ratchet');
                          Object.entries(FINE_TUNE_DEFAULTS).forEach(([k, v]) => {
                            onUpdateSetup?.(spec.id, k, v);
                          });
                        }}
                      >
                        <RotateCcw size={12} /> Setup Base
                      </button>
                    )}
                  </div>

                  <div className="pg-sliders-grid">
                    {/* SLIDER 1: ECU BOOST / IGNITION ADVANCE */}
                    <div className="pg-slider-box">
                      <div className="pg-slider-top">
                        <strong>⚡ Mapa ECU / Presión Boost</strong>
                        <span className="pg-slider-val">
                          {spec.setup.boostMapPct > 0 ? `+${spec.setup.boostMapPct}%` : `${spec.setup.boostMapPct}%`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-10}
                        max={15}
                        step={1}
                        disabled={!isOwned}
                        value={spec.setup.boostMapPct}
                        onChange={(e) => onUpdateSetup?.(spec.id, 'boostMapPct', Number(e.target.value))}
                      />
                      <small>
                        +Avance/Boost suma hasta +11% de par en el Dyno, pero exige más refrigeración (-{Math.round(Math.max(0, spec.setup.boostMapPct) * 1.2)} °C margen térmico).
                      </small>
                    </div>

                    {/* SLIDER 2: HYDRAULIC BRAKE BIAS */}
                    <div className="pg-slider-box">
                      <div className="pg-slider-top">
                        <strong>🛑 Reparto de Frenada (Del / Tras)</strong>
                        <span className="pg-slider-val">
                          {spec.setup.brakeBiasPct}% / {100 - spec.setup.brakeBiasPct}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={52}
                        max={68}
                        step={1}
                        disabled={!isOwned}
                        value={spec.setup.brakeBiasPct}
                        onChange={(e) => onUpdateSetup?.(spec.id, 'brakeBiasPct', Number(e.target.value))}
                      />
                      <small>
                        Hacia atrás (52–57%) ayuda a rotar la cola con trail-braking en horquillas; hacia adelante (63–68%) da máxima estabilidad frenando recto.
                      </small>
                    </div>

                    {/* SLIDER 3: TIRE PRESSURE PSI */}
                    <div className="pg-slider-box">
                      <div className="pg-slider-top">
                        <strong>🛞 Presión en Caliente (PSI)</strong>
                        <span className="pg-slider-val">{spec.setup.tirePsi} PSI</span>
                      </div>
                      <input
                        type="range"
                        min={26}
                        max={36}
                        step={1}
                        disabled={!isOwned}
                        value={spec.setup.tirePsi}
                        onChange={(e) => onUpdateSetup?.(spec.id, 'tirePsi', Number(e.target.value))}
                      />
                      <small>
                        31 PSI da la huella óptima. Más PSI afila la dirección inicial (ideal Drift); menos PSI suaviza baches pero vuelve más lenta la carcasa.
                      </small>
                    </div>

                    {/* SLIDER 4: COILOVER / DAMPER STIFFNESS */}
                    <div className="pg-slider-box">
                      <div className="pg-slider-top">
                        <strong>🔩 Dureza de Amortiguación</strong>
                        <span className="pg-slider-val">Nivel {spec.setup.suspStiffness} / 5</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        disabled={!isOwned}
                        value={spec.setup.suspStiffness}
                        onChange={(e) => onUpdateSetup?.(spec.id, 'suspStiffness', Number(e.target.value))}
                      />
                      <small>
                        Nivel 4–5 cambia de apoyo como un kart en eses rápidas; Nivel 2–3 absorbe mejor crestas y saltos de montaña sin rebotar.
                      </small>
                    </div>
                  </div>
                </div>

                <div className="pg-setup-grid">
                  <div className="pg-setup-card">
                    <h4>📐 Geometría de Alineación (Caída &amp; Convergencia)</h4>
                    <p className="pg-setup-lead">
                      Define la actitud base del eje trasero al soltar el acelerador en pleno apoyo:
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
                      Escalonamiento actual ({spec.gearMaxKmh.map((v, i) => `${spec.gears[i]}:${v}`).join(' · ')} km/h):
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
              </div>
            )}

            {/* TAB 4: TUERCA VISUAL CUSTOMIZATION (PAINTS, RIMS, CALIPERS, JDM FOGS, EXHAUST/AERO) */}
            {subTab === 'visuals' && (
              <div className="pg-visuals-wrap">
                <div className="pg-visual-stage-card">
                  <div className="pg-visual-stage-copy">
                    <span className="pg-tier-badge">VISTA PREVIA 1:1 EN PISTA Y PATIO</span>
                    <h4>Identidad Visual de tu Proyecto</h4>
                    <p>
                      Todo lo que instales aquí se ve en vivo en el Estacionamiento, en los Circuitos de Montaña, en el Dojo de Drift y en los Duelos Nocturnos 1v1.
                    </p>
                    <button
                      type="button"
                      className="pg-flame-test-btn"
                      onClick={() => {
                        workshopAudio.playExhaustPop();
                        setPreviewFlame(1);
                      }}
                    >
                      <Flame size={13} /> Probar Fogonazo &amp; Luces
                    </button>
                  </div>

                  <div className="pg-visual-stage-canvas-box">
                    <LiveCarStudioCanvas
                      carSpec={spec}
                      width={276}
                      height={128}
                      steerDeg={-22}
                      headlightsOn
                      backfireAlpha={previewFlame}
                    />
                  </div>
                </div>

                {VISUAL_SECTIONS.map((sec) => {
                  const items = VISUAL_CATALOG[sec.key] || [];
                  const currentId = spec.visuals[sec.stateField];

                  return (
                    <div key={sec.key} className="pg-visual-cat-card">
                      <h5>{sec.title}</h5>
                      <div className="pg-visual-items-grid">
                        {items.map((item) => {
                          const unlockToken = `${sec.key}:${item.id}`;
                          const bossBeaten = item.bossUnlockId
                            ? defeatedRivals.includes(item.bossUnlockId)
                            : false;
                          const isEquippedItem = currentId === item.id;
                          const isUnlockedItem =
                            (item.price === 0 && !item.bossUnlockId) ||
                            bossBeaten ||
                            unlockedVisualKeys.includes(unlockToken) ||
                            isEquippedItem;

                          const isBossOnlyLocked =
                            !isUnlockedItem && item.price === 0 && Boolean(item.bossUnlockId);
                          const netCost = isUnlockedItem ? 0 : item.price;
                          const canBuy = isOwned && !isBossOnlyLocked && cash >= netCost;

                          const swatchColor =
                            item.swatch ||
                            item.rimCol ||
                            item.color ||
                            (item.beamRgba ? `rgb(${item.beamRgba})` : null);

                          return (
                            <div
                              key={item.id}
                              className={`pg-visual-item ${isEquippedItem ? 'equipped' : ''} ${isBossOnlyLocked ? 'boss-locked' : ''}`}
                            >
                              <div className="pg-visual-item-head">
                                {swatchColor ? (
                                  <span
                                    className="pg-color-swatch"
                                    style={{
                                      background: swatchColor,
                                      borderColor: item.lipCol || 'rgba(255,255,255,0.28)',
                                    }}
                                  />
                                ) : (
                                  <span className="pg-color-swatch oem" />
                                )}
                                <div className="pg-visual-item-titles">
                                  <strong>{item.name}</strong>
                                  {item.bossLabel && (
                                    <small className={bossBeaten ? 'trophy-won' : 'trophy-hint'}>
                                      <Trophy size={10} /> {bossBeaten ? '¡Trofeo Ganado!' : item.bossLabel}
                                    </small>
                                  )}
                                </div>
                              </div>

                              <div className="pg-visual-item-act">
                                {!isOwned ? (
                                  <span className="pg-tier-locked-hint">Casco bloqueado</span>
                                ) : isEquippedItem ? (
                                  <button type="button" className="pg-tier-btn equipped" disabled>
                                    <CheckCircle2 size={12} /> Equipado
                                  </button>
                                ) : isUnlockedItem ? (
                                  <button
                                    type="button"
                                    className="pg-tier-btn equip"
                                    onClick={() => {
                                      workshopAudio.playToolSfx('ratchet');
                                      onBuyOrEquipVisual?.(spec.id, sec.key, sec.stateField, item.id, 0);
                                    }}
                                  >
                                    Equipar ($0)
                                  </button>
                                ) : isBossOnlyLocked ? (
                                  <button type="button" className="pg-tier-btn disabled" disabled>
                                    <Lock size={11} /> Solo Duelo 1v1
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className={`pg-tier-btn buy ${canBuy ? '' : 'disabled'}`}
                                    disabled={!canBuy}
                                    onClick={() => {
                                      if (!canBuy) return;
                                      workshopAudio.playCashRegister();
                                      onBuyOrEquipVisual?.(
                                        spec.id,
                                        sec.key,
                                        sec.stateField,
                                        item.id,
                                        netCost,
                                      );
                                    }}
                                  >
                                    <Sparkles size={11} /> Comprar (${netCost})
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
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
