import React, { useEffect, useRef, useState } from 'react';
import { Sliders, Volume2, VolumeX, Wrench } from 'lucide-react';
import FourStrokeSim from './simulators/FourStrokeSim';
import PowertrainSim from './simulators/PowertrainSim';
import SteeringDiffSim from './simulators/SteeringDiffSim';
import ControlLoopSim from './simulators/ControlLoopSim';
import WeightTransferTougeSim from './simulators/WeightTransferTougeSim';
import ParkingSim from './simulators/ParkingSim';
import { engineAudio } from '../utils/engineAudio';

const SIM_TABS = [
  {
    id: 'parking-sim',
    kicker: 'Simulador 06 · Conducción Real',
    title: 'Estacionamiento Mazda 3',
    subtitle: '6 desafíos · Escala 1:1 (4,66 m)',
  },
  {
    id: 'weight-touge',
    kicker: 'Simulador 05 · Touge & Lluvia',
    title: 'Pesos, Vaso de Agua y Fricción',
    subtitle: 'RWD vs. Mazda GVC · Física real',
  },
  {
    id: 'four-stroke',
    kicker: 'Simulador 01 · Combustión',
    title: 'Ciclo Otto 4 Tiempos',
    subtitle: 'Chispa APMS · Wiebe · Miller',
  },
  {
    id: 'powertrain',
    kicker: 'Simulador 02 · Transmisión',
    title: 'Marchas, Inercia y Cuesta 12 %',
    subtitle: '5V Volvo · 6V Mazda · EV',
  },
  {
    id: 'steering-diff',
    kicker: 'Simulador 03 · Ruedas y Giro',
    title: 'Dirección 16:1 y Diferencial LSD',
    subtitle: 'Ackermann · Torsen/Discos · Hielo',
  },
  {
    id: 'control-loop',
    kicker: 'Simulador 04 · ECU y Robótica',
    title: 'Lazo PID y OBD-II en Vivo',
    subtitle: 'Abierto vs. ECU vs. PID · Fallas',
  },
];

export default function SimulatorsLab({ activeTab: controlledTab, onChangeTab, onMissionComplete, onOpenGame }) {
  const sectionRef = useRef(null);
  const [localTab, setLocalTab] = useState('parking-sim');
  const activeTab = controlledTab ?? localTab;
  const setActiveTab = onChangeTab ?? setLocalTab;
  const [engMode, setEngMode] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  // Pause rAF loops & audio cleanly whenever the simulator lab scrolls offscreen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries[0]?.isIntersecting ?? true;
        setIsVisible(vis);
        if (!vis) engineAudio.silence();
      },
      { threshold: 0.05 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      engineAudio.silence();
    };
  }, []);

  const toggleAudio = async () => {
    const next = !audioOn;
    const ok = await engineAudio.setEnabled(next);
    setAudioOn(ok);
  };

  return (
    <section id="simuladores" ref={sectionRef} className="mag-section">
      <div className="folio-bar">
        <span className="folio-tag">
          <Sliders size={14} /> Laboratorio Interactivo en Vivo · 6 Bancos Físicos
        </span>
        <span className="folio-num">Pág. 03 — Física en Movimiento</span>
      </div>

      <div className="sec-header">
        <h2 className="sec-title">
          Toca la <em>física real</em> del auto
        </h2>
        <p className="sec-deck">
          Seis bancos de ingeniería y conducción en tiempo real: empieza en <strong>Modo Guiado</strong> con misiones prácticas —incluyendo los <strong>6 desafíos de estacionamiento con el Mazda 3 a escala 1:1 y línea ideal</strong>— o activa el <strong>Modo Banco / Ingeniería</strong> para ver radios Ackermann, ganancias PID, curvas de par/potencia e inyección de fallas OBD-II.
        </p>
      </div>

      <div className="sim-global-bar">
        <div className="segmented-bar" style={{ maxWidth: 460 }}>
          <button type="button" className={`seg-btn ${!engMode ? 'active' : ''}`} onClick={() => setEngMode(false)}>
            Modo Guiado (Misiones)
          </button>
          <button type="button" className={`seg-btn ${engMode ? 'active' : ''}`} onClick={() => setEngMode(true)}>
            <Wrench size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Modo Banco / Ingeniería
          </button>
        </div>

        <button
          type="button"
          className={`audio-toggle-btn ${audioOn ? 'active' : ''}`}
          onClick={toggleAudio}
          aria-pressed={audioOn}
        >
          {audioOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          <span>Sonido de banco (Web Audio): {audioOn ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      <div className="sim-tabs sim-tabs-6" role="tablist" aria-label="Selector de simuladores interactivos">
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

      {activeTab === 'parking-sim' && (
        <ParkingSim engMode={engMode} isVisible={isVisible} onMissionComplete={onMissionComplete} onOpenGame={onOpenGame} />
      )}
      {activeTab === 'weight-touge' && (
        <WeightTransferTougeSim engMode={engMode} isVisible={isVisible} onMissionComplete={onMissionComplete} />
      )}
      {activeTab === 'four-stroke' && (
        <FourStrokeSim engMode={engMode} isVisible={isVisible} onMissionComplete={onMissionComplete} />
      )}
      {activeTab === 'powertrain' && (
        <PowertrainSim engMode={engMode} isVisible={isVisible} onMissionComplete={onMissionComplete} />
      )}
      {activeTab === 'steering-diff' && (
        <SteeringDiffSim engMode={engMode} isVisible={isVisible} onMissionComplete={onMissionComplete} />
      )}
      {activeTab === 'control-loop' && (
        <ControlLoopSim engMode={engMode} isVisible={isVisible} onMissionComplete={onMissionComplete} />
      )}
    </section>
  );
}
