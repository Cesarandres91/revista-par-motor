import React, { useEffect, useState } from 'react';
import MastheadNav from './components/MastheadNav';
import CoverSpread from './components/CoverSpread';
import BeginnerZeroGate from './components/BeginnerZeroGate';
import EngineBayExplorer from './components/EngineBayExplorer';
import CutawayAnatomy from './components/CutawayAnatomy';
import FullCarChassisExplorer from './components/FullCarChassisExplorer';
import PartsEncyclopedia from './components/PartsEncyclopedia';
import SimulatorsLab from './components/SimulatorsLab';
import SymptomDiagnosticHub from './components/SymptomDiagnosticHub';
import GarageEvolution from './components/GarageEvolution';
import CollectionRoadmap from './components/CollectionRoadmap';
import ImageLightbox from './components/ImageLightbox';
import ParkingCornerGameModal from './components/ParkingCornerGameModal';
import WorkshopGameModal from './components/WorkshopGameModal';
import { ENGINE_PARTS } from './data/volvoEngineBay';

const STORAGE_KEY = 'par_motor_progress_v2';

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      engine: new Set(parsed.engine || [ENGINE_PARTS[0].id]),
      chassis: new Set(parsed.chassis || []),
      zero: new Set(parsed.zero || []),
      missions: new Set(parsed.missions || []),
    };
  } catch {
    return null;
  }
}

export default function App() {
  const [theme, setTheme] = useState('light');
  const [atlasModalPartId, setAtlasModalPartId] = useState(null);
  const [lightboxItem, setLightboxItem] = useState(null);
  const [activeSimTab, setActiveSimTab] = useState('parking-sim');
  const [gameModal, setGameModal] = useState({ open: false, mode: 'parking' });
  const [workshopOpen, setWorkshopOpen] = useState(false);

  const openGameModal = (mode = 'parking') => {
    setGameModal({ open: true, mode });
  };

  const initial = loadProgress();
  const [exploredEngine, setExploredEngine] = useState(() => initial?.engine || new Set([ENGINE_PARTS[0].id]));
  const [exploredChassis, setExploredChassis] = useState(() => initial?.chassis || new Set());
  const [zeroChecks, setZeroChecks] = useState(() => initial?.zero || new Set());
  const [completedMissions, setCompletedMissions] = useState(() => initial?.missions || new Set());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          engine: [...exploredEngine],
          chassis: [...exploredChassis],
          zero: [...zeroChecks],
          missions: [...completedMissions],
        }),
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [exploredEngine, exploredChassis, zeroChecks, completedMissions]);

  const addToSet = (setter) => (id) => {
    setter((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const toggleZeroCheck = (id) => {
    setZeroChecks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Global magazine progress across Nivel 0 (4) + Vano Motor (15) + Chasis (15) + Misiones (7) = 41 items
  const progressDone = exploredEngine.size + exploredChassis.size + zeroChecks.size + completedMissions.size;
  const progressTotal = 41;

  return (
    <div className="magazine-shell">
      <MastheadNav
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        progressDone={progressDone}
        progressTotal={progressTotal}
        onOpenGame={openGameModal}
        onOpenWorkshop={() => setWorkshopOpen(true)}
      />

      <main>
        <CoverSpread onOpenLightbox={setLightboxItem} />
        <BeginnerZeroGate checkedItems={zeroChecks} onToggleCheck={toggleZeroCheck} />
        <EngineBayExplorer
          exploredIds={exploredEngine}
          onExplorePart={addToSet(setExploredEngine)}
          onOpenAtlasPart={(id) => setAtlasModalPartId(id)}
          onOpenLightbox={setLightboxItem}
        />
        <CutawayAnatomy onOpenLightbox={setLightboxItem} />
        <FullCarChassisExplorer
          onOpenAtlasPart={(id) => setAtlasModalPartId(id)}
          onExploreChassis={addToSet(setExploredChassis)}
          onOpenLightbox={setLightboxItem}
          onOpenParkingSim={() => openGameModal('parking')}
        />
        <PartsEncyclopedia
          activeModalPartId={atlasModalPartId}
          onOpenPart={(id) => setAtlasModalPartId(id)}
          onCloseModal={() => setAtlasModalPartId(null)}
          onOpenLightbox={setLightboxItem}
          isLightboxOpen={Boolean(lightboxItem) || gameModal.open || workshopOpen}
        />
        <SimulatorsLab
          activeTab={activeSimTab}
          onChangeTab={setActiveSimTab}
          onMissionComplete={addToSet(setCompletedMissions)}
          onOpenGame={openGameModal}
        />
        <SymptomDiagnosticHub onOpenWorkshop={() => setWorkshopOpen(true)} />
        <GarageEvolution onOpenLightbox={setLightboxItem} />
        <CollectionRoadmap />
      </main>

      <ImageLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
      <ParkingCornerGameModal
        isOpen={gameModal.open}
        initialMode={gameModal.mode}
        onClose={() => setGameModal((g) => ({ ...g, open: false }))}
        onMissionComplete={addToSet(setCompletedMissions)}
      />
      <WorkshopGameModal
        isOpen={workshopOpen}
        onClose={() => setWorkshopOpen(false)}
        onOpenDrivingGame={(m) => openGameModal(m)}
        onMissionComplete={addToSet(setCompletedMissions)}
      />

      <footer className="mag-footer">
        <span>PAR MOTOR · EDICIÓN Nº 01 · GARAJE ESCUELA: VOLVO 245 ↔ MAZDA 3 (2026) → ROBÓTICA</span>
        <span>36 FICHAS TÉCNICAS Y REALES · 6 SIMULADORES FÍSICOS · GUÍA ANTI-ESTAFAS DE TALLER</span>
      </footer>
    </div>
  );
}
