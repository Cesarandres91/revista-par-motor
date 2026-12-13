import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cpu,
  Eye,
  GitBranch,
  Layers,
  Lightbulb,
  Search,
  ShieldCheck,
  Wrench,
  ZoomIn,
} from 'lucide-react';
import { CONNECTION_CIRCUITS, ENGINE_PARTS, SYSTEM_LAYERS } from '../data/volvoEngineBay';
import { MAZDA_MODERN_NODES } from '../data/mazdaModernBay';
import { PARTS_ATLAS } from '../data/partsAtlas';
import CutawayRedblockSVG from './illustrations/CutawayRedblockSVG';
import CoolingCircuitSVG from './illustrations/CoolingCircuitSVG';
import IgnitionSystemSVG from './illustrations/IgnitionSystemSVG';
import BrakesMacPhersonSVG from './illustrations/BrakesMacPhersonSVG';
import MazdaModernBaySVG from './illustrations/MazdaModernBaySVG';
import { TechnicalMiniSVG } from './illustrations/TechnicalMiniSVGs';
import GlossaryTerm from './GlossaryTerm';
import TorqueFluidsLab from './TorqueFluidsLab';

const SYSTEM_COLOR = Object.fromEntries(SYSTEM_LAYERS.map((s) => [s.id, s.color]));
const ATLAS_NAME = Object.fromEntries(PARTS_ATLAS.map((p) => [p.id, p.name]));

function renderTechnicalPlate(part, onOpenLightbox) {
  if (part.svgType === 'cutaway-redblock') return <CutawayRedblockSVG />;
  if (part.svgType === 'cooling-circuit') return <CoolingCircuitSVG />;
  if (part.svgType === 'ignition-system') return <IgnitionSystemSVG />;
  if (part.svgType === 'brakes-macpherson') return <BrakesMacPhersonSVG />;
  if (part.svgType === 'washer-pump') return <TechnicalMiniSVG kind="washer-pump" />;
  if (part.svgType === 'pcv-oil') return <TechnicalMiniSVG kind="pcv-oil" />;
  if (part.illustration) {
    return (
      <img
        src={part.illustration}
        alt={`Lámina técnica de ${part.name}`}
        className="plate-art zoomable-img"
        onClick={() =>
          onOpenLightbox?.({
            src: part.illustration,
            alt: part.name,
            title: `#${part.number} · ${part.name}`,
            kicker: 'Lámina técnica · PAR MOTOR',
            caption: part.illustrationCaption,
          })
        }
      />
    );
  }
  return <CutawayRedblockSVG />;
}

