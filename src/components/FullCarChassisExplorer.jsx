import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Disc,
  GitBranch,
  Search,
} from 'lucide-react';
import { CHASSIS_LAYERS, CHASSIS_LINKS, CHASSIS_NODES, TIRE_PRESETS } from '../data/fullChassis';

const LAYER_COLOR = Object.fromEntries(CHASSIS_LAYERS.map((l) => [l.id, l.color]));

export default function FullCarChassisExplorer({ onOpenAtlasPart }) {
  const [selectedId, setSelectedId] = useState(CHASSIS_NODES[3].id); // Start on Clutch/Flywheel -> Transmission!
  const [activeLayer, setActiveLayer] = useState('all');
  const [showAllLinks, setShowAllLinks] = useState(true);

  // Interactive Tire & Wheel Decoder state
  const [width, setWidth] = useState(185);
  const [aspect, setAspect] = useState(70);
  const [rim, setRim] = useState(14);
  const [activePreset, setActivePreset] = useState('volvo-240');

  const nodeMap = useMemo(() => Object.fromEntries(CHASSIS_NODES.map((n) => [n.id, n])), []);
  const selected = nodeMap[selectedId] || CHASSIS_NODES[0];
  const selectedIdx = CHASSIS_NODES.findIndex((n) => n.id === selected.id);

  const visibleLinks = useMemo(() => {
    return CHASSIS_LINKS.filter((link) => {
      const touches = link.from === selected.id || link.to === selected.id;
      if (showAllLinks) {
        return activeLayer === 'all' || link.layer === activeLayer || touches;
      }
      return touches;
    });
  }, [selected.id, activeLayer, showAllLinks]);

  const handleStep = (delta) => {
    const next = CHASSIS_NODES[(selectedIdx + delta + CHASSIS_NODES.length) % CHASSIS_NODES.length];
    if (activeLayer !== 'all' && next.layer !== activeLayer) setActiveLayer('all');
    setSelectedId(next.id);
  };

  const applyPreset = (p) => {
    setActivePreset(p.id);
    setWidth(p.width);
    setAspect(p.aspect);
    setRim(p.rim);
  };

  // Real Tire Geometry Calculations
  const sidewallMm = Math.round((width * aspect) / 100);
  const rimMm = Math.round(rim * 25.4);
  const overallDiameterMm = rimMm + 2 * sidewallMm;
  const circumferenceM = ((overallDiameterMm * Math.PI) / 1000).toFixed(2);
  const comfortScore = Math.min(100, Math.max(20, Math.round((sidewallMm / 145) * 100)));
  const cornerGripScore = Math.min(100, Math.max(25, Math.round(((width - 155) / 100) * 55 + ((80 - aspect) / 45) * 45)));

  // SVG radii normalized so max diameter (~740mm) fits nicely inside 240x240
  const scalePx = 0.27;
  const outerR = Math.min(104, (overallDiameterMm / 2) * scalePx);
  const rimR = Math.max(36, (rimMm / 2) * scalePx);
  const presetMeta = TIRE_PRESETS.find((p) => p.id === activePreset);

  return (
    <section id="chasis-completo" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <Compass size={14} /> Pliego Interactivo Nº 02 · De Parachoques a Parachoques
        </span>
        <span className="folio-num">Pág. 02B — Transmisión, Dirección, Frenos y Ruedas</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          Bajo el piso y <em>en las ruedas</em>
        </h2>
        <p className="sec-deck">
          El motor solo genera giro. Aquí ves a través de la carrocería completa del Volvo 245 cómo esa fuerza viaja por el embrague, caja, cardán y diferencial hasta las ruedas traseras, mientras la dirección, suspensión y frenos controlan cada curva.
        </p>
      </div>

      <div className="explorer-toolbar">
        <div className="filter-pills" role="tablist" aria-label="Capas del chasis completo">
          {CHASSIS_LAYERS.map((layer) => (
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
          <button
            type="button"
            className={`toggle-chip ${showAllLinks ? 'active' : ''}`}
            onClick={() => setShowAllLinks((v) => !v)}
          >
            <GitBranch size={14} />
            {showAllLinks ? 'Conexiones: Visibles' : 'Solo pieza activa'}
          </button>
        </div>
      </div>

      <div className="explorer-grid">
        {/* LEFT: FULL VOLVO 245 X-RAY STAGE */}
        <div className="engine-stage-card">
          <div className="chassis-stage-wrap">
            <img
              src="/illustrations/volvo-245-xray-chassis.jpg"
              alt="Corte rayos X completo de Volvo 245 mostrando motor, transmisión, cardán, diferencial, dirección, suspensión y frenos"
              className="chassis-stage-img"
            />

            <svg className="connections-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {visibleLinks.map((link) => {
                const a = nodeMap[link.from];
                const b = nodeMap[link.to];
                if (!a || !b) return null;
                const isDirect = link.from === selected.id || link.to === selected.id;
                const color = LAYER_COLOR[link.layer] || '#D9381E';
                return (
                  <line
                    key={`${link.from}-${link.to}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={color}
                    className={`flow-line ${isDirect ? 'highlight' : 'muted'}`}
                  />
                );
              })}
            </svg>

            {CHASSIS_NODES.map((node) => {
              const isSelected = node.id === selected.id;
              const isConnected = selected.connections.includes(node.id);
              const inFilter = activeLayer === 'all' || node.layer === activeLayer;
              const isDimmed = !inFilter && !isSelected && !isConnected;
              const pinColor = LAYER_COLOR[node.layer] || '#D9381E';

              return (
                <button
                  key={node.id}
                  type="button"
                  aria-label={`Componente ${node.number}: ${node.name}`}
                  aria-pressed={isSelected}
                  className={[
                    'hotspot-pin',
                    isSelected ? 'selected' : '',
                    isConnected ? 'connected' : '',
                    isDimmed ? 'dimmed' : '',
                  ].join(' ')}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    backgroundColor: pinColor,
                    color: '#FFFDF9',
                  }}
                  onClick={() => setSelectedId(node.id)}
                >
                  {node.number}
                  <span className="hotspot-tooltip">
                    {node.number}. {node.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="stage-footer">
            <div className="stage-tour-controls">
              <button type="button" className="tour-btn" onClick={() => handleStep(-1)}>
                <ChevronLeft size={14} /> Anterior
              </button>
              <button type="button" className="tour-btn" onClick={() => handleStep(1)}>
                Siguiente ({selected.number}/{CHASSIS_NODES.length}) <ChevronRight size={14} />
              </button>
            </div>

            <div className="stage-legend">
              {CHASSIS_LAYERS.filter((l) => l.id !== 'all').map((layer) => (
                <span key={layer.id} className="legend-item">
                  <span className="legend-dot" style={{ background: layer.color }} />
                  {layer.shortLabel}
                </span>
              ))}
            </div>
          </div>

          <div className="part-mini-strip" aria-label="Índice rápido de componentes del chasis">
            {CHASSIS_NODES.map((node) => {
              const inFilter = activeLayer === 'all' || node.layer === activeLayer;
              const isSelected = node.id === selected.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  className={`part-mini-btn ${isSelected ? 'active' : ''} ${!inFilter && !isSelected ? 'dimmed' : ''}`}
                  onClick={() => setSelectedId(node.id)}
                >
                  <span
                    className="part-mini-num"
                    style={{ backgroundColor: LAYER_COLOR[node.layer] || '#D9381E' }}
                  >
                    {node.number}
                  </span>
                  <span>{node.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT: SELECTED CHASSIS COMPONENT DOSSIER WITH REAL PHOTO */}
        <article className="dossier-card" aria-live="polite">
          <header className="dossier-head">
            <div className="dossier-meta">
              <span
                className="system-badge"
                style={{ backgroundColor: LAYER_COLOR[selected.layer] || '#D9381E' }}
              >
                {CHASSIS_LAYERS.find((l) => l.id === selected.layer)?.label}
              </span>
              <span className="dossier-num">
                CHASIS {String(selected.number).padStart(2, '0')} / {CHASSIS_NODES.length}
              </span>
            </div>
            <h3 className="dossier-title">{selected.name}</h3>
          </header>

          <div className="real-photo-frame">
            <img src={selected.photo} alt={`Fotografía real de ${selected.name}`} />
            <span className="real-photo-ribbon">FOTO REAL DE LA PIEZA</span>
          </div>

          <div className="dossier-body">
            <div>
              <h4 className="dossier-block-label">¿Qué hace en el auto?</h4>
              <p className="dossier-text">{selected.summary}</p>
            </div>

            <div>
              <h4 className="dossier-block-label">
                <GitBranch size={13} /> Cómo se conecta físicamente
              </h4>
              <p className="dossier-text" style={{ marginBottom: 10 }}>
                {selected.howItConnects}
              </p>
              <div className="connected-chips">
                {selected.connections.map((cid) => {
                  const target = nodeMap[cid];
                  if (!target) return null;
                  return (
                    <button
                      key={cid}
                      type="button"
                      className="connected-chip"
                      onClick={() => setSelectedId(target.id)}
                    >
                      <span>#{target.number}</span>
                      {target.name}
                      <ArrowRight size={12} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="analogy-callout">{selected.deepDive}</div>

            {selected.atlasId && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => onOpenAtlasPart(selected.atlasId)}
              >
                <Search size={14} />
                Ver fotografía ampliada y despiece en el Atlas
              </button>
            )}
          </div>
        </article>
      </div>

      {/* INTERACTIVE TIRE & WHEEL RIM DECODER */}
      <div className="tire-decoder-card">
        <div className="tire-decoder-head">
          <div>
            <span className="dossier-block-label">
              <Disc size={13} /> Laboratorio de Ruedas, Llantas y Neumáticos
            </span>
            <h3>Decodificador interactivo de llanta y neumático</h3>
            <p className="dossier-text">
              ¿Qué significa realmente un código como <strong>205/60 R16</strong>? Mueve los controles o elige un auto para ver cómo cambian la altura de goma, el tamaño de la llanta metálica (rin), la suavidad en baches y la precisión al tomar curvas.
            </p>
          </div>
          <div className="tire-code-readout" aria-live="polite">
            <span className="tc-width" title="Ancho de pisada en milímetros">{width}</span>
            <span className="tc-sep">/</span>
            <span className="tc-aspect" title="Perfil: altura del flanco como % del ancho">{aspect}</span>
            <span className="tc-sep"> R</span>
            <span className="tc-rim" title="Diámetro de la llanta (rin) en pulgadas">{rim}</span>
          </div>
        </div>

        <div className="tire-decoder-grid">
          {/* Dynamic Technical SVG Wheel & Cross Section */}
          <div className="tire-svg-stage">
            <svg viewBox="0 0 420 240" width="100%" aria-label="Diagrama proporcional de neumático y llanta">
              {/* Side Profile of Tire + Rim */}
              <g transform="translate(125, 120)">
                {/* Tire rubber outer */}
                <circle r={outerR} fill="#1E2128" stroke="#454B57" strokeWidth="2.5" />
                {/* Sidewall highlight ring */}
                <circle r={outerR - 6} fill="none" stroke="#313640" strokeWidth="1.2" strokeDasharray="4 3" />
                {/* Alloy Rim */}
                <circle r={rimR} fill="#CFD5DF" stroke="#6E7785" strokeWidth="2.5" />
                <circle r={rimR - 7} fill="#252A33" stroke="#99A2B2" strokeWidth="1.5" />
                {/* 10 classic Corona-style spokes */}
                {Array.from({ length: 10 }).map((_, idx) => {
                  const a = (idx * 36 * Math.PI) / 180;
                  return (
                    <line
                      key={idx}
                      x1={Math.cos(a) * 14}
                      y1={Math.sin(a) * 14}
                      x2={Math.cos(a) * (rimR - 7)}
                      y2={Math.sin(a) * (rimR - 7)}
                      stroke="#DCE1EA"
                      strokeWidth="3.5"
                    />
                  );
                })}
                {/* Center Hub + 5 lug bolts */}
                <circle r="15" fill="#B5BDC9" stroke="#454B57" strokeWidth="1.5" />
                {Array.from({ length: 5 }).map((_, idx) => {
                  const a = (idx * 72 * Math.PI) / 180;
                  return (
                    <circle
                      key={idx}
                      cx={Math.cos(a) * 9.5}
                      cy={Math.sin(a) * 9.5}
                      r="2.2"
                      fill="#141518"
                    />
                  );
                })}
                {/* Dimension callout: Rim Diameter */}
                <line x1={-rimR} y1="22" x2={rimR} y2="22" stroke="#4BA3DF" strokeWidth="1.6" strokeDasharray="3 2" />
                <rect x="-28" y="27" width="56" height="16" rx="3" fill="rgba(16,18,22,0.88)" />
                <text x="0" y="38" textAnchor="middle" fill="#4BA3DF" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  RIN {rim}&quot;
                </text>
                {/* Dimension callout: Sidewall Height */}
                <line x1="0" y1={-rimR} x2="0" y2={-outerR} stroke="#E0A33A" strokeWidth="2.5" />
                <text x="12" y={-(rimR + outerR) / 2 + 3} fill="#E0A33A" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {sidewallMm} mm
                </text>
              </g>

              {/* Tread Width Cross-Section on Right */}
              <g transform="translate(325, 120)">
                <text x="0" y="-92" textAnchor="middle" fill="#9BA3B0" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  VISTA DE PISADA (ANCHO)
                </text>
                <rect
                  x={-(width * 0.28)}
                  y={-outerR * 0.72}
                  width={width * 0.56}
                  height={outerR * 1.44}
                  rx="12"
                  fill="#1E2128"
                  stroke="#D9381E"
                  strokeWidth="2.2"
                />
                {/* Water evacuation grooves */}
                {[-0.25, 0, 0.25].map((f, i) => (
                  <line
                    key={i}
                    x1={width * 0.56 * f}
                    y1={-outerR * 0.65}
                    x2={width * 0.56 * f}
                    y2={outerR * 0.65}
                    stroke="#3C4350"
                    strokeWidth="3"
                  />
                ))}
                {/* Width arrow */}
                <line
                  x1={-(width * 0.28)}
                  y1={outerR * 0.72 + 16}
                  x2={width * 0.28}
                  y2={outerR * 0.72 + 16}
                  stroke="#F04E32"
                  strokeWidth="2"
                />
                <text
                  x="0"
                  y={outerR * 0.72 + 31}
                  textAnchor="middle"
                  fill="#F04E32"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  ANCHO: {width} mm
                </text>
              </g>
            </svg>

            <div className="tire-metrics-row">
              <div className="telemetry-box">
                <small>Altura del flanco</small>
                <strong style={{ color: '#E0A33A' }}>{sidewallMm} mm</strong>
              </div>
              <div className="telemetry-box">
                <small>Diámetro total</small>
                <strong>{overallDiameterMm} mm</strong>
              </div>
              <div className="telemetry-box">
                <small>Avance por vuelta</small>
                <strong>{circumferenceM} m</strong>
              </div>
              <div className="telemetry-box">
                <small>Confort / Curva</small>
                <strong>
                  {comfortScore}% / {cornerGripScore}%
                </strong>
              </div>
            </div>
          </div>

          <div className="tire-controls-col">
            <div className="control-group">
              <div className="control-label-row">
                <span>Presets reales para comparar</span>
              </div>
              <div className="segmented-bar">
                {TIRE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`seg-btn ${activePreset === p.id ? 'active' : ''}`}
                    onClick={() => applyPreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span style={{ color: 'var(--redblock)' }}>1. Ancho de pisada ({width} mm)</span>
                <span>Más agarre lateral</span>
              </div>
              <input
                type="range"
                min={165}
                max={255}
                step={10}
                value={width}
                onChange={(e) => {
                  setActivePreset('custom');
                  setWidth(Number(e.target.value));
                }}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span style={{ color: 'var(--brass)' }}>2. Perfil / Relación de aspecto ({aspect} %)</span>
                <span>Flanco = {sidewallMm} mm</span>
              </div>
              <input
                type="range"
                min={35}
                max={80}
                step={5}
                value={aspect}
                onChange={(e) => {
                  setActivePreset('custom');
                  setAspect(Number(e.target.value));
                }}
              />
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span style={{ color: 'var(--blueprint)' }}>3. Diámetro de la llanta / rin ({rim}&quot;)</span>
                <span>Espacio para discos de freno</span>
              </div>
              <input
                type="range"
                min={13}
                max={19}
                step={1}
                value={rim}
                onChange={(e) => {
                  setActivePreset('custom');
                  setRim(Number(e.target.value));
                }}
              />
            </div>

            <div className="phase-explain-box">
              <strong>
                {presetMeta
                  ? `${presetMeta.label} · ${presetMeta.psi} · Apernadura ${presetMeta.boltPattern}`
                  : `Configuración personalizada · ${width}/${aspect} R${rim}`}
              </strong>
              <p>
                {presetMeta
                  ? presetMeta.character
                  : 'Al bajar el perfil (%) y subir el rin (") la goma se flexiona menos al doblar, haciendo la dirección más filosa pero transmitiendo más los baches. Además, si cambias demasiado el diámetro total, el velocímetro marcará con error.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
