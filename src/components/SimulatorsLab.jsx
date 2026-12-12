import React, { useState } from 'react';
import { Sliders } from 'lucide-react';
import FourStrokeSim from './simulators/FourStrokeSim';
import PowertrainSim from './simulators/PowertrainSim';
import SteeringDiffSim from './simulators/SteeringDiffSim';
import ControlLoopSim from './simulators/ControlLoopSim';

const SIM_TABS = [
  {
    id: 'four-stroke',
    kicker: 'Simulador 01 · Combustión',
    title: 'Ciclo de 4 Tiempos',
    subtitle: 'Carburador Volvo vs. Skyactiv-G',
  },
  {
    id: 'powertrain',
    kicker: 'Simulador 02 · Transmisión',
    title: 'Flujo de Potencia y Marchas',
    subtitle: 'RWD (drift) vs. FWD vs. Eléctrico',
  },
  {
    id: 'steering-diff',
    kicker: 'Simulador 03 · Ruedas y Giro',
    title: 'Dirección y Diferencial',
    subtitle: 'Cremallera, Ackermann y curvas',
  },
  {
    id: 'control-loop',
    kicker: 'Simulador 04 · Robótica',
    title: 'Sensores → ECU → Actuadores',
    subtitle: 'Del cable mecánico al control PID',
  },
];

export default function SimulatorsLab() {
  const [activeTab, setActiveTab] = useState('steering-diff');

  return (
    <section id="simuladores" className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <Sliders size={14} /> Laboratorio Interactivo en Vivo · 4 Bancos
        </span>
        <span className="folio-num">Pág. 03 — Física en Movimiento</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          Toca la <em>física del auto</em>
        </h2>
        <p className="sec-deck">
          Leer teoría ayuda, pero girar el volante para ver la cremallera y el diferencial, cambiar marchas, mover RPM y perturbar un lazo de control fija el conocimiento para siempre.
        </p>
      </div>

      <div className="sim-tabs sim-tabs-4" role="tablist" aria-label="Selector de simuladores interactivos">
        {SIM_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`sim-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="sim-tab-kicker">{tab.kicker}</span>
            <strong>{tab.title}</strong>
            <small>{tab.subtitle}</small>
          </button>
        ))}
      </div>

      {activeTab === 'four-stroke' && <FourStrokeSim />}
      {activeTab === 'powertrain' && <PowertrainSim />}
      {activeTab === 'steering-diff' && <SteeringDiffSim />}
      {activeTab === 'control-loop' && <ControlLoopSim />}
    </section>
  );
}