export default function EngineBayExplorer({ exploredIds, onExplorePart, onOpenAtlasPart, onOpenLightbox }) {
  const [bayMode, setBayMode] = useState('volvo'); // 'volvo' | 'mazda'
  const [mazdaView, setMazdaView] = useState('photo'); // 'photo' | 'svg'
  const [selectedId, setSelectedId] = useState(ENGINE_PARTS[0].id);
  const [selectedMazdaId, setSelectedMazdaId] = useState(MAZDA_MODERN_NODES[0].id);
  const [activeLayer, setActiveLayer] = useState('all');
  const [xrayMode, setXrayMode] = useState(false);
  const [visualMode, setVisualMode] = useState('schematic'); // 'schematic' | 'real'
  const [evoTab, setEvoTab] = useState('volvo');
  const [engExpanded, setEngExpanded] = useState(false);

  const partMap = useMemo(() => Object.fromEntries(ENGINE_PARTS.map((p) => [p.id, p])), []);
  const selectedPart = partMap[selectedId] || ENGINE_PARTS[0];
  const selectedMazda = MAZDA_MODERN_NODES.find((m) => m.id === selectedMazdaId) || MAZDA_MODERN_NODES[0];

  const handleSelect = (partId) => {
    setSelectedId(partId);
    onExplorePart(partId);
  };

  const selectedIndex = ENGINE_PARTS.findIndex((p) => p.id === selectedPart.id);
  const handleStep = (delta) => {
    if (bayMode === 'mazda') {
      const mIdx = MAZDA_MODERN_NODES.findIndex((m) => m.id === selectedMazda.id);
      const nextM = MAZDA_MODERN_NODES[(mIdx + delta + MAZDA_MODERN_NODES.length) % MAZDA_MODERN_NODES.length];
      setSelectedMazdaId(nextM.id);
      return;
    }
    const nextIdx = (selectedIndex + delta + ENGINE_PARTS.length) % ENGINE_PARTS.length;
    const nextPart = ENGINE_PARTS[nextIdx];
    if (activeLayer !== 'all' && nextPart.system !== activeLayer) setActiveLayer('all');
    handleSelect(nextPart.id);
  };

  const visibleCircuits = useMemo(() => {
    return CONNECTION_CIRCUITS.filter((link) => {
      const touchesSelected = link.from === selectedPart.id || link.to === selectedPart.id;
      if (xrayMode) return activeLayer === 'all' || link.system === activeLayer || touchesSelected;
      return touchesSelected;
    });
  }, [selectedPart.id, xrayMode, activeLayer]);

  // Exact clamped pan-zoom centering (x%, y%) inside 4:3 frame with reticle locked on target
  const zoomScale = 2.15;
  const rawTx = 50 - zoomScale * selectedPart.x;
  const rawTy = 50 - zoomScale * selectedPart.y;
  const clampedTx = Math.max(100 - 100 * zoomScale, Math.min(0, rawTx));
  const clampedTy = Math.max(100 - 100 * zoomScale, Math.min(0, rawTy));
  const cropStyle = {
    transformOrigin: '0% 0%',
    transform: `translate(${clampedTx}%, ${clampedTy}%) scale(${zoomScale})`,
  };
  const reticleStyle = {
    left: `${clampedTx + zoomScale * selectedPart.x}%`,
    top: `${clampedTy + zoomScale * selectedPart.y}%`,
  };

  const mediaBadgeLabel =
    selectedPart.mediaType === 'real-photo'
      ? 'FOTO REAL DE LA PIEZA'
      : 'DETALLE REAL EN VOLVO 245 (FOTO PROPIA)';

  return (
    <section id="vano-motor" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <Layers size={14} /> Pliego Central Interactivo · Capó Clásico ↔ Capó Moderno
        </span>
        <span className="folio-num">Pág. 01 — Volvo 245 (1978) y Mazda 3 (2026)</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          El vano motor <em>pieza por pieza</em>
        </h2>
        <p className="sec-deck">
          Alterna entre el <strong>Volvo 245 clásico</strong> (donde la <GlossaryTerm id="culata">culata</GlossaryTerm>, el carburador y el <GlossaryTerm id="servofreno">servofreno</GlossaryTerm> están a la vista) y el <strong>Mazda 3 Core 2.0 moderno</strong> (con tapa acústica, ECU, sensor MAF y riel GDI).
        </p>
      </div>

      {/* VEHICLE SWITCHER: VOLVO 245 <-> MAZDA 3 MODERN BAY */}
      <div className="bay-switch-banner">
        <div className="segmented-bar" style={{ maxWidth: 740 }}>
          <button type="button" className={`seg-btn ${bayMode === 'volvo' ? 'active' : ''}`} onClick={() => setBayMode('volvo')}>
            1. Volvo 245 Clásico (15 pines · Foto real)
          </button>
          <button type="button" className={`seg-btn ${bayMode === 'mazda' ? 'active' : ''}`} onClick={() => setBayMode('mazda')}>
            2. Mazda 3 Core 2.0 2026 (10 pines · Foto real)
          </button>
        </div>
        <span className="orientation-note">
          Convención vista frontal: <strong>Izq. imagen = lado derecho (acompañante)</strong> · <strong>Der. imagen = lado izquierdo (conductor)</strong>
        </span>
      </div>

      {bayMode === 'volvo' ? (
        <>
          <div className="explorer-toolbar">
            <div className="filter-pills" role="tablist" aria-label="Filtrar por sistema mecánico">
              {SYSTEM_LAYERS.map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  role="tab"
                  aria-selected={activeLayer === layer.id}
                  className={`filter-pill ${activeLayer === layer.id ? 'active' : ''}`}
                  onClick={() => setActiveLayer(layer.id)}
                >
                  <span className="dot" style={{ background: layer.color }} />
                  {layer.label}
                </button>
              ))}
            </div>

            <div className="explorer-toggles">
              <button type="button" className={`toggle-chip ${xrayMode ? 'active' : ''}`} onClick={() => setXrayMode((v) => !v)}>
                <GitBranch size={14} />
                {xrayMode ? 'Red completa: Activa' : 'Ver red completa'}
              </button>
            </div>
          </div>

          <div className="explorer-grid">
            {/* LEFT COLUMN: VOLVO 245 REAL ENGINE BAY STAGE */}
            <div className="engine-stage-card">
              <div className={`engine-stage-wrap ${xrayMode ? 'xray' : ''}`}>
                <img
                  src="/media/volvo-motor.jpg"
                  alt="Vano motor real de Volvo 245 con 15 componentes mecánicos interactivos"
                  className="engine-stage-img"
                />
                {onOpenLightbox && (
                  <button
                    type="button"
                    className="photo-zoom-trigger"
                    onClick={() =>
                      onOpenLightbox({
                        src: '/media/volvo-motor.jpg',
                        alt: 'Vano motor real de Volvo 245 (Redblock B21)',
                        title: 'Volvo 245 · Vano Motor Redblock (Foto propia)',
                        kicker: 'Fotografía real · Garaje Escuela PAR MOTOR',
                        caption:
                          'Disposición longitudinal RWD al desnudo: bloque Redblock inclinado, carburador Zenith-Stromberg con caja de filtro desmontada, distribuidor, servofreno y vaso de expansión.',
                      })
                    }
                  >
                    <ZoomIn size={13} /> Ampliar
                  </button>
                )}

                <svg className="connections-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  {visibleCircuits.map((link) => {
                    const a = partMap[link.from];
                    const b = partMap[link.to];
                    if (!a || !b) return null;
                    const isDirect = link.from === selectedPart.id || link.to === selectedPart.id;
                    const mx = (a.x + b.x) / 2;
                    const my = (a.y + b.y) / 2 - 4;
                    const color = SYSTEM_COLOR[link.system] || '#D9381E';
                    return (
                      <path
                        key={`${link.from}-${link.to}`}
                        d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                        stroke={color}
                        className={`flow-line ${isDirect ? 'highlight' : 'muted'}`}
                      />
                    );
                  })}
                </svg>

                {ENGINE_PARTS.map((part) => {
                  const isSelected = part.id === selectedPart.id;
                  const isConnected = selectedPart.connections.includes(part.id);
                  const inFilter = activeLayer === 'all' || part.system === activeLayer;
                  const isDimmed = !inFilter && !isSelected && !isConnected;
                  const isExplored = exploredIds.has(part.id);
                  const pinColor = SYSTEM_COLOR[part.system] || '#D9381E';

                  return (
                    <button
                      key={part.id}
                      type="button"
                      aria-label={`Pieza ${part.number}: ${part.name}`}
                      aria-pressed={isSelected}
                      className={[
                        'hotspot-pin',
                        isSelected ? 'selected' : '',
                        isConnected ? 'connected' : '',
                        isDimmed ? 'dimmed' : '',
                        isExplored ? 'explored' : '',
                      ].join(' ')}
                      style={{ left: `${part.x}%`, top: `${part.y}%`, backgroundColor: pinColor, color: '#FFFDF9' }}
                      onClick={() => handleSelect(part.id)}
                    >
                      {part.number}
                      {isExplored && <span className="pin-check" aria-hidden="true" />}
                      <span className={`hotspot-tooltip ${part.x < 22 ? 'align-left' : part.x > 78 ? 'align-right' : ''}`}>
                        {part.number}. {part.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Mobile-friendly selected-pin readout bar */}
              <div className="stage-selected-banner">
                <strong>
                  #{selectedPart.number} · {selectedPart.name}
                </strong>
                <span>Nota real: caja del filtro de aire desmontada para mostrar el carburador</span>
              </div>

              <div className="stage-footer">
                <div className="stage-tour-controls">
                  <button type="button" className="tour-btn" onClick={() => handleStep(-1)}>
                    <ChevronLeft size={14} /> Anterior
                  </button>
                  <button type="button" className="tour-btn" onClick={() => handleStep(1)}>
                    Siguiente ({selectedPart.number}/{ENGINE_PARTS.length}) <ChevronRight size={14} />
                  </button>
                </div>

                <div className="stage-legend">
                  {SYSTEM_LAYERS.filter((l) => l.id !== 'all').map((layer) => (
                    <span key={layer.id} className="legend-item">
                      <span className="legend-dot" style={{ background: layer.color }} />
                      {layer.shortLabel}
                    </span>
                  ))}
                </div>
              </div>

              <div className="part-mini-strip" aria-label="Índice táctil de las 15 piezas del Volvo">
                {ENGINE_PARTS.map((part) => {
                  const inFilter = activeLayer === 'all' || part.system === activeLayer;
                  const isSelected = part.id === selectedPart.id;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      className={`part-mini-btn ${isSelected ? 'active' : ''} ${!inFilter && !isSelected ? 'dimmed' : ''}`}
                      onClick={() => handleSelect(part.id)}
                    >
                      <span className="part-mini-num" style={{ backgroundColor: SYSTEM_COLOR[part.system] || '#D9381E' }}>
                        {part.number}
                      </span>
                      <span>{part.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT COLUMN: EDITORIAL PART DOSSIER WITH STRICT mediaType HONESTY */}
            <article className="dossier-card" aria-live="polite">
              <header className="dossier-head">
                <div className="dossier-meta">
                  <span className="system-badge" style={{ backgroundColor: SYSTEM_COLOR[selectedPart.system] || '#D9381E' }}>
                    {SYSTEM_LAYERS.find((s) => s.id === selectedPart.system)?.label}
                  </span>
                  <span className="dossier-num">
                    FICHA {String(selectedPart.number).padStart(2, '0')} / {ENGINE_PARTS.length}
                  </span>
                </div>
                <h3 className="dossier-title">{selectedPart.name}</h3>
                <p className="dossier-eng">{selectedPart.englishName}</p>
                <p className="dossier-tagline">“{selectedPart.tagline}”</p>
              </header>

              <div className="dossier-visual-box">
                <div className="visual-mode-tabs">
                  <button
                    type="button"
                    className={`visual-tab-btn ${visualMode === 'schematic' ? 'active' : ''}`}
                    onClick={() => setVisualMode('schematic')}
                  >
                    <Eye size={13} /> Esquema técnico
                  </button>
                  <button
                    type="button"
                    className={`visual-tab-btn ${visualMode === 'real' ? 'active' : ''}`}
                    onClick={() => setVisualMode('real')}
                  >
                    <Camera size={13} />{' '}
                    {selectedPart.mediaType === 'real-photo' ? 'Foto real de pieza' : 'Detalle en Volvo 245'}
                  </button>
                </div>

                {visualMode === 'schematic' ? (
                  <div className="dossier-plate">
                    {renderTechnicalPlate(selectedPart, onOpenLightbox)}
                    <span className="real-photo-ribbon">ESQUEMA TÉCNICO ANATÓMICO</span>
                    {selectedPart.illustration && onOpenLightbox && (
                      <button
                        type="button"
                        className="photo-zoom-trigger"
                        onClick={() =>
                          onOpenLightbox({
                            src: selectedPart.illustration,
                            alt: selectedPart.name,
                            title: `#${selectedPart.number} · ${selectedPart.name}`,
                            kicker: 'Lámina técnica · PAR MOTOR',
                            caption: selectedPart.illustrationCaption,
                          })
                        }
                      >
                        <ZoomIn size={13} /> 2×
                      </button>
                    )}
                  </div>
                ) : selectedPart.mediaType === 'real-photo' ? (
                  <div className={`dossier-plate-real ${selectedPart.studioMat ? 'studio-mat' : ''}`}>
                    <img
                      src={selectedPart.realPhoto}
                      alt={`Fotografía real de ${selectedPart.name}`}
                      className="zoomable-img"
                      onClick={() =>
                        onOpenLightbox?.({
                          src: selectedPart.realPhoto,
                          alt: selectedPart.name,
                          title: `#${selectedPart.number} · ${selectedPart.name}`,
                          kicker: selectedPart.englishName,
                          caption: selectedPart.realPhotoCaption,
                          studioMat: selectedPart.studioMat || selectedPart.id === 'servofreno',
                        })
                      }
                    />
                    <span className="real-photo-ribbon">{mediaBadgeLabel}</span>
                    {onOpenLightbox && (
                      <button
                        type="button"
                        className="photo-zoom-trigger"
                        onClick={() =>
                          onOpenLightbox({
                            src: selectedPart.realPhoto,
                            alt: selectedPart.name,
                            title: `#${selectedPart.number} · ${selectedPart.name}`,
                            kicker: selectedPart.englishName,
                            caption: selectedPart.realPhotoCaption,
                            studioMat: selectedPart.studioMat || selectedPart.id === 'servofreno',
                          })
                        }
                      >
                        <ZoomIn size={13} /> 2×
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="dossier-plate-zoom">
                    <img src="/media/volvo-motor.jpg" alt={`Detalle real de ${selectedPart.name} en Volvo 245`} style={cropStyle} />
                    <div className="zoom-reticle" style={reticleStyle} aria-hidden="true" />
                    <span className="real-photo-ribbon">{mediaBadgeLabel}</span>
                  </div>
                )}

                <p className="dossier-plate-caption">
                  {visualMode === 'schematic' ? selectedPart.illustrationCaption : selectedPart.realPhotoCaption}
                </p>
              </div>

              <div className="dossier-body">
                {onOpenAtlasPart && selectedPart.atlasLinks?.length > 0 && (
                  <div>
                    <h4 className="dossier-block-label">
                      <Search size={13} /> Piezas conectadas en el Atlas (fotos y esquemas)
                    </h4>
                    <div className="connected-chips">
                      {selectedPart.atlasLinks.map((aid) => (
                        <button key={aid} type="button" className="connected-chip atlas-jump-chip" onClick={() => onOpenAtlasPart(aid)}>
                          <Camera size={12} />
                          {ATLAS_NAME[aid] || aid}
                          <ArrowRight size={12} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="dossier-block-label">¿Qué hace exactamente?</h4>
                  <p className="dossier-text">{selectedPart.whatItDoes}</p>
                </div>

                <div className="analogy-callout">
                  <strong
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontFamily: 'var(--f-mono)',
                      fontSize: '0.7rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      marginRight: 6,
                    }}
                  >
                    <Lightbulb size={13} /> Analogía:
                  </strong>
                  {selectedPart.analogy}
                </div>

                <div>
                  <h4 className="dossier-block-label">
                    <GitBranch size={13} /> Flujo y conexiones físicas
                  </h4>
                  <div className="flow-io-grid" style={{ marginBottom: 10 }}>
                    <div className="flow-io-box">
                      <strong>Recibe (Entrada)</strong>
                      {selectedPart.flowIn}
                    </div>
                    <div className="flow-io-box">
                      <strong>Entrega (Salida)</strong>
                      {selectedPart.flowOut}
                    </div>
                  </div>
                  <div className="connected-chips">
                    {selectedPart.connections.map((connId) => {
                      const target = partMap[connId];
                      if (!target) return null;
                      return (
                        <button key={connId} type="button" className="connected-chip" onClick={() => handleSelect(target.id)}>
                          <span>#{target.number}</span>
                          {target.name}
                          <ArrowRight size={12} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="dossier-block-label">
                    <AlertTriangle size={13} /> En el taller: ¿qué pasa si falla?
                  </h4>
                  <ul className="symptom-list">
                    {selectedPart.symptoms.map((sym, i) => (
                      <li key={i}>{sym}</li>
                    ))}
                  </ul>
                </div>

                {/* Collapsible Engineering Deep Dive (keeps novices uncluttered & delights enthusiasts!) */}
                <div className="eng-accordion">
                  <button type="button" className="eng-accordion-btn" onClick={() => setEngExpanded((v) => !v)}>
                    <span>
                      <Wrench size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                      Profundizar: Física e Ingeniería de taller
                    </span>
                    {engExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  {engExpanded && <div className="eng-accordion-body">{selectedPart.engineeringNote}</div>}
                </div>

                <div>
                  <h4 className="dossier-block-label">
                    <Cpu size={13} /> Puente evolutivo: Clásico → Moderno → Robot
                  </h4>
                  <div className="evo-tabs">
                    <div className="evo-tab-bar">
                      <button type="button" className={`evo-tab-btn ${evoTab === 'volvo' ? 'active' : ''}`} onClick={() => setEvoTab('volvo')}>
                        Volvo 245
                      </button>
                      <button type="button" className={`evo-tab-btn ${evoTab === 'mazda' ? 'active' : ''}`} onClick={() => setEvoTab('mazda')}>
                        Mazda 3 2026
                      </button>
                      <button type="button" className={`evo-tab-btn ${evoTab === 'robot' ? 'active' : ''}`} onClick={() => setEvoTab('robot')}>
                        Robótica
                      </button>
                    </div>
                    <div className="evo-tab-content">{selectedPart.evolution[evoTab]}</div>
                  </div>
                </div>

                <div className="specs-grid">
                  {selectedPart.specs.map((spec) => (
                    <div key={spec.label} className="spec-cell">
                      <small>{spec.label}</small>
                      <strong>{spec.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </>
      ) : (
        /* ==================== MAZDA 3 CORE 2.0 (2026) MODERN ENGINE BAY ==================== */
        <div className="explorer-grid">
          <div className="engine-stage-card">
            <div className="stage-top-bar">
              <span>
                {mazdaView === 'photo'
                  ? 'FOTOGRAFÍA REAL · MAZDA SKYACTIV-G 2.0 (PE-VPS · WIKIMEDIA CC BY 4.0)'
                  : 'ESQUEMA TÉCNICO · CAPÓ MODERNO TRANSVERSAL'}
              </span>
              <div className="stage-top-toggle">
                <button
                  type="button"
                  className={mazdaView === 'photo' ? 'active' : ''}
                  onClick={() => setMazdaView('photo')}
                >
                  Foto real
                </button>
                <button
                  type="button"
                  className={mazdaView === 'svg' ? 'active' : ''}
                  onClick={() => setMazdaView('svg')}
                >
                  Esquema
                </button>
              </div>
            </div>
            <div className="engine-stage-wrap">
              {mazdaView === 'photo' ? (
                <>
                  <img
                    src="/media/mazda-motor.jpg"
                    alt="Fotografía real cenital del vano motor Mazda 2.0 Skyactiv-G transversal con 10 componentes interactivos"
                    className="engine-stage-img"
                  />
                  {onOpenLightbox && (
                    <button
                      type="button"
                      className="photo-zoom-trigger"
                      onClick={() =>
                        onOpenLightbox({
                          src: '/media/mazda-motor.jpg',
                          alt: 'Vano motor real Mazda Skyactiv-G 2.0',
                          title: 'Mazda 3 · Motor Skyactiv-G 2.0 (PE-VPS)',
                          kicker: 'Fotografía real · Wikimedia Commons (CC BY 4.0)',
                          caption:
                            'Disposición transversal moderna: tapa acústica Skyactiv-G, varilla amarilla, tapa azul limpiaparabrisas, depósito refrigerante frontal, filtro + MAF, ECU, batería y caja de fusibles.',
                        })
                      }
                    >
                      <ZoomIn size={13} /> Ampliar
                    </button>
                  )}
                </>
              ) : (
                <MazdaModernBaySVG className="engine-stage-img" />
              )}
              {MAZDA_MODERN_NODES.map((node) => {
                const isSelected = node.id === selectedMazda.id;
                const pinColor = node.safeToTouch ? '#1D7A4C' : SYSTEM_COLOR[node.system] || '#D9381E';
                const px = mazdaView === 'photo' && node.photoX != null ? node.photoX : node.x;
                const py = mazdaView === 'photo' && node.photoY != null ? node.photoY : node.y;
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-label={`Mazda 3 Pieza ${node.number}: ${node.name}`}
                    aria-pressed={isSelected}
                    className={`hotspot-pin ${isSelected ? 'selected' : ''}`}
                    style={{ left: `${px}%`, top: `${py}%`, backgroundColor: pinColor, color: '#FFFDF9' }}
                    onClick={() => setSelectedMazdaId(node.id)}
                  >
                    {node.number}
                    <span className={`hotspot-tooltip ${px < 22 ? 'align-left' : px > 78 ? 'align-right' : ''}`}>
                      {node.number}. {node.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="stage-selected-banner">
              <strong>
                #{selectedMazda.number} · {selectedMazda.name}
              </strong>
              <span>{selectedMazda.safeToTouch ? '✓ Seguro revisar en frío' : '⚠ Zona técnica / alta presión o electrónica'}</span>
            </div>

            <div className="stage-footer">
              <div className="stage-tour-controls">
                <button type="button" className="tour-btn" onClick={() => handleStep(-1)}>
                  <ChevronLeft size={14} /> Anterior
                </button>
                <button type="button" className="tour-btn" onClick={() => handleStep(1)}>
                  Siguiente ({selectedMazda.number}/{MAZDA_MODERN_NODES.length}) <ChevronRight size={14} />
                </button>
              </div>
              <div className="stage-legend">
                <span className="legend-item">
                  <span className="legend-dot" style={{ background: '#1D7A4C' }} /> Revisión segura en frío
                </span>
                <span className="legend-item">
                  <span className="legend-dot" style={{ background: '#D9381E' }} /> Electrónica / Alta presión GDI
                </span>
              </div>
            </div>

            <div className="part-mini-strip">
              {MAZDA_MODERN_NODES.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  className={`part-mini-btn ${node.id === selectedMazda.id ? 'active' : ''}`}
                  onClick={() => setSelectedMazdaId(node.id)}
                >
                  <span
                    className="part-mini-num"
                    style={{ backgroundColor: node.safeToTouch ? '#1D7A4C' : SYSTEM_COLOR[node.system] || '#D9381E' }}
                  >
                    {node.number}
                  </span>
                  <span>{node.name}</span>
                </button>
              ))}
            </div>
          </div>

          <article className="dossier-card" aria-live="polite">
            <header className="dossier-head">
              <div className="dossier-meta">
                <span className="system-badge" style={{ backgroundColor: selectedMazda.safeToTouch ? '#1D7A4C' : '#D9381E' }}>
                  {selectedMazda.safeToTouch ? 'Revisión segura en frío' : 'Arquitectura Mecatrónica 2026'}
                </span>
                <span className="dossier-num">MAZDA 3 · {String(selectedMazda.number).padStart(2, '0')} / 10</span>
              </div>
              <h3 className="dossier-title">{selectedMazda.name}</h3>
              <p className="dossier-eng">{selectedMazda.englishName}</p>
            </header>

            <div className="dossier-body">
              <div>
                <h4 className="dossier-block-label">Qué cambió frente a un clásico</h4>
                <p className="dossier-text">{selectedMazda.whatItDoes}</p>
              </div>

              <div className="analogy-callout">
                <strong>Analogía:</strong> {selectedMazda.analogy}
              </div>

              <div className="phase-explain-box" style={{ borderLeftColor: selectedMazda.safeToTouch ? '#1D7A4C' : '#D9381E' }}>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <ShieldCheck size={14} /> Seguridad y rutina en casa
                </strong>
                <p>{selectedMazda.checkInCold}</p>
              </div>

              <div>
                <h4 className="dossier-block-label">
                  <AlertTriangle size={13} /> Síntoma típico / Diagnóstico OBD-II
                </h4>
                <p className="dossier-text">{selectedMazda.symptom}</p>
              </div>

              <div className="connected-chips">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setBayMode('volvo');
                    handleSelect(selectedMazda.volvoEquivId);
                  }}
                >
                  Comparar con equivalente en Volvo 245 <ArrowRight size={13} />
                </button>
                {onOpenAtlasPart && selectedMazda.atlasId && (
                  <button type="button" className="btn-primary" onClick={() => onOpenAtlasPart(selectedMazda.atlasId)}>
                    <Search size={13} /> Abrir en el Atlas
                  </button>
                )}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* Closing Manual of Pliego 01: Par Motor Formula, Torque Wrench & Incompatible Fluids */}
      <TorqueFluidsLab />
    </section>
  );
}
