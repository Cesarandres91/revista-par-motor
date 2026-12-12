import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
  GitBranch,
  Layers,
  Lightbulb,
  Search,
  ZoomIn,
} from 'lucide-react';
import { CONNECTION_CIRCUITS, ENGINE_PARTS, SYSTEM_LAYERS } from '../data/volvoEngineBay';

const SYSTEM_COLOR = Object.fromEntries(SYSTEM_LAYERS.map((s) => [s.id, s.color]));

const ENGINE_TO_ATLAS = {
  'bloque-valvulas': { photo: '/parts/piston-biela.jpg', caption: 'Foto real del corazón interno: pistones y bielas trabajando dentro del bloque.', ids: ['piston-biela', 'ciguenal', 'arbol-levas', 'junta-culata'] },
  'tapon-aceite': { photo: '/parts/filtro-aceite.jpg', caption: 'Foto real de un filtro de aceite roscado que limpia el lubricante en cada vuelta.', ids: ['filtro-aceite', 'ciguenal'] },
  distribucion: { photo: '/parts/correa-distribucion.jpg', caption: 'Foto real de una correa dentada de distribución instalada sobre poleas.', ids: ['correa-distribucion', 'arbol-levas', 'bomba-agua'] },
  carburador: { photo: '/parts/carburador.jpg', caption: 'Foto real de un carburador automotriz clásico y sus conductos.', ids: ['carburador', 'filtro-aire', 'inyector'] },
  'multiple-admision': { photo: '/parts/filtro-aire.jpg', caption: 'Antes del carburador y el múltiple vive el filtro de aire que protege los cilindros.', ids: ['filtro-aire', 'carburador'] },
  'cables-bujia': { photo: '/parts/bujia.jpg', caption: 'Foto real macro de una bujía (cerámica aislante, rosca y electrodo de chispa).', ids: ['bujia', 'bobina-distribuidor'] },
  bobina: { photo: '/parts/bobina-distribuidor.jpg', caption: 'Foto real de un distribuidor clásico que reparte el alto voltaje de la bobina.', ids: ['bobina-distribuidor', 'bujia', 'alternador'] },
  radiador: { photo: '/parts/radiador.jpg', caption: 'Foto real de un radiador automotriz con tubos finos y aletas disipadoras.', ids: ['radiador', 'termostato', 'bomba-agua'] },
  ventilador: { photo: '/parts/bomba-agua.jpg', caption: 'Detrás del ventilador gira el impulsor de la bomba de agua moviendo el refrigerante.', ids: ['bomba-agua', 'radiador'] },
  'manguera-superior': { photo: '/parts/termostato.jpg', caption: 'Foto real de un termostato automotriz de cera que abre el paso hacia el radiador.', ids: ['termostato', 'radiador'] },
  'deposito-refrigerante': { photo: '/parts/radiador.jpg', caption: 'El depósito presurizado trabaja en equipo con el radiador y el termostato.', ids: ['radiador', 'termostato'] },
  servofreno: { photo: '/parts/disco-freno.jpg', caption: 'La presión de la bomba de freno viaja hasta morder estos discos ventilados.', ids: ['disco-freno', 'caliper-pastillas'] },
  'torreta-suspension': { photo: '/parts/amortiguador-espiral.jpg', caption: 'Foto real de conjuntos amortiguador + resorte espiral (columna MacPherson).', ids: ['amortiguador-espiral', 'rotula-brazo', 'cremallera-direccion'] },
  bateria: { photo: '/parts/motor-arranque.jpg', caption: 'La batería de 12 V entrega su mayor pico de energía a este motor de arranque.', ids: ['motor-arranque', 'alternador'] },
  'deposito-limpiaparabrisas': { photo: '/parts/alternador.jpg', caption: 'El alternador mantiene los 14 V que alimentan bombas, luces y accesorios.', ids: ['alternador'] },
};

const ATLAS_LABELS = {
  bujia: '¿Qué es una bujía?',
  'piston-biela': 'Pistón y biela',
  ciguenal: 'Cigüeñal',
  'arbol-levas': 'Árbol de levas',
  'correa-distribucion': 'Correa distribución',
  'junta-culata': 'Empaque culata',
  carburador: 'Carburador real',
  inyector: 'Inyector moderno',
  'filtro-aire': 'Filtro de aire',
  'filtro-aceite': 'Filtro de aceite',
  radiador: 'Radiador real',
  termostato: 'Termostato real',
  'bomba-agua': 'Bomba de agua',
  alternador: 'Alternador',
  'motor-arranque': 'Motor de arranque',
  'bobina-distribuidor': 'Distribuidor real',
  'disco-freno': 'Disco de freno',
  'caliper-pastillas': 'Pastillas y cáliper',
  'amortiguador-espiral': 'Amortiguador + espiral',
  'rotula-brazo': 'Rótula y terminal',
  'cremallera-direccion': 'Cremallera dirección',
};

