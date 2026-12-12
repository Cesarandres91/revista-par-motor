import React, { useEffect, useState } from 'react';
import MastheadNav from './components/MastheadNav';
import CoverSpread from './components/CoverSpread';
import EngineBayExplorer from './components/EngineBayExplorer';
import CutawayAnatomy from './components/CutawayAnatomy';
import FullCarChassisExplorer from './components/FullCarChassisExplorer';
import PartsEncyclopedia from './components/PartsEncyclopedia';
import SimulatorsLab from './components/SimulatorsLab';
import GarageEvolution from './components/GarageEvolution';
import CollectionRoadmap from './components/CollectionRoadmap';
import { ENGINE_PARTS } from './data/volvoEngineBay';

export default function App() {
  const [theme, setTheme] = useState('light');
  const [exploredIds, setExploredIds] = useState(() => new Set([ENGINE_PARTS[0].id]));
  const [atlasModalPartId, setAtlasModalPartId] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleExplorePart = (partId) => {
    setExploredIds((prev) => {
      if (prev.has(partId)) return prev;
      const next = new Set(prev);
      next.add(partId);
      return next;
    });
  };

  return (
    <div className="magazine-shell">
      <MastheadNav
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        exploredCount={exploredIds.size}
        totalParts={ENGINE_PARTS.length}
      />

      <main>
        <CoverSpread />
        <EngineBayExplorer
          exploredIds={exploredIds}
          onExplorePart={handleExplorePart}
          onOpenAtlasPart={(id) => setAtlasModalPartId(id)}
        />
        <CutawayAnatomy />
        <FullCarChassisExplorer onOpenAtlasPart={(id) => setAtlasModalPartId(id)} />
        <PartsEncyclopedia
          activeModalPartId={atlasModalPartId}
          onOpenPart={(id) => setAtlasModalPartId(id)}
          onCloseModal={() => setAtlasModalPartId(null)}
        />
        <SimulatorsLab />
        <GarageEvolution />
        <CollectionRoadmap />
      </main>

      <footer className="mag-footer">
        <span>PAR MOTOR · EDICIÓN PILOTO Nº 01 · VOLVO 240 → MAZDA 3 2026 → ROBÓTICA</span>
        <span>30 PIEZAS CON FOTOGRAFÍAS REALES · RAYOS X DE CHASIS COMPLETO · 4 SIMULADORES INTERACTIVOS</span>
      </footer>
    </div>
  );
}
