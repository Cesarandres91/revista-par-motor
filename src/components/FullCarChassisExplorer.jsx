import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Disc,
  GitBranch,
  Search,
  Wrench,
  ZoomIn,
} from 'lucide-react';
import { CHASSIS_LAYERS, CHASSIS_LINKS, CHASSIS_NODES, TIRE_PRESETS } from '../data/fullChassis';
import VolvoXRayChassisSVG from './illustrations/VolvoXRayChassisSVG';
import { TechnicalMiniSVG } from './illustrations/TechnicalMiniSVGs';
import ClutchParkingLab from './ClutchParkingLab';

const LAYER_COLOR = Object.fromEntries(CHASSIS_LAYERS.map((l) => [l.id, l.color]));

export default function FullCarChassisExplorer({ onOpenAtlasPart, onExploreChassis, onOpenLightbox, onOpenParkingSim }) {
  const [selectedId, setSelectedId] = useState(CHASSIS_NODES[3].id);
  const [activeLayer, setActiveLayer] = useState('all');
  const [showAllLinks, setShowAllLinks] = useState(true);

  // Interactive Tire & Wheel Decoder state + OEM baseline selector + Engineering Mode
  const [oemBase, setOemBase] = useState('volvo-240'); // 'volvo-240' (615mm) | 'mazda-3' (652mm)
  const [width, setWidth] = useState(185);
  const [aspect, setAspect] = useState(70);
  const [rim, setRim] = useState(14);
  const [rimWidthJ, setRimWidthJ] = useState(5.5);
  const [offsetEt, setOffsetEt] = useState(20);
  const [activePreset, setActivePreset] = useState('volvo-240');
  const [tireEngOpen, setTireEngOpen] = useState(false);

  const nodeMap = useMemo(() => Object.fromEntries(CHASSIS_NODES.map((n) => [n.id, n])), []);
  const selected = nodeMap[selectedId] || CHASSIS_NODES[0];
  const selectedIdx = CHASSIS_NODES.findIndex((n) => n.id === selected.id);

  const handleSelectNode = (id) => {
    setSelectedId(id);
    if (onExploreChassis) onExploreChassis(id);
  };

  const visibleLinks = useMemo(() => {
    return CHASSIS_LINKS.filter((link) => {
      const touches = link.from === selected.id || link.to === selected.id;
      if (showAllLinks) return activeLayer === 'all' || link.layer === activeLayer || touches;
      return touches;
    });
  }, [selected.id, activeLayer, showAllLinks]);

  const handleStep = (delta) => {
    const next = CHASSIS_NODES[(selectedIdx + delta + CHASSIS_NODES.length) % CHASSIS_NODES.length];
    if (activeLayer !== 'all' && next.layer !== activeLayer) setActiveLayer('all');
    handleSelectNode(next.id);
  };

  const applyPreset = (p) => {
    setActivePreset(p.id);
    setWidth(p.width);
    setAspect(p.aspect);
    setRim(p.rim);
    setRimWidthJ(p.rimWidthJ);
    setOffsetEt(p.offsetEt);
  };

  // Real Tire Geometry + OEM ±3% Tolerance + Real GPS Speedometer Error
  const sidewallMm = Math.round((width * aspect) / 100);
  const rimMm = Math.round(rim * 25.4);
  const overallDiameterMm = rimMm + 2 * sidewallMm;
  const circumferenceM = ((overallDiameterMm * Math.PI) / 1000).toFixed(2);

  const baselinePreset = TIRE_PRESETS.find((p) => p.id === oemBase) || TIRE_PRESETS[0];
  const deltaPct = ((overallDiameterMm - baselinePreset.diameterMm) / baselinePreset.diameterMm) * 100;
  const exceedsTolerance = Math.abs(deltaPct) > 3.0;
  // If tire is larger (+%), car travels farther per revolution -> real GPS speed is HIGHER than dash 100 km/h!
  const realGpsAt100 = (100 * (overallDiameterMm / baselinePreset.diameterMm)).toFixed(1);

  const comfortScore = Math.min(100, Math.max(20, Math.round((sidewallMm / 145) * 100)));
  const cornerGripScore = Math.min(100, Math.max(25, Math.round(((width - 155) / 100) * 55 + ((80 - aspect) / 45) * 45)));

  // Rim width J validation against tire width mm
  const idealMinJ = Math.max(4.5, Number(((width - 35) / 25.4).toFixed(1)));
  const idealMaxJ = Number(((width + 15) / 25.4).toFixed(1));
  const rimFitWarning =
    rimWidthJ < idealMinJ
      ? `Llanta ${rimWidthJ}J muy angosta para goma ${width} mm (flanco "globo" inestable).`
      : rimWidthJ > idealMaxJ
        ? `Llanta ${rimWidthJ}J demasiado ancha para ${width} mm (estirado excesivo / riesgo de destalonar).`
        : `Calce correcto (${rimWidthJ}J dentro del rango ideal ${idealMinJ}J–${idealMaxJ}J).`;

  const etDelta = offsetEt - baselinePreset.offsetEt;
  const etAdvice =
    etDelta > 12
      ? `Offset +${etDelta} mm más hacia adentro: riesgo de rozar el amortiguador MacPherson o el cáliper.`
      : etDelta < -15
        ? `Offset ${etDelta} mm más hacia afuera: aumenta el ancho de vía, pero riesgo de rozar el guardabarros y exigir más al rodamiento.`
        : `Offset ET${offsetEt} dentro de zona saludable respecto a OEM (ET${baselinePreset.offsetEt}).`;

  const scalePx = 0.27;
  const outerR = Math.min(104, (overallDiameterMm / 2) * scalePx);
  const rimR = Math.max(36, (rimMm / 2) * scalePx);
  const presetMeta = TIRE_PRESETS.find((p) => p.id === activePreset);
  const activeLoadSpeed = presetMeta ? presetMeta.loadSpeed : rim >= 18 ? '95W' : rim >= 16 ? '92V' : '88T';
  const activeLoadDesc = presetMeta ? presetMeta.loadDesc : 'Verificar índice igual o superior al manual OEM';

  return (
    <section id="chasis-completo" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <Compass size={14} /> Pliego Interactivo Nº 02 · De Parachoques a Parachoques
        </span>
        <span className="folio-num">Pág. 02B — Mapa General del Chasis (Adelanto del Nº 02)</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          Bajo el piso y <em>en las ruedas</em>
        </h2>
        <p className="sec-deck">
          Esquema anatómico real del Volvo 245 tracción trasera pura (sin palieres adelante): recorre cómo viaja el giro por embrague, caja, cardán y diferencial hasta atrás, mientras dirección, suspensión y frenos controlan cada esquina.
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
          <button type="button" className={`toggle-chip ${showAllLinks ? 'active' : ''}`} onClick={() => setShowAllLinks((v) => !v)}>
            <GitBranch size={14} />
            {showAllLinks ? 'Conexiones: Visibles' : 'Solo pieza activa'}
          </button>
        </div>
      </div>

      <div className="explorer-grid">
        {/* LEFT: ANATOMICALLY ACCURATE VOLVO 245 X-RAY SVG */}
        <div className="engine-stage-card">
          <div className="chassis-stage-wrap">
            <VolvoXRayChassisSVG className="chassis-stage-img" />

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
                  style={{ left: `${node.x}%`, top: `${node.y}%`, backgroundColor: pinColor, color: '#FFFDF9' }}
                  onClick={() => handleSelectNode(node.id)}
                >
                  {node.number}
                  <span className={`hotspot-tooltip ${node.x < 22 ? 'align-left' : node.x > 78 ? 'align-right' : ''}`}>
                    {node.number}. {node.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="stage-selected-banner">
            <strong>
              #{selected.number} · {selected.name}
            </strong>
            <span>Esquema anatómico RWD · Admisión izquierda / Escape derecha</span>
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
                  onClick={() => handleSelectNode(node.id)}
                >
                  <span className="part-mini-num" style={{ backgroundColor: LAYER_COLOR[node.layer] || '#D9381E' }}>
                    {node.number}
                  </span>
                  <span>{node.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT: SELECTED CHASSIS COMPONENT DOSSIER WITH STRICT mediaType */}
        <article className="dossier-card" aria-live="polite">
          <header className="dossier-head">
            <div className="dossier-meta">
              <span className="system-badge" style={{ backgroundColor: LAYER_COLOR[selected.layer] || '#D9381E' }}>
                {CHASSIS_LAYERS.find((l) => l.id === selected.layer)?.label}
              </span>
              <span className="dossier-num">
                CHASIS {String(selected.number).padStart(2, '0')} / {CHASSIS_NODES.length}
              </span>
            </div>
            <h3 className="dossier-title">{selected.name}</h3>
          </header>

          {selected.mediaType === 'technical-svg' ? (
            <div className="dossier-plate">
              <TechnicalMiniSVG kind={selected.svgKind} />
              <span className="real-photo-ribbon">ESQUEMA TÉCNICO ANATÓMICO</span>
            </div>
          ) : (
            <div className="real-photo-frame">
              <img
                src={selected.photo}
                alt={`Fotografía real de ${selected.name}`}
                className="zoomable-img"
                onClick={() =>
                  onOpenLightbox?.({
                    src: selected.photo,
                    alt: selected.name,
                    title: `Chasis #${selected.number} · ${selected.name}`,
                    kicker: 'Fotografía real · Mapa de Chasis Volvo 245',
                    caption: selected.summary,
                  })
                }
              />
              <span className="real-photo-ribbon">FOTO REAL DE LA PIEZA</span>
              {onOpenLightbox && (
                <button
                  type="button"
                  className="photo-zoom-trigger"
                  aria-label={`Ampliar fotografía de ${selected.name}`}
                  onClick={() =>
                    onOpenLightbox({
                      src: selected.photo,
                      alt: selected.name,
                      title: `Chasis #${selected.number} · ${selected.name}`,
                      kicker: 'Fotografía real · Mapa de Chasis Volvo 245',
                      caption: selected.summary,
                    })
                  }
                >
                  <ZoomIn size={14} /> 2×
                </button>
              )}
            </div>
          )}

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
                    <button key={cid} type="button" className="connected-chip" onClick={() => handleSelectNode(target.id)}>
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
              <button type="button" className="btn-primary" onClick={() => onOpenAtlasPart(selected.atlasId)}>
                <Search size={14} />
                Abrir ficha completa y conexiones en el Atlas
              </button>
            )}
          </div>
        </article>
      </div>

      {/* COMPLETE INTERACTIVE TIRE & WHEEL RIM DECODER (OEM ±3%, GPS ERROR, LOAD/SPEED, DOT, TWI, J/ET) */}
      <div className="tire-decoder-card">
        <div className="tire-decoder-head">
          <div>
            <span className="dossier-block-label">
              <Disc size={13} /> Laboratorio de Ruedas, Llantas y Neumáticos
            </span>
            <h3>Decodificador completo de neumático, rin y velocímetro</h3>
            <p className="dossier-text">
              Elige tu auto base (OEM) y prueba medidas para calcular al instante la tolerancia <strong>±3 %</strong>, el <strong>error real de velocímetro GPS</strong>, el código de carga/velocidad, la fecha <strong>DOT</strong> y el <strong>Offset (ET)</strong>.
            </p>
          </div>
          <div className="tire-code-readout" aria-live="polite">
            <span className="tc-width" title="Ancho de pisada en mm">{width}</span>
            <span className="tc-sep">/</span>
            <span className="tc-aspect" title="Perfil: altura del flanco como % del ancho">{aspect}</span>
            <span className="tc-sep"> R</span>
            <span className="tc-rim" title="Diámetro de la llanta en pulgadas">{rim}</span>
            <span className="tc-load" title={activeLoadDesc}> {activeLoadSpeed}</span>
          </div>
        </div>

        <div className="tire-decoder-grid">
          <div className="tire-svg-stage">
            <svg viewBox="0 0 420 246" width="100%" aria-label="Diagrama proporcional de neumático y llanta">
              <g transform="translate(125, 122)">
                <circle r={outerR} fill="#1E2128" stroke="#454B57" strokeWidth="2.5" />
                <circle r={outerR - 6} fill="none" stroke="#313640" strokeWidth="1.2" strokeDasharray="4 3" />
                <circle r={rimR} fill="#CFD5DF" stroke="#6E7785" strokeWidth="2.5" />
                <circle r={rimR - 7} fill="#252A33" stroke="#99A2B2" strokeWidth="1.5" />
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
                <circle r="15" fill="#B5BDC9" stroke="#454B57" strokeWidth="1.5" />
                {Array.from({ length: 5 }).map((_, idx) => {
                  const a = (idx * 72 * Math.PI) / 180;
                  return <circle key={idx} cx={Math.cos(a) * 9.5} cy={Math.sin(a) * 9.5} r="2.2" fill="#141518" />;
                })}
                <line x1={-rimR} y1="22" x2={rimR} y2="22" stroke="#4BA3DF" strokeWidth="1.6" strokeDasharray="3 2" />
                <rect x="-28" y="27" width="56" height="16" rx="3" fill="rgba(16,18,22,0.9)" />
                <text x="0" y="38" textAnchor="middle" fill="#4BA3DF" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  RIN {rim}&quot;
                </text>
                <line x1="0" y1={-rimR} x2="0" y2={-outerR} stroke="#E0A33A" strokeWidth="2.5" />
                <text x="10" y={-(rimR + outerR) / 2 + 3} fill="#E0A33A" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  {sidewallMm} mm
                </text>
              </g>

              <g transform="translate(325, 118)">
                <text x="0" y="-92" textAnchor="middle" fill="#9BA3B0" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  PISADA · TWI 1,6 MM · DOT WWYY
                </text>
                <rect
                  x={-(width * 0.28)}
                  y={-outerR * 0.7}
                  width={width * 0.56}
                  height={outerR * 1.4}
                  rx="12"
                  fill="#1E2128"
                  stroke={exceedsTolerance ? '#F04E32' : '#5AC48D'}
                  strokeWidth="2.2"
                />
                {[-0.25, 0, 0.25].map((f, i) => (
                  <line key={i} x1={width * 0.56 * f} y1={-outerR * 0.62} x2={width * 0.56 * f} y2={outerR * 0.62} stroke="#3C4350" strokeWidth="3" />
                ))}
                {/* TWI 1.6mm wear bar indicator */}
                <rect x={-width * 0.14} y="-4" width={width * 0.28} height="6" rx="1" fill="#E0A33A" />
                <text x="0" y="20" textAnchor="middle" fill="#E0A33A" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  TWI 1,6 mm
                </text>
                <text x="0" y={outerR * 0.7 + 26} textAnchor="middle" fill="#F04E32" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                  ANCHO: {width} mm ({rimWidthJ}J · ET{offsetEt})
                </text>
              </g>
            </svg>

            <div className="tire-metrics-row">
              <div className="telemetry-box">
                <small>Diámetro vs. OEM</small>
                <strong style={{ color: exceedsTolerance ? '#F04E32' : '#5AC48D' }}>
                  {overallDiameterMm} mm ({deltaPct >= 0 ? `+${deltaPct.toFixed(1)}` : deltaPct.toFixed(1)}%)
                </strong>
              </div>
              <div className="telemetry-box">
                <small>A 100 km/h tablero</small>
                <strong style={{ color: exceedsTolerance ? '#E0A33A' : '#FFFDF9' }}>GPS: {realGpsAt100} km/h</strong>
              </div>
              <div className="telemetry-box">
                <small>Carga / Velocidad</small>
                <strong style={{ color: '#6ED2FF' }}>{activeLoadSpeed}</strong>
              </div>
              <div className="telemetry-box">
                <small>Avance / Confort</small>
                <strong>
                  {circumferenceM} m · {comfortScore}%
                </strong>
              </div>
            </div>
          </div>

          <div className="tire-controls-col">
            <div className="control-group">
              <div className="control-label-row">
                <span>Vehículo base OEM (para medir ±3 %)</span>
              </div>
              <div className="segmented-bar">
                <button type="button" className={`seg-btn ${oemBase === 'volvo-240' ? 'active' : ''}`} onClick={() => setOemBase('volvo-240')}>
                  Base Volvo 240 (615 mm)
                </button>
                <button type="button" className={`seg-btn ${oemBase === 'mazda-3' ? 'active' : ''}`} onClick={() => setOemBase('mazda-3')}>
                  Base Mazda 3 (652 mm)
                </button>
              </div>
            </div>

            <div className="control-group">
              <div className="control-label-row"><span>Presets de medida para comparar</span></div>
              <div className="segmented-bar">
                {TIRE_PRESETS.map((p) => (
                  <button key={p.id} type="button" className={`seg-btn ${activePreset === p.id ? 'active' : ''}`} onClick={() => applyPreset(p)}>
                    {p.label.split(' (')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <div className="control-label-row">
                <span style={{ color: 'var(--redblock)' }}>Ancho ({width} mm)</span>
                <span style={{ color: 'var(--brass)' }}>Perfil ({aspect}% = {sidewallMm} mm)</span>
                <span style={{ color: 'var(--blueprint)' }}>Rin ({rim}&quot;)</span>
              </div>
              <input type="range" min={165} max={255} step={10} value={width} onChange={(e) => { setActivePreset('custom'); setWidth(Number(e.target.value)); }} />
              <input type="range" min={35} max={80} step={5} value={aspect} onChange={(e) => { setActivePreset('custom'); setAspect(Number(e.target.value)); }} />
              <input type="range" min={13} max={19} step={1} value={rim} onChange={(e) => { setActivePreset('custom'); setRim(Number(e.target.value)); }} />
            </div>

            <div className="phase-explain-box" style={{ borderLeftColor: exceedsTolerance ? '#D9381E' : '#1D7A4C' }}>
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {exceedsTolerance && <AlertTriangle size={14} style={{ color: '#D9381E' }} />}
                {exceedsTolerance
                  ? `FUERA DE TOLERANCIA ±3 % (${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(1)} % vs ${baselinePreset.label})`
                  : `DENTRO DE TOLERANCIA ±3 % · ${activeLoadSpeed} (${activeLoadDesc})`}
              </strong>
              <p>
                Si el tablero marca <strong>100 km/h</strong>, tu velocidad real GPS será <strong>{realGpsAt100} km/h</strong>. Recuerda revisar siempre el óvalo <strong>DOT (WWYY)</strong>: pasados <strong>6 años</strong> el caucho se cristaliza aunque el dibujo supere el testigo <strong>TWI (1,6 mm)</strong>.
              </p>
            </div>

            {/* Engineering Accordion: Rim Width J, Offset ET, Unsprung Mass */}
            <div className="eng-accordion">
              <button type="button" className="eng-accordion-btn" onClick={() => setTireEngOpen((v) => !v)}>
                <span>
                  <Wrench size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  Modo Ingeniería: Ancho de llanta (J), Offset (ET) y Masa no suspendida
                </span>
                {tireEngOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {tireEngOpen && (
                <div className="eng-accordion-body">
                  <div className="control-label-row">
                    <span>Ancho de llanta ({rimWidthJ}J)</span>
                    <span>Offset (ET{offsetEt} mm)</span>
                  </div>
                  <input type="range" min={5} max={9.5} step={0.5} value={rimWidthJ} onChange={(e) => setRimWidthJ(Number(e.target.value))} />
                  <input type="range" min={0} max={55} step={5} value={offsetEt} onChange={(e) => setOffsetEt(Number(e.target.value))} />
                  <p style={{ margin: '8px 0 4px', fontSize: '0.8rem' }}>
                    <strong>Calce J:</strong> {rimFitWarning}
                  </p>
                  <p style={{ margin: '0 0 4px', fontSize: '0.8rem' }}>
                    <strong>Holgura ET:</strong> {etAdvice}
                  </p>
                  <p style={{ margin: 0, fontSize: '0.8rem' }}>
                    <strong>Inercia / Masa no suspendida:</strong> subir de rin 14&quot;/16&quot; a 18&quot; aleja masa pesada del eje de giro; cuesta más acelerar y frenar salvo llantas forjadas livianas. Agarre lateral estimado: <strong>{cornerGripScore} %</strong>.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Practical Driving Lab: Clutch Bite Point + Anti-Panic Hill Start + Parallel Parking */}
      <ClutchParkingLab onOpenParkingSim={onOpenParkingSim} />
    </section>
  );
}