export default function EngineBayExplorer({ exploredIds, onExplorePart, onOpenAtlasPart }) {
  const [selectedId, setSelectedId] = useState(ENGINE_PARTS[0].id);
  const [activeLayer, setActiveLayer] = useState('all');
  const [xrayMode, setXrayMode] = useState(false);
  const [visualMode, setVisualMode] = useState('illustration');
  const [evoTab, setEvoTab] = useState('volvo');

  const partMap = useMemo(() => Object.fromEntries(ENGINE_PARTS.map((p) => [p.id, p])), []);
  const selectedPart = partMap[selectedId] || ENGINE_PARTS[0];

  const handleSelect = (partId) => {
    setSelectedId(partId);
    onExplorePart(partId);
  };

  const selectedIndex = ENGINE_PARTS.findIndex((p) => p.id === selectedPart.id);
  const handleStep = (delta) => {
    const nextIdx = (selectedIndex + delta + ENGINE_PARTS.length) % ENGINE_PARTS.length;
    const nextPart = ENGINE_PARTS[nextIdx];
    if (activeLayer !== 'all' && nextPart.system !== activeLayer) {
      setActiveLayer('all');
    }
    handleSelect(nextPart.id);
  };

  const visibleCircuits = useMemo(() => {
    return CONNECTION_CIRCUITS.filter((link) => {
      const touchesSelected = link.from === selectedPart.id || link.to === selectedPart.id;
      if (xrayMode) {
        return activeLayer === 'all' || link.system === activeLayer || touchesSelected;
      }
      return touchesSelected;
    });
  }, [selectedPart.id, xrayMode, activeLayer]);

  const activeLayerMeta = SYSTEM_LAYERS.find((s) => s.id === activeLayer) || SYSTEM_LAYERS[0];

  // Calculate zoom translate to center the selected coordinate on the real photo
  const zoomTransform = {
    transformOrigin: `${selectedPart.x}% ${selectedPart.y}%`,
    transform: `scale(${selectedPart.zoomScale || 2.5})`,
  };

  return (
    <section id="vano-motor" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <Layers size={14} /> Pliego Central Interactivo · Sistema 01
        </span>
        <span className="folio-num">Pág. 01 — Anatomía Real del Volvo 245</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          El vano motor <em>pieza por pieza</em>
        </h2>
        <p className="sec-deck">
          Haz clic sobre cualquier número en la fotografía real de tu Volvo 240 para descubrir su nombre, su analogía cotidiana, a qué otros componentes se conecta y cómo evolucionó hasta un Mazda 3 2026 y un robot.
        </p>
      </div>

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
          <button
            type="button"
            className={`toggle-chip ${xrayMode ? 'active' : ''}`}
            onClick={() => setXrayMode((v) => !v)}
          >
            <GitBranch size={14} />
            {xrayMode ? 'Rayos X: Activo' : 'Ver red completa'}
          </button>
        </div>
      </div>

      <div className="explorer-grid">
        {/* LEFT COLUMN: INTERACTIVE REAL ENGINE BAY STAGE */}
        <div className="engine-stage-card">
          <div className={`engine-stage-wrap ${xrayMode ? 'xray' : ''}`}>
            <img
              src="/media/volvo-motor.jpg"
              alt="Vano motor real de Volvo 245 con 15 componentes mecánicos interactivos"
              className="engine-stage-img"
            />

            {/* Animated SVG Flow Connections */}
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

            {/* 15 Precision Numbered Pins */}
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
                  style={{
                    left: `${part.x}%`,
                    top: `${part.y}%`,
                    backgroundColor: pinColor,
                    color: '#FFFDF9',
                  }}
                  onClick={() => handleSelect(part.id)}
                >
                  {part.number}
                  {isExplored && <span className="pin-check" aria-hidden="true" />}
                  <span className="hotspot-tooltip">
                    {part.number}. {part.name}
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

          {/* Quick clickable parts index */}
          <div className="part-mini-strip" aria-label="Índice rápido de las 15 piezas">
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
                  <span
                    className="part-mini-num"
                    style={{ backgroundColor: SYSTEM_COLOR[part.system] || '#D9381E' }}
                  >
                    {part.number}
                  </span>
                  <span>{part.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: EDITORIAL PART DOSSIER */}
        <article className="dossier-card" aria-live="polite">
          <header className="dossier-head">
            <div className="dossier-meta">
              <span
                className="system-badge"
                style={{ backgroundColor: SYSTEM_COLOR[selectedPart.system] || '#D9381E' }}
              >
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

          {/* Visual Showcase: Technical Cutaway Illustration vs Real Part Photo vs Real Volvo Zoom */}
          <div className="dossier-visual-box">
            <div className="visual-mode-tabs visual-mode-tabs-3">
              <button
                type="button"
                className={`visual-tab-btn ${visualMode === 'illustration' ? 'active' : ''}`}
                onClick={() => setVisualMode('illustration')}
              >
                <Eye size={13} /> Lámina técnica
              </button>
              <button
                type="button"
                className={`visual-tab-btn ${visualMode === 'real' ? 'active' : ''}`}
                onClick={() => setVisualMode('real')}
              >
                <Camera size={13} /> Pieza real
              </button>
              <button
                type="button"
                className={`visual-tab-btn ${visualMode === 'zoom' ? 'active' : ''}`}
                onClick={() => setVisualMode('zoom')}
              >
                <ZoomIn size={13} /> Zoom Volvo
              </button>
            </div>

            {visualMode === 'illustration' && (
              <div className="dossier-plate">
                <img
                  src={selectedPart.illustration}
                  alt={`Ilustración técnica de ${selectedPart.name}`}
                  className="plate-art"
                />
              </div>
            )}

            {visualMode === 'real' && (
              <div className="dossier-plate-real">
                <img
                  src={(ENGINE_TO_ATLAS[selectedPart.id] || {}).photo || '/parts/piston-biela.jpg'}
                  alt={`Fotografía real relacionada con ${selectedPart.name}`}
                />
              </div>
            )}

            {visualMode === 'zoom' && (
              <div className="dossier-plate-zoom">
                <img
                  src="/media/volvo-motor.jpg"
                  alt={`Zoom real a ${selectedPart.name} en el Volvo 245`}
                  style={zoomTransform}
                />
                <div className="zoom-reticle" aria-hidden="true" />
              </div>
            )}

            <p className="dossier-plate-caption">
              {visualMode === 'illustration' && selectedPart.illustrationCaption}
              {visualMode === 'real' && ((ENGINE_TO_ATLAS[selectedPart.id] || {}).caption || '')}
              {visualMode === 'zoom' &&
                `Ubicación exacta en tu Volvo 245 (${selectedPart.x.toFixed(0)}% X, ${selectedPart.y.toFixed(0)}% Y) · ${activeLayerMeta.shortLabel}.`}
            </p>
          </div>

          <div className="dossier-body">
            {onOpenAtlasPart && ENGINE_TO_ATLAS[selectedPart.id]?.ids && (
              <div>
                <h4 className="dossier-block-label">
                  <Search size={13} /> Abrir piezas reales relacionadas en el Atlas
                </h4>
                <div className="connected-chips">
                  {ENGINE_TO_ATLAS[selectedPart.id].ids.map((aid) => (
                    <button
                      key={aid}
                      type="button"
                      className="connected-chip atlas-jump-chip"
                      onClick={() => onOpenAtlasPart(aid)}
                    >
                      <Camera size={12} />
                      {ATLAS_LABELS[aid] || aid}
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
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontFamily: 'var(--f-mono)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.07em', marginRight: 6 }}>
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
                    <button
                      key={connId}
                      type="button"
                      className="connected-chip"
                      onClick={() => handleSelect(target.id)}
                    >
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

            <div>
              <h4 className="dossier-block-label">
                <Cpu size={13} /> Puente evolutivo: Clásico → Moderno → Robot
              </h4>
              <div className="evo-tabs">
                <div className="evo-tab-bar">
                  <button
                    type="button"
                    className={`evo-tab-btn ${evoTab === 'volvo' ? 'active' : ''}`}
                    onClick={() => setEvoTab('volvo')}
                  >
                    Volvo 240
                  </button>
                  <button
                    type="button"
                    className={`evo-tab-btn ${evoTab === 'mazda' ? 'active' : ''}`}
                    onClick={() => setEvoTab('mazda')}
                  >
                    Mazda 3 2026
                  </button>
                  <button
                    type="button"
                    className={`evo-tab-btn ${evoTab === 'robot' ? 'active' : ''}`}
                    onClick={() => setEvoTab('robot')}
                  >
                    Robótica
                  </button>
                </div>
                <div className="evo-tab-content">{selectedPart.evolution[evoTab]}</div>
              </div>
            </div>

            <div>
              <h4 className="dossier-block-label">Datos rápidos de referencia</h4>
              <div className="specs-grid">
                {selectedPart.specs.map((spec) => (
                  <div key={spec.label} className="spec-cell">
                    <small>{spec.label}</small>
                    <strong>{spec.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
