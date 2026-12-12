import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eye,
  GitBranch,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { ATLAS_CATEGORIES, PARTS_ATLAS } from '../data/partsAtlas';
import { TechnicalMiniSVG } from './illustrations/TechnicalMiniSVGs';

const CAT_COLOR = Object.fromEntries(ATLAS_CATEGORIES.map((c) => [c.id, c.color]));
const FEATURED_IDS = new Set([
  'bujia',
  'piston-biela',
  'carburador',
  'embrague',
  'diferencial',
  'neumatico',
]);

export default function PartsEncyclopedia({ activeModalPartId, onOpenPart, onCloseModal }) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const modalRef = useRef(null);

  const partMap = useMemo(() => Object.fromEntries(PARTS_ATLAS.map((p) => [p.id, p])), []);
  const modalPart = activeModalPartId ? partMap[activeModalPartId] : null;

  useEffect(() => {
    if (modalRef.current) modalRef.current.scrollTop = 0;
  }, [activeModalPartId]);

  useEffect(() => {
    if (!modalPart) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalPart, onCloseModal]);

  const filteredParts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PARTS_ATLAS.filter((p) => {
      const catOk = category === 'all' || p.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.englishName.toLowerCase().includes(q) ||
        p.howItWorks.toLowerCase().includes(q) ||
        p.lookFor.toLowerCase().includes(q) ||
        p.badge.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const isSearchingOrFiltering = query.trim().length > 0 || category !== 'all';
  const displayedParts =
    showAll || isSearchingOrFiltering
      ? filteredParts
      : filteredParts.filter((p) => FEATURED_IDS.has(p.id));

  return (
    <section id="atlas-piezas" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <BookOpen size={14} /> Atlas Curatorial · 36 Componentes Esenciales
        </span>
        <span className="folio-num">Pág. 02C — De la Bujía al Neumático</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          Todas las piezas <em>en fotos y esquemas</em>
        </h2>
        <p className="sec-deck">
          30 fotografías reales curadas + 6 esquemas técnicos anatómicos de los sistemas críticos (escape/O₂, bomba de combustible, PCV, fusibles/relés, caja automática y alineación). Busca cualquier componente o explora las 6 piezas clave para saltar por toda la red mecánica.
        </p>
      </div>

      <div className="atlas-controls">
        <div className="atlas-search-wrap">
          <Search size={16} className="atlas-search-icon" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cualquier pieza (ej. bujía, sonda lambda, embrague, diferencial, llanta, PCV)..."
            aria-label="Buscar pieza en el Atlas"
          />
          {query && (
            <button type="button" className="atlas-clear-btn" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="filter-pills" role="tablist" aria-label="Categorías del Atlas de piezas">
          {ATLAS_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              className={`filter-pill ${category === cat.id ? 'active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              <span className="dot" style={{ background: cat.color }} />
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="atlas-count-bar">
        <span>
          Mostrando <strong>{displayedParts.length}</strong> de {filteredParts.length} piezas
          {!showAll && !isSearchingOrFiltering ? ' (selección rápida para no alargar el scroll)' : ''}
        </span>
        {!isSearchingOrFiltering && (
          <button type="button" className="btn-secondary" style={{ padding: '6px 12px' }} onClick={() => setShowAll((v) => !v)}>
            {showAll ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {showAll ? 'Compactar a 6 piezas destacadas' : `Desplegar las ${PARTS_ATLAS.length} piezas completas`}
          </button>
        )}
      </div>

      {displayedParts.length === 0 ? (
        <div className="atlas-empty">
          No encontramos piezas con “{query}”. Prueba con <strong>bujía</strong>, <strong>lambda</strong>, <strong>embrague</strong>, <strong>diferencial</strong> o <strong>neumático</strong>.
        </div>
      ) : (
        <div className="atlas-grid">
          {displayedParts.map((part) => {
            const color = CAT_COLOR[part.category] || '#D9381E';
            const isSvg = part.mediaType === 'technical-svg';
            return (
              <article key={part.id} className="atlas-card">
                <button type="button" className="atlas-card-trigger" onClick={() => onOpenPart(part.id)}>
                  <div className="atlas-plate-frame">
                    <div className="atlas-plate-bar">
                      <span>{part.fig}</span>
                      <span>{isSvg ? 'ESQUEMA TÉCNICO' : 'FOTO REAL'}</span>
                    </div>
                    <div className="atlas-photo-box">
                      {isSvg ? (
                        <TechnicalMiniSVG kind={part.svgKind} />
                      ) : (
                        <img src={part.photo} alt={`Fotografía real de ${part.name}`} loading="lazy" />
                      )}
                      <span className="atlas-badge" style={{ backgroundColor: color }}>
                        {part.badge}
                      </span>
                    </div>
                  </div>
                  <div className="atlas-card-body">
                    <small className="atlas-eng">{part.englishName}</small>
                    <h3>{part.name}</h3>
                    <p>{part.lookFor}</p>
                    <div className="atlas-card-footer">
                      <span>{part.connectsTo.length} conexiones</span>
                      <span className="atlas-open-link">
                        Abrir ficha <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}

      {!showAll && !isSearchingOrFiltering && (
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <button type="button" className="btn-primary" onClick={() => setShowAll(true)}>
            <ChevronDown size={15} />
            Ver las {PARTS_ATLAS.length} piezas completas del Atlas
          </button>
        </div>
      )}

      {/* DETAILED CURATORIAL LIGHTBOX MODAL */}
      {modalPart && (
        <div
          className="atlas-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="atlas-modal-title"
          onClick={onCloseModal}
        >
          <div ref={modalRef} className="atlas-modal" onClick={(e) => e.stopPropagation()}>
            <div className="atlas-modal-header">
              <div>
                <span
                  className="system-badge"
                  style={{ backgroundColor: CAT_COLOR[modalPart.category] || '#D9381E', marginBottom: 6 }}
                >
                  {modalPart.fig} · {modalPart.mediaType === 'technical-svg' ? 'Esquema Técnico Anatómico' : 'Fotografía Real'} · {modalPart.badge}
                </span>
                <h3 id="atlas-modal-title" className="dossier-title">
                  {modalPart.name}
                </h3>
                <p className="dossier-eng" style={{ marginBottom: 0 }}>
                  {modalPart.englishName}
                </p>
              </div>
              <button type="button" className="modal-close-btn" onClick={onCloseModal} aria-label="Cerrar ficha">
                <X size={20} />
              </button>
            </div>

            <div className="atlas-modal-grid">
              <div className="atlas-modal-photo-col">
                <div className="atlas-modal-photo-wrap">
                  {modalPart.mediaType === 'technical-svg' ? (
                    <TechnicalMiniSVG kind={modalPart.svgKind} />
                  ) : (
                    <img src={modalPart.photo} alt={`Fotografía real detallada de ${modalPart.name}`} />
                  )}
                </div>
                <p className="atlas-credit">Referencia visual: {modalPart.credit}</p>

                <div className="analogy-callout" style={{ marginTop: 12 }}>
                  <strong
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontFamily: 'var(--f-mono)',
                      fontSize: '0.7rem',
                      textTransform: 'uppercase',
                      marginRight: 6,
                    }}
                  >
                    <Eye size={13} /> Cómo reconocerla en persona:
                  </strong>
                  {modalPart.lookFor}
                </div>
              </div>

              <div className="atlas-modal-info-col">
                <div>
                  <h4 className="dossier-block-label">
                    <Wrench size={13} /> ¿Cómo funciona paso a paso?
                  </h4>
                  <p className="dossier-text">{modalPart.howItWorks}</p>
                </div>

                <div>
                  <h4 className="dossier-block-label">
                    <GitBranch size={13} /> Se conecta físicamente con (haz clic para saltar):
                  </h4>
                  <div className="connected-chips">
                    {modalPart.connectsTo.map((cid) => {
                      const neighbor = partMap[cid];
                      if (!neighbor) return null;
                      return (
                        <button key={cid} type="button" className="connected-chip" onClick={() => onOpenPart(neighbor.id)}>
                          {neighbor.name}
                          <ArrowRight size={12} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="dossier-block-label">
                    <AlertTriangle size={13} /> Desgaste, mantenimiento y fallas típicas
                  </h4>
                  <p className="dossier-text">{modalPart.wearSigns}</p>
                </div>

                <div className="phase-explain-box">
                  <strong>Volvo 245 Clásico vs. Mazda 3 Core 2.0 (2026)</strong>
                  <p>{modalPart.comparison}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
