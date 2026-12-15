import React, { useState, useSyncExternalStore } from 'react';
import { Disc3, Pause, Play, Radio, SkipBack, SkipForward, Sliders, Volume2, VolumeX } from 'lucide-react';
import { RADIO_TRACKS, workshopAudio } from '../../utils/workshopAudio';

export default function RadioTougeWidget({ compact = false }) {
  const audioState = useSyncExternalStore(workshopAudio.subscribe, workshopAudio.getState);
  const [mixerOpen, setMixerOpen] = useState(false);

  const currentTrack = audioState.track || RADIO_TRACKS[0];

  const handleToggleAudio = () => {
    workshopAudio.toggleEnabled();
  };

  return (
    <div className={`touge-radio-root ${compact ? 'compact' : ''}`}>
      <button
        type="button"
        className={`touge-radio-power ${audioState.enabled ? 'on' : 'off'}`}
        onClick={handleToggleAudio}
        title={audioState.enabled ? 'Silenciar Audio y Radio Touge FM' : 'Activar Audio y Radio Touge FM'}
        aria-pressed={audioState.enabled}
      >
        {audioState.enabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        <span className="touge-power-lbl">{audioState.enabled ? 'SONIDO ON' : 'ACTIVAR AUDIO'}</span>
      </button>

      <div className={`touge-radio-lcd ${audioState.enabled && !audioState.musicPaused ? 'playing' : ''}`}>
        <div className="touge-lcd-top">
          <span className="touge-freq-badge">
            <Radio size={11} /> {currentTrack.freq}
          </span>
          <span className="touge-vibe-tag">{currentTrack.vibe}</span>
        </div>
        <div className="touge-lcd-track">
          <Disc3 size={13} className={audioState.enabled && !audioState.musicPaused ? 'spin-disc' : ''} />
          <strong>{currentTrack.title}</strong>
        </div>
      </div>

      <div className="touge-radio-btns">
        <button
          type="button"
          className="touge-mini-btn"
          onClick={() => {
            if (!audioState.enabled) workshopAudio.setEnabled(true);
            workshopAudio.prevTrack();
          }}
          title="Emisora anterior"
          aria-label="Emisora anterior"
        >
          <SkipBack size={13} />
        </button>

        <button
          type="button"
          className="touge-mini-btn"
          onClick={() => {
            if (!audioState.enabled) {
              workshopAudio.setEnabled(true);
            } else {
              workshopAudio.toggleMusicPause();
            }
          }}
          title={audioState.musicPaused ? 'Reproducir música' : 'Pausar música'}
          aria-label={audioState.musicPaused ? 'Reproducir música' : 'Pausar música'}
        >
          {!audioState.enabled || audioState.musicPaused ? <Play size={13} /> : <Pause size={13} />}
        </button>

        <button
          type="button"
          className="touge-mini-btn"
          onClick={() => {
            if (!audioState.enabled) workshopAudio.setEnabled(true);
            workshopAudio.nextTrack();
          }}
          title="Siguiente emisora Radio Touge FM"
          aria-label="Siguiente emisora"
        >
          <SkipForward size={13} />
        </button>

        <button
          type="button"
          className={`touge-mini-btn ${mixerOpen ? 'active' : ''}`}
          onClick={() => setMixerOpen((v) => !v)}
          title="Mezclador de volumen (Música / Taller)"
          aria-label="Mezclador de volumen"
          aria-expanded={mixerOpen}
        >
          <Sliders size={13} />
        </button>
      </div>

      {mixerOpen && (
        <div className="touge-mixer-popover" role="dialog" aria-label="Control de volumen Radio Touge FM">
          <div className="touge-mixer-head">
            <strong>RADIO TOUGE FM · MEZCLADOR</strong>
            <button type="button" onClick={() => setMixerOpen(false)} aria-label="Cerrar mezclador">
              ✕
            </button>
          </div>

          <label className="touge-slider-row">
            <span>Música FM ({Math.round(audioState.musicVolume * 100)}%)</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audioState.musicVolume}
              onChange={(e) => workshopAudio.setMusicVolume(Number(e.target.value))}
            />
          </label>

          <label className="touge-slider-row">
            <span>Motor y Herramientas ({Math.round(audioState.sfxVolume * 100)}%)</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audioState.sfxVolume}
              onChange={(e) => workshopAudio.setSfxVolume(Number(e.target.value))}
            />
          </label>

          <div className="touge-station-grid">
            {RADIO_TRACKS.map((tr) => (
              <button
                key={tr.id}
                type="button"
                className={`touge-station-pill ${currentTrack.id === tr.id ? 'active' : ''}`}
                onClick={() => {
                  if (!audioState.enabled) workshopAudio.setEnabled(true);
                  workshopAudio.selectTrack(tr.id);
                }}
              >
                <span>{tr.freq}</span>
                <strong>{tr.title}</strong>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
