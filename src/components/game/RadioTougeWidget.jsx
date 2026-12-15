import React, { useState, useSyncExternalStore } from 'react';
import { Disc3, Pause, Play, Radio, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { RADIO_TRACKS, workshopAudio } from '../../utils/workshopAudio';

/**
 * Compact Radio Touge FM toggle button + expandable studio drawer.
 * Takes up just a single compact button in the header so mobile screens keep maximum playable height!
 */
export default function RadioTougeWidget({ iconOnly = false }) {
  const audioState = useSyncExternalStore(workshopAudio.subscribe, workshopAudio.getState);
  const [open, setOpen] = useState(false);

  const currentTrack = audioState.track || RADIO_TRACKS[0];

  return (
    <div className="touge-radio-compact-wrap">
      <button
        type="button"
        className={`touge-single-btn ${audioState.enabled ? 'on' : 'off'} ${open ? 'open' : ''}`}
        onClick={() => {
          if (!audioState.enabled && !open) {
            workshopAudio.setEnabled(true);
          }
          setOpen((v) => !v);
        }}
        title="Radio Touge FM y Volumen"
        aria-expanded={open}
      >
        {audioState.enabled ? (
          <Volume2 size={15} />
        ) : (
          <VolumeX size={15} />
        )}
        {!iconOnly && (
          <span className="touge-single-lbl">
            {audioState.enabled ? currentTrack.freq : 'Audio'}
          </span>
        )}
      </button>

      {open && (
        <div className="touge-mixer-popover" role="dialog" aria-label="Radio Touge FM">
          <div className="touge-mixer-head">
            <strong>
              <Radio size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              RADIO TOUGE FM · {currentTrack.freq}
            </strong>
            <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar radio">
              ✕
            </button>
          </div>

          <div className="touge-drawer-now">
            <Disc3 size={16} className={audioState.enabled && !audioState.musicPaused ? 'spin-disc' : ''} />
            <div style={{ overflow: 'hidden' }}>
              <strong style={{ display: 'block', fontSize: 12.5 }}>{currentTrack.title}</strong>
              <small style={{ color: '#9aa6bc', fontSize: 10.5 }}>{currentTrack.vibe}</small>
            </div>
          </div>

          <div className="touge-drawer-transport">
            <button
              type="button"
              className={`touge-radio-power ${audioState.enabled ? 'on' : 'off'}`}
              onClick={() => workshopAudio.toggleEnabled()}
            >
              {audioState.enabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
              {audioState.enabled ? 'Sonido ON' : 'Silenciado'}
            </button>

            <button
              type="button"
              className="touge-mini-btn"
              onClick={() => {
                if (!audioState.enabled) workshopAudio.setEnabled(true);
                workshopAudio.prevTrack();
              }}
              aria-label="Emisora anterior"
            >
              <SkipBack size={13} />
            </button>

            <button
              type="button"
              className="touge-mini-btn"
              onClick={() => {
                if (!audioState.enabled) workshopAudio.setEnabled(true);
                else workshopAudio.toggleMusicPause();
              }}
              aria-label={audioState.musicPaused ? 'Reproducir' : 'Pausar'}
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
              aria-label="Siguiente emisora"
            >
              <SkipForward size={13} />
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
