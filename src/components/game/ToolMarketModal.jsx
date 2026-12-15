import React, { useState } from 'react';
import { Award, CheckCircle2, DollarSign, Lock, ShoppingBag, Sparkles, Wrench, X } from 'lucide-react';
import { workshopAudio } from '../../utils/workshopAudio';

export default function ToolMarketModal({
  isOpen,
  onClose,
  toolsCatalog = [],
  ownedTools = [],
  toolSprites = {},
  mentorSprites = {},
  cash = 0,
  unlockedPerks = [],
  onBuyTool,
}) {
  const [selectedToolId, setSelectedToolId] = useState(() => {
    const firstBuyable = toolsCatalog.find((t) => !ownedTools.includes(t.id));
    return firstBuyable?.id || toolsCatalog[0]?.id || null;
  });

  if (!isOpen) return null;

  const selectedTool = toolsCatalog.find((t) => t.id === selectedToolId) || toolsCatalog[0];
  const hasGeneralDiscount = unlockedPerks.includes('perk_ohm_detective');
  const hasObdDiscount = unlockedPerks.includes('perk_can_analyst');
  const hasAnyDiscount = hasGeneralDiscount || hasObdDiscount;

  const getEffectivePrice = (tool) => {
    if (!tool || tool.starter || !tool.price) return 0;
    let factor = 1;
    if (hasGeneralDiscount) factor -= 0.1;
    if (hasObdDiscount && tool.id.startsWith('obd')) factor -= 0.1;
    return Math.round(tool.price * factor);
  };

  return (
    <div className="anime-modal-backdrop" role="dialog" aria-modal="true" aria-label="Mercado de Herramientas del Taller">
      <div className="anime-modal-window market-window">
        <header className="anime-modal-header">
          <div className="anime-modal-title-group">
            <span className="anime-kicker-badge">
              <ShoppingBag size={13} /> PROVEEDOR TÉCNICO · TOUGE TOOLS
            </span>
            <h2>Mercado de Herramientas Profesionales</h2>
          </div>

          <div className="market-header-right">
            {hasAnyDiscount && (
              <span className="market-discount-pill">
                <Award size={13} /> Descuento Academia Activo
              </span>
            )}
            <div className="market-cash-pill">
              <small>CAJA DISPONIBLE</small>
              <strong>${cash.toLocaleString('es-419')}</strong>
            </div>
            <button type="button" className="anime-close-btn" onClick={onClose} aria-label="Cerrar mercado">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="market-body-grid">
          {/* LEFT: TOOL GRID */}
          <div className="market-catalog-grid">
            {toolsCatalog.map((tool) => {
              const isOwned = ownedTools.includes(tool.id) || tool.starter;
              const price = getEffectivePrice(tool);
              const canAfford = cash >= price;
              const sprite = toolSprites[tool.id];
              const isSelected = selectedTool?.id === tool.id;

              return (
                <button
                  key={tool.id}
                  type="button"
                  className={`market-tool-card ${isSelected ? 'selected' : ''} ${isOwned ? 'owned' : ''}`}
                  onClick={() => {
                    setSelectedToolId(tool.id);
                    workshopAudio.playToolSfx(tool.id === 'multimeter' ? 'multimeter' : 'ratchet');
                  }}
                >
                  <div className="market-tool-art">
                    {sprite ? (
                      <img src={sprite} alt={tool.name} />
                    ) : (
                      <Wrench size={34} />
                    )}
                    {isOwned ? (
                      <span className="market-status-tag owned">
                        <CheckCircle2 size={12} /> EN CARRITO
                      </span>
                    ) : (
                      <span className={`market-status-tag price ${canAfford ? 'afford' : 'locked'}`}>
                        {!canAfford && <Lock size={11} />} ${price}
                      </span>
                    )}
                  </div>
                  <div className="market-tool-meta">
                    <small>{tool.category || 'Diagnóstico'}</small>
                    <strong>{tool.name}</strong>
                  </div>
                </button>
              );
            })}
          </div>

          {/* RIGHT: INSPECTOR + KENJI ADVICE + BUY CTA */}
          {selectedTool && (
            <aside className="market-detail-pane">
              <div className="market-detail-hero">
                {toolSprites[selectedTool.id] ? (
                  <img src={toolSprites[selectedTool.id]} alt={selectedTool.name} className="market-hero-sprite" />
                ) : (
                  <Wrench size={48} />
                )}
                <div>
                  <span className="anime-chip">{selectedTool.category || 'Herramienta de Taller'}</span>
                  <h3>{selectedTool.name}</h3>
                  <p className="market-short-desc">{selectedTool.shortDesc}</p>
                </div>
              </div>

              <div className="market-spec-box">
                <h4>¿Cómo funciona en la vida real?</h4>
                <p>{selectedTool.howItWorks}</p>
              </div>

              <div className="market-spec-box highlight">
                <h4>
                  <Sparkles size={14} /> Ventaja en tu Taller
                </h4>
                <p>{selectedTool.unlockBenefit}</p>
              </div>

              <div className="market-kenji-tip">
                <img
                  src={mentorSprites.point || mentorSprites.idle || '/media/volvo-perfil.jpg'}
                  alt="Maestro Kenji"
                />
                <div>
                  <strong>Consejo del Maestro Kenji</strong>
                  <p>
                    {selectedTool.starter
                      ? 'Esta herramienta ya está en tu carrito desde el día 1. Un buen mecánico saca oro de un multímetro, una linterna y la varilla.'
                      : 'Cada diagnóstico honesto paga mejores instrumentos. Con esta herramienta conviertes sospechas en evidencia científica frente al cliente.'}
                  </p>
                </div>
              </div>

              <div className="market-buy-footer">
                {ownedTools.includes(selectedTool.id) || selectedTool.starter ? (
                  <div className="market-owned-banner">
                    <CheckCircle2 size={18} /> Ya equipada en tu carrito de diagnóstico
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={cash < getEffectivePrice(selectedTool)}
                    className="anime-btn-primary market-buy-btn"
                    onClick={() => {
                      const cost = getEffectivePrice(selectedTool);
                      if (cash >= cost) {
                        workshopAudio.playCashRegister();
                        onBuyTool?.(selectedTool.id, cost);
                      }
                    }}
                  >
                    <DollarSign size={16} />
                    {cash >= getEffectivePrice(selectedTool)
                      ? `Comprar para el Taller ($${getEffectivePrice(selectedTool)})`
                      : `Te faltan $${getEffectivePrice(selectedTool) - cash} (Gana diagnosticando honesto)`}
                  </button>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
