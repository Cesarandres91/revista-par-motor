import React, { useState } from 'react';
import {
  Award,
  Building2,
  Car,
  CheckCircle2,
  Coffee,
  DollarSign,
  Lightbulb,
  Lock,
  ShoppingBag,
  Sparkles,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { workshopAudio } from '../../utils/workshopAudio';

function renderUpgradeIcon(iconKey, size = 34) {
  switch (iconKey) {
    case 'coffee':
      return <Coffee size={size} />;
    case 'lightbulb':
      return <Lightbulb size={size} />;
    case 'zap':
      return <Zap size={size} />;
    case 'sparkles':
      return <Sparkles size={size} />;
    case 'car':
      return <Car size={size} />;
    default:
      return <Building2 size={size} />;
  }
}

export default function ToolMarketModal({
  isOpen,
  onClose,
  toolsCatalog = [],
  ownedTools = [],
  upgradesCatalog = [],
  ownedUpgrades = [],
  toolSprites = {},
  mentorSprites = {},
  cash = 0,
  unlockedPerks = [],
  onBuyTool,
  onBuyUpgrade,
}) {
  const [marketTab, setMarketTab] = useState('tools'); // 'tools' | 'upgrades'
  const [selectedToolId, setSelectedToolId] = useState(() => {
    const firstBuyable = toolsCatalog.find((t) => !ownedTools.includes(t.id));
    return firstBuyable?.id || toolsCatalog[0]?.id || null;
  });
  const [selectedUpgradeId, setSelectedUpgradeId] = useState(() => {
    const firstBuyable = upgradesCatalog.find((u) => !ownedUpgrades.includes(u.id));
    return firstBuyable?.id || upgradesCatalog[0]?.id || null;
  });

  if (!isOpen) return null;

  const selectedTool = toolsCatalog.find((t) => t.id === selectedToolId) || toolsCatalog[0];
  const selectedUpgrade = upgradesCatalog.find((u) => u.id === selectedUpgradeId) || upgradesCatalog[0];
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

  const getUpgradePrice = (upg) => {
    if (!upg || !upg.price) return 0;
    return hasGeneralDiscount ? Math.round(upg.price * 0.9) : upg.price;
  };

  const isToolsTab = marketTab === 'tools';
  const activeItem = isToolsTab ? selectedTool : selectedUpgrade;
  const activeOwned = activeItem
    ? isToolsTab
      ? ownedTools.includes(activeItem.id) || activeItem.starter
      : ownedUpgrades.includes(activeItem.id)
    : false;
  const activePrice = activeItem
    ? isToolsTab
      ? getEffectivePrice(activeItem)
      : getUpgradePrice(activeItem)
    : 0;

  return (
    <div className="anime-modal-backdrop" role="dialog" aria-modal="true" aria-label="Mercado de Herramientas y Mejoras del Taller">
      <div className="anime-modal-window market-window">
        <header className="anime-modal-header">
          <div className="anime-modal-title-group">
            <span className="anime-kicker-badge">
              <ShoppingBag size={13} /> PROVEEDOR TÉCNICO · TOUGE TOOLS &amp; GARAGE
            </span>
            <h2>Mercado de Herramientas y Mejoras del Local</h2>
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

        {/* TAB SWITCHER: TOOLS VS WORKSHOP INFRASTRUCTURE UPGRADES */}
        <div className="market-tab-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={isToolsTab}
            className={`market-tab-btn ${isToolsTab ? 'active' : ''}`}
            onClick={() => setMarketTab('tools')}
          >
            <Wrench size={14} /> Herramientas Pro ({ownedTools.length}/{toolsCatalog.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isToolsTab}
            className={`market-tab-btn ${!isToolsTab ? 'active' : ''}`}
            onClick={() => setMarketTab('upgrades')}
          >
            <Building2 size={14} /> Mejoras del Taller ({ownedUpgrades.length}/{upgradesCatalog.length})
          </button>
        </div>

        <div className="market-body-grid">
          {/* LEFT: CATALOG GRID */}
          <div className="market-catalog-grid">
            {isToolsTab
              ? toolsCatalog.map((tool) => {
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
                        {sprite ? <img src={sprite} alt={tool.name} /> : <Wrench size={34} />}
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
                })
              : upgradesCatalog.map((upg) => {
                  const isOwned = ownedUpgrades.includes(upg.id);
                  const price = getUpgradePrice(upg);
                  const canAfford = cash >= price;
                  const isSelected = selectedUpgrade?.id === upg.id;

                  return (
                    <button
                      key={upg.id}
                      type="button"
                      className={`market-tool-card upgrade-card ${isSelected ? 'selected' : ''} ${isOwned ? 'owned' : ''}`}
                      onClick={() => {
                        setSelectedUpgradeId(upg.id);
                        workshopAudio.playToolSfx('flashlight');
                      }}
                    >
                      <div className="market-tool-art upgrade-art">
                        <span className="market-upgrade-icon-badge">{renderUpgradeIcon(upg.icon, 32)}</span>
                        {isOwned ? (
                          <span className="market-status-tag owned">
                            <CheckCircle2 size={12} /> INSTALADO
                          </span>
                        ) : (
                          <span className={`market-status-tag price ${canAfford ? 'afford' : 'locked'}`}>
                            {!canAfford && <Lock size={11} />} ${price}
                          </span>
                        )}
                      </div>
                      <div className="market-tool-meta">
                        <small>{upg.category}</small>
                        <strong>{upg.name}</strong>
                      </div>
                    </button>
                  );
                })}
          </div>

          {/* RIGHT: INSPECTOR + KENJI ADVICE + BUY CTA */}
          {activeItem && (
            <aside className="market-detail-pane">
              <div className="market-detail-hero">
                {isToolsTab ? (
                  toolSprites[activeItem.id] ? (
                    <img src={toolSprites[activeItem.id]} alt={activeItem.name} className="market-hero-sprite" />
                  ) : (
                    <Wrench size={48} />
                  )
                ) : (
                  <div className="market-hero-upgrade-icon">{renderUpgradeIcon(activeItem.icon, 42)}</div>
                )}
                <div>
                  <span className="anime-chip">{activeItem.category || 'Taller Par Motor'}</span>
                  <h3>{activeItem.name}</h3>
                  <p className="market-short-desc">{activeItem.shortDesc}</p>
                </div>
              </div>

              <div className="market-spec-box">
                <h4>{isToolsTab ? '¿Cómo funciona en la vida real?' : '¿Por qué transforma tu taller?'}</h4>
                <p>{activeItem.howItWorks}</p>
              </div>

              <div className="market-spec-box highlight">
                <h4>
                  <Sparkles size={14} /> Ventaja Permanente en tu Taller
                </h4>
                <p>{activeItem.unlockBenefit}</p>
              </div>

              <div className="market-kenji-tip">
                <img
                  src={mentorSprites.point || mentorSprites.idle || '/media/volvo-perfil.jpg'}
                  alt="Maestro Kenji"
                />
                <div>
                  <strong>Consejo del Maestro Kenji</strong>
                  <p>
                    {isToolsTab
                      ? activeItem.starter
                        ? 'Esta herramienta ya está en tu carrito desde el día 1. Un buen mecánico saca oro de un multímetro, una linterna y la varilla.'
                        : 'Cada diagnóstico honesto paga mejores instrumentos. Con esta herramienta conviertes sospechas en evidencia científica frente al cliente.'
                      : activeItem.kenjiQuote}
                  </p>
                </div>
              </div>

              <div className="market-buy-footer">
                {activeOwned ? (
                  <div className="market-owned-banner">
                    <CheckCircle2 size={18} />{' '}
                    {isToolsTab
                      ? 'Ya equipada en tu carrito de diagnóstico'
                      : 'Mejora instalada y activa en tu taller'}
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={cash < activePrice}
                    className="anime-btn-primary market-buy-btn"
                    onClick={() => {
                      if (cash >= activePrice) {
                        workshopAudio.playCashRegister();
                        if (isToolsTab) {
                          onBuyTool?.(activeItem.id, activePrice);
                        } else {
                          onBuyUpgrade?.(activeItem.id, activePrice);
                        }
                      }
                    }}
                  >
                    <DollarSign size={16} />
                    {cash >= activePrice
                      ? isToolsTab
                        ? `Comprar Herramienta ($${activePrice})`
                        : `Instalar Mejora del Taller ($${activePrice})`
                      : `Te faltan $${activePrice - cash} (Gana diagnosticando honesto)`}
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
