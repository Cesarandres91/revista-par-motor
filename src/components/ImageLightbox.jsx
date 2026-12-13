import React, { useEffect, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut } from 'lucide-react';

/**
 * Visor editorial de alta resolución (Lightbox 1× ↔ 2× con paneo por cursor y arrastre táctil).
 * Permite inspeccionar fotografías reales y láminas técnicas sin salir de la lectura.
 */
export default function ImageLightbox({ item, onClose }) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const touchDraggedRef = useRef(false);

  useEffect(() => {
    setZoomed(false);
    setOrigin({ x: 50, y: 50 });
  }, [item?.src]);

  useEffect(() => {
    if (!item) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  const updateOriginFromCoords = (clientX, clientY, el) => {
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  const handleMouseMove = (e) => {
    if (!zoomed) return;
    updateOriginFromCoords(e.clientX, e.clientY, e.currentTarget);
  };

  const handleTouchStart = () => {
    touchDraggedRef.current = false;
  };

  const handleTouchMove = (e) => {
    if (!zoomed || !e.touches?.length) return;
    touchDraggedRef.current = true;
    const touch = e.touches[0];
    updateOriginFromCoords(touch.clientX, touch.clientY, e.currentTarget);
  };

  const handleStageClick = () => {
    if (touchDraggedRef.current) {
      touchDraggedRef.current = false;
      return;
    }
    setZoomed((z) => !z);
  };

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Inspección ampliada: ${item.title || item.alt}`}
      onClick={onClose}
    >
      <div className="lightbox-shell" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-topbar">
          <div className="lightbox-title-block">
            {item.kicker && <span className="lightbox-kicker">{item.kicker}</span>}
            <strong>{item.title || item.alt}</strong>
          </div>
          <div className="lightbox-actions">
            <button
              type="button"
              className="lightbox-btn"
              onClick={() => setZoomed((z) => !z)}
              aria-pressed={zoomed}
            >
              {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
              {zoomed ? '1× Encaje' : '2× Lupa'}
            </button>
            <button type="button" className="lightbox-btn close" onClick={onClose} aria-label="Cerrar visor">
              <X size={16} />
            </button>
          </div>
        </div>

        <div
          className={`lightbox-stage ${zoomed ? 'zoomed' : ''}`}
          onClick={handleStageClick}
          onMouseMove={handleMouseMove}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          title={zoomed ? 'Haz clic para volver a 1× (mueve el cursor o desliza el dedo para recorrer)' : 'Haz clic para ampliar 2×'}
        >
          <img
            src={item.src}
            alt={item.alt || item.title}
            className={`lightbox-img ${item.studioMat ? 'lightbox-img-mat' : ''}`}
            style={
              zoomed
                ? { transform: 'scale(2.1)', transformOrigin: `${origin.x}% ${origin.y}%` }
                : undefined
            }
          />
        </div>

        {(item.caption || item.credit) && (
          <div className="lightbox-footer">
            {item.caption && <p>{item.caption}</p>}
            {item.credit && <small>{item.credit}</small>}
          </div>
        )}
      </div>
    </div>
  );
}
