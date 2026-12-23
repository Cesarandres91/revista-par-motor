/**
 * PAR MOTOR — Workshop Audio Director & 'Radio Touge FM' Sound Engine
 * Zero-dependency ES module (Web Audio API + HTMLAudioElement hybrid).
 *
 * Designed for iOS (Safari/WebKit), Android, and Desktop browsers:
 * - Routes BGM <audio> through a Web Audio GainNode (since HTMLAudioElement.volume is read-only on iOS)
 * - Unlocks WebKit AudioContext & <audio> automatically on first user gesture and recovers from 'interrupted'
 * - Independent Music vs SFX volume buses + instant mute
 * - Real Foley sample playback (with transient slice detection) + procedural fallback synthesis
 * - Zero-allocation real-time 4-cylinder & fault acoustic synthesizer (normal, slow-crank, rough-idle, vacuum-whistle, bearing-hum)
 * - Tactile mechanic tools, 'Papers, Please' verdict stamps, anime dialogue blips, and cash register
 */

const HAS_WINDOW = typeof window !== 'undefined';

const ASSET_BASE = (
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) ||
  '/'
).replace(/\/$/, '');

const IS_IOS =
  typeof navigator !== 'undefined' &&
  (/iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

const STORAGE_KEY = 'par_motor_workshop_audio_v1';

/** Headroom multiplier so 0..1 UI sliders feel natural while keeping BGM energetic and clear. */
const MUSIC_HEADROOM = 0.62;

/**
 * Curated soundtrack for 'Radio Touge FM' & contextual scenes.
 */
export const RADIO_TRACKS = [
  {
    id: 'master_of_this_lane',
    title: 'Master of This Lane',
    vibe: 'Tema Principal · Par Motor Anthem',
    freq: '88.1 FM',
    src: `${ASSET_BASE}/audio/music/master_of_this_lane.mp3`,
    scene: 'title',
  },
  {
    id: 'ghost_in_the_machine',
    title: 'Ghost in the Machine',
    vibe: '2.º Tema Principal · Patio, Touge & Ruta',
    freq: '89.9 FM',
    src: `${ASSET_BASE}/audio/music/ghost_in_the_machine.mp3`,
    scene: 'parking',
  },
  {
    id: 'breath_before_the_bell',
    title: 'Breath Before the Bell',
    vibe: 'Lo-Fi Nocturno · Mercado & Taller',
    freq: '91.1 FM',
    src: `${ASSET_BASE}/audio/music/breath_before_the_bell.mp3`,
    scene: 'market',
  },
  {
    id: 'harbor_streetlights',
    title: 'Harbor Streetlights',
    vibe: 'Synth Nocturno · Recepción de Taller',
    freq: '93.5 FM',
    src: `${ASSET_BASE}/audio/music/harbor_streetlights.mp3`,
    scene: 'reception',
  },
  {
    id: 'asphalt_kingdom',
    title: 'Asphalt Kingdom',
    vibe: 'Groove Urbano · Patio Clásico',
    freq: '95.7 FM',
    src: `${ASSET_BASE}/audio/music/asphalt_kingdom.mp3`,
    scene: 'parking',
  },
  {
    id: 'asphalt_and_steel',
    title: 'Asphalt & Steel',
    vibe: 'Touge Drive · Bajo el Capó & Foso',
    freq: '98.1 FM',
    src: `${ASSET_BASE}/audio/music/asphalt_and_steel.mp3`,
    scene: 'workbench',
  },
  {
    id: 'before_the_clash',
    title: 'Before the Clash',
    vibe: 'Pulso Contrarreloj · Prueba de Ruta',
    freq: '101.9 FM',
    src: `${ASSET_BASE}/audio/music/before_the_clash.mp3`,
    scene: 'roadtest',
  },
  {
    id: 'asphalt_standoff',
    title: 'Asphalt Standoff',
    vibe: 'Alta Tensión · Dictamen & Anti-Estafas',
    freq: '104.5 FM',
    src: `${ASSET_BASE}/audio/music/asphalt_standoff.mp3`,
    scene: 'verdict',
  },
  {
    id: 'cold_canvas',
    title: 'Cold Canvas',
    vibe: 'Ambient Técnico · Academia & Manual',
    freq: '107.3 FM',
    src: `${ASSET_BASE}/audio/music/cold_canvas.mp3`,
    scene: 'academy',
  },
];

/** Maps every scene key (plus aliases) to its default Radio Touge FM track ID. */
const SCENE_TRACK_MAP = {
  title: 'master_of_this_lane',
  menu: 'master_of_this_lane',
  market: 'breath_before_the_bell',
  reception: 'harbor_streetlights',
  workshop: 'master_of_this_lane',
  workbench: 'asphalt_and_steel',
  parking: 'asphalt_kingdom',
  roadtest: 'before_the_clash',
  touge_day: 'asphalt_and_steel',
  touge_mountain: 'before_the_clash',
  touge_night: 'ghost_in_the_machine',
  drift: 'asphalt_standoff',
  rush: 'before_the_clash',
  verdict: 'asphalt_standoff',
  verdict_tension: 'asphalt_standoff',
  academy: 'cold_canvas',
};

/** Real Foley samples copied into public/audio/sfx/ (with graceful Web Audio synthesis fallback). */
const SFX_FILES = {
  stamp_slam: [`${ASSET_BASE}/audio/sfx/shield_slam.ogg`, `${ASSET_BASE}/audio/sfx/anime_bloqueo_1.mp3`],
  desk_knock: [`${ASSET_BASE}/audio/sfx/knuckles_hit.ogg`, `${ASSET_BASE}/audio/sfx/skate_pop.ogg`],
  smoke_hiss: [`${ASSET_BASE}/audio/sfx/spray_hiss.ogg`],
  metal_heavy: [`${ASSET_BASE}/audio/sfx/impactMetal_heavy_000.ogg`],
  whoosh_anime: [`${ASSET_BASE}/audio/sfx/anime_swing_1.mp3`, `${ASSET_BASE}/audio/sfx/swing_whoosh.ogg`],
};

const WHOLE_SAMPLE_KEYS = new Set(['whoosh_anime']);

/** Generates a 0.25s silent 8-bit PCM WAV Blob URL to unlock HTMLAudioElement on iOS Safari. */
let cachedSilentWavUrl = null;
function getSilentWavUrl() {
  if (cachedSilentWavUrl) return cachedSilentWavUrl;
  if (!HAS_WINDOW || typeof URL === 'undefined' || typeof Blob === 'undefined') return '';
  const rate = 8000;
  const samples = rate / 4;
  const buf = new ArrayBuffer(44 + samples);
  const v = new DataView(buf);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) v.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  v.setUint32(4, 36 + samples, true);
  writeStr(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true);
  writeStr(36, 'data');
  v.setUint32(40, samples, true);
  new Uint8Array(buf, 44).fill(128);
  cachedSilentWavUrl = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  return cachedSilentWavUrl;
}

function clamp01(val, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, num));
}

class WorkshopAudioEngine {
  constructor() {
    // User preferences
    this.enabled = true;
    this.musicVolume = 0.65;
    this.sfxVolume = 0.85;

    this._loadPrefs();

    // Radio & Scene state
    this.currentScene = null;
    this.currentTrackId = RADIO_TRACKS[0].id;
    this.musicWanted = false;
    this.musicPaused = false;
    this.musicUnlocked = false;
    this.musicToken = 0;
    this.musicDuckUntil = 0;

    // Web Audio core
    this.ctx = null;
    this.sfxMasterGain = null;
    this.sfxBusIn = null;
    this.noiseBuffer = null;

    // HTMLAudioElement + Web Audio music gain
    this.musicEl = null;
    this.musicGain = null;

    // Decoded SFX buffers: Record<key, Array<{ buffer, slices }>>
    this.decodedSfx = {};
    this.sfxPreloadStarted = false;
    this.sliceCycle = 0;

    // Continuous Engine & Fault Synthesizer nodes
    this.engineNodes = null;
    this.engineActive = false;

    // Dialogue blip anti-spam timestamp
    this.lastBlipMs = 0;

    // iOS stuck-context recovery
    this.ctxStuck = false;
    this.stuckTimer = 0;
    this.lastRebuildMs = 0;

    // Reactive subscribers & cached snapshot (compatible with React 19 useSyncExternalStore)
    this.listeners = new Set();
    this._snapshot = null;

    // Bind public methods so destructuring or passing directly to React hooks works safely
    this.setEnabled = this.setEnabled.bind(this);
    this.toggleEnabled = this.toggleEnabled.bind(this);
    this.isEnabled = this.isEnabled.bind(this);
    this.setMusicVolume = this.setMusicVolume.bind(this);
    this.setSfxVolume = this.setSfxVolume.bind(this);
    this.setSceneMusic = this.setSceneMusic.bind(this);
    this.selectTrack = this.selectTrack.bind(this);
    this.nextTrack = this.nextTrack.bind(this);
    this.prevTrack = this.prevTrack.bind(this);
    this.toggleMusicPause = this.toggleMusicPause.bind(this);
    this.stopMusic = this.stopMusic.bind(this);
    this.getState = this.getState.bind(this);
    this.subscribe = this.subscribe.bind(this);
    this.updateEngine = this.updateEngine.bind(this);
    this.silenceEngine = this.silenceEngine.bind(this);
    this.silence = this.silenceEngine;
    this.playToolSfx = this.playToolSfx.bind(this);
    this.playStamp = this.playStamp.bind(this);
    this.playVoiceBlip = this.playVoiceBlip.bind(this);
    this.playCashRegister = this.playCashRegister.bind(this);
    this.playParkBeep = this.playParkBeep.bind(this);
    this.playClick = this.playClick.bind(this);
    this.playTransitionWhoosh = this.playTransitionWhoosh.bind(this);
    this.playHandbrake = this.playHandbrake.bind(this);
    this.playGearShift = this.playGearShift.bind(this);
    this.playExhaustPop = this.playExhaustPop.bind(this);
    this.playCollisionThud = this.playCollisionThud.bind(this);
    this.ensureDrivingMusic = this.ensureDrivingMusic.bind(this);

    if (HAS_WINDOW) {
      this._configureAudioSession();
      const onGesture = () => this._onUserGesture();
      for (const evt of ['pointerdown', 'touchend', 'click', 'keydown']) {
        window.addEventListener(evt, onGesture, { capture: true, passive: true });
      }
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => this._onVisibilityChange());
      }
      window.addEventListener('pageshow', () => this._onVisibilityChange());
      window.addEventListener('pagehide', () => this._onPageHidden());
    }
  }

  /* ==========================================================================
   * 1. PREFERENCES, STATE & SUBSCRIPTIONS ('Radio Touge FM')
   * ========================================================================== */

  _loadPrefs() {
    if (!HAS_WINDOW) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.enabled === 'boolean') this.enabled = parsed.enabled;
      if (parsed.musicVolume !== undefined) this.musicVolume = clamp01(parsed.musicVolume, 0.65);
      if (parsed.sfxVolume !== undefined) this.sfxVolume = clamp01(parsed.sfxVolume, 0.85);
    } catch {
      // Ignore storage access errors in private/sandboxed frames
    }
  }

  _savePrefs() {
    if (!HAS_WINDOW) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          enabled: this.enabled,
          musicVolume: this.musicVolume,
          sfxVolume: this.sfxVolume,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  _emit() {
    this._snapshot = null;
    const snap = this.getState();
    this.listeners.forEach((fn) => {
      try {
        fn(snap);
      } catch {
        // Prevent one subscriber error from breaking audio engine
      }
    });
  }

  getState() {
    if (this._snapshot) return this._snapshot;
    const idx = Math.max(
      0,
      RADIO_TRACKS.findIndex((t) => t.id === this.currentTrackId)
    );
    const track = RADIO_TRACKS[idx] || RADIO_TRACKS[0];
    const elPlaying = Boolean(this.musicEl && !this.musicEl.paused && this.musicWanted);
    this._snapshot = {
      enabled: this.enabled,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
      scene: this.currentScene,
      trackId: track.id,
      track,
      trackIndex: idx,
      tracks: RADIO_TRACKS,
      musicWanted: this.musicWanted,
      musicPaused: this.musicPaused,
      musicPlaying: Boolean(this.enabled && this.musicWanted && !this.musicPaused && (elPlaying || !this.musicEl)),
      stationLocked: Boolean(this.userStationLocked),
      engineActive: this.engineActive,
    };
    return this._snapshot;
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  isEnabled() {
    return this.enabled;
  }

  setEnabled(next) {
    const target = Boolean(next);
    const changed = this.enabled !== target;
    this.enabled = target;
    this._savePrefs();

    if (target) {
      this._initContext();
      this._wakeContext();
      if (this.ctx && this.sfxMasterGain) {
        const now = this.ctx.currentTime;
        this.sfxMasterGain.gain.cancelScheduledValues(now);
        this.sfxMasterGain.gain.setTargetAtTime(this.sfxVolume, now, 0.03);
      }
      if (this.musicWanted && !this.musicPaused) {
        this._loadAndPlayCurrentTrack(0.45);
      }
    } else {
      // Instant mute of SFX, engine synth, and BGM
      if (this.ctx) {
        const now = this.ctx.currentTime;
        if (this.sfxMasterGain) {
          this.sfxMasterGain.gain.cancelScheduledValues(now);
          this.sfxMasterGain.gain.setTargetAtTime(0, now, 0.018);
        }
        if (this.engineNodes) {
          this.engineNodes.master.gain.cancelScheduledValues(now);
          this.engineNodes.master.gain.setTargetAtTime(0, now, 0.018);
          this.engineActive = false;
        }
        if (this.musicGain) {
          this.musicGain.gain.cancelScheduledValues(now);
          this.musicGain.gain.setTargetAtTime(0, now, 0.02);
        }
      }
      if (this.musicEl) {
        this.musicEl.pause();
      }
    }

    if (changed || target) this._emit();
    return this.enabled;
  }

  toggleEnabled() {
    return this.setEnabled(!this.enabled);
  }

  setMusicVolume(vol) {
    const next = clamp01(vol, this.musicVolume);
    if (next === this.musicVolume) return;
    this.musicVolume = next;
    this._savePrefs();
    this._applyMusicGain(0.08);
    this._emit();
  }

  setSfxVolume(vol) {
    const next = clamp01(vol, this.sfxVolume);
    if (next === this.sfxVolume) return;
    this.sfxVolume = next;
    this._savePrefs();
    if (this.ctx && this.sfxMasterGain && this.enabled) {
      const now = this.ctx.currentTime;
      this.sfxMasterGain.gain.cancelScheduledValues(now);
      this.sfxMasterGain.gain.setTargetAtTime(this.sfxVolume, now, 0.03);
    }
    this._emit();
  }

  /* ==========================================================================
   * 2. WEBKIT / IOS / DESKTOP AUDIO CONTEXT & LIFECYCLE
   * ========================================================================== */

  _configureAudioSession() {
    if (typeof navigator === 'undefined' || !navigator.audioSession) return;
    try {
      navigator.audioSession.type = 'playback';
    } catch {
      // Unsupported on older browsers; safe to ignore
    }
  }

  _getContext() {
    if (!this.ctx && HAS_WINDOW) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    return this.ctx;
  }

  _wakeContext() {
    const ctx = this.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      ctx.resume().catch(() => {});
    }
  }

  _initContext() {
    const ctx = this._getContext();
    if (!ctx) return false;

    if (!this.sfxBusIn) {
      // Studio SFX Mastering Chain: warm low-shelf + tactile presence + peak limiter/compressor
      const sfxMasterGain = ctx.createGain();
      sfxMasterGain.gain.value = this.enabled ? this.sfxVolume : 0;

      const lowWarmth = ctx.createBiquadFilter();
      lowWarmth.type = 'lowshelf';
      lowWarmth.frequency.value = 125;
      lowWarmth.gain.value = 3.2;

      const midCrisp = ctx.createBiquadFilter();
      midCrisp.type = 'peaking';
      midCrisp.frequency.value = 2600;
      midCrisp.Q.value = 1.1;
      midCrisp.gain.value = 2.4;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -13;
      compressor.knee.value = 10;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.14;

      lowWarmth.connect(midCrisp);
      midCrisp.connect(compressor);
      compressor.connect(sfxMasterGain);
      sfxMasterGain.connect(ctx.destination);

      this.sfxBusIn = lowWarmth;
      this.sfxMasterGain = sfxMasterGain;

      // Shared 2-second white-noise buffer reused across engine, tire scrub, smoke, ratchet, etc.
      const bufLen = Math.floor(ctx.sampleRate * 2.0);
      const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = noiseBuf;
    }

    this._wakeContext();

    if (!this.sfxPreloadStarted) {
      this._preloadSamples();
    }
    return true;
  }

  _onUserGesture() {
    if (this.ctxStuck) this._rebuildContext();
    if (!this.enabled) return;

    this._initContext();
    this._unlockMusicElement();

    if (
      this.musicWanted &&
      !this.musicPaused &&
      (!this.musicEl || this.musicEl.paused) &&
      (typeof document === 'undefined' || !document.hidden)
    ) {
      this._loadAndPlayCurrentTrack(0.5);
    }

    this._checkStuckSoon();
  }

  _checkStuckSoon() {
    if (!HAS_WINDOW || !this.ctx || this.ctx.state === 'running' || this.stuckTimer || !this.enabled) {
      return;
    }
    this.stuckTimer = window.setTimeout(() => {
      this.stuckTimer = 0;
      const st = this.ctx && this.ctx.state;
      if (st && st !== 'running' && (typeof document === 'undefined' || !document.hidden)) {
        this.ctxStuck = true;
      }
    }, 950);
  }

  _rebuildContext() {
    this.ctxStuck = false;
    const nowMs = Date.now();
    if (nowMs - this.lastRebuildMs < 800) return;
    this.lastRebuildMs = nowMs;

    const oldCtx = this.ctx;
    const prevTime = this.musicEl ? this.musicEl.currentTime || 0 : 0;

    if (this.musicEl) {
      try {
        this.musicEl.pause();
        this.musicEl.removeAttribute('src');
        this.musicEl.load();
      } catch {
        // Ignore teardown errors
      }
    }

    this.musicEl = null;
    this.musicGain = null;
    this.musicUnlocked = false;
    this.sfxBusIn = null;
    this.sfxMasterGain = null;
    this.engineNodes = null;
    this.engineActive = false;
    this.ctx = null;

    if (oldCtx && typeof oldCtx.close === 'function') {
      oldCtx.close().catch(() => {});
    }

    this._initContext();
    if (this.enabled && this.musicWanted && !this.musicPaused) {
      this._loadAndPlayCurrentTrack(0.5, prevTime);
    }
  }

  _onPageHidden() {
    if (this.musicEl) this.musicEl.pause();
    this.silenceEngine();
    if (this.ctx && IS_IOS) this.ctxStuck = true;
  }

  _onVisibilityChange() {
    if (typeof document !== 'undefined' && document.hidden) {
      this._onPageHidden();
      return;
    }
    if (!this.enabled) return;
    this._wakeContext();
    if (this.musicWanted && !this.musicPaused) {
      this._loadAndPlayCurrentTrack(0.5);
    }
  }

  /* ==========================================================================
   * 3. REAL FOLEY SAMPLE LOADER & TRANSIENT SLICER
   * ========================================================================== */

  _extractTransientSlices(buffer, threshold = 0.04, maxSliceSec = 0.7) {
    const data = buffer.getChannelData(0);
    const sr = buffer.sampleRate;
    const slices = [];

    const winSamples = Math.floor(sr * 0.014);
    const minGapSamples = Math.floor(sr * 0.13);
    const preRollSamples = Math.floor(sr * 0.008);

    let inSound = false;
    let startSample = 0;
    let quietCount = 0;

    for (let i = 0; i < data.length; i += winSamples) {
      let peak = 0;
      const end = Math.min(data.length, i + winSamples);
      for (let j = i; j < end; j++) {
        const abs = Math.abs(data[j]);
        if (abs > peak) peak = abs;
      }

      if (!inSound) {
        if (peak >= threshold) {
          inSound = true;
          startSample = Math.max(0, i - preRollSamples);
          quietCount = 0;
        }
      } else if (peak < threshold * 0.45) {
        quietCount += winSamples;
        if (quietCount >= minGapSamples) {
          const endSample = i - quietCount + Math.floor(sr * 0.06);
          const duration = Math.min(maxSliceSec, (endSample - startSample) / sr);
          if (duration >= 0.07) {
            slices.push({ offset: startSample / sr, duration });
          }
          inSound = false;
        }
      } else {
        quietCount = 0;
      }
    }

    if (inSound) {
      const duration = Math.min(maxSliceSec, (data.length - startSample) / sr);
      if (duration >= 0.07) {
        slices.push({ offset: startSample / sr, duration });
      }
    }

    if (slices.length === 0) {
      return [{ offset: 0, duration: Math.min(maxSliceSec, buffer.duration) }];
    }
    return slices;
  }

  async _preloadSamples() {
    if (this.sfxPreloadStarted || !HAS_WINDOW || typeof fetch !== 'function') return;
    const ctx = this._getContext();
    if (!ctx) return;
    this.sfxPreloadStarted = true;

    const entries = Object.entries(SFX_FILES);
    await Promise.all(
      entries.map(async ([key, urls]) => {
        const maxLen = key === 'smoke_hiss' ? 1.15 : 0.75;
        const decodedList = [];
        for (const url of urls) {
          try {
            const res = await fetch(url);
            if (!res.ok) continue;
            const arr = await res.arrayBuffer();
            const audioBuf = await ctx.decodeAudioData(arr);
            const slices = WHOLE_SAMPLE_KEYS.has(key)
              ? [{ offset: 0, duration: audioBuf.duration }]
              : this._extractTransientSlices(audioBuf, 0.038, maxLen);
            decodedList.push({ buffer: audioBuf, slices });
            // Keep first successfully decoded format (e.g. .ogg on Chrome/Firefox, .mp3 fallback on older iOS)
            break;
          } catch {
            // Try next fallback URL or rely on procedural synthesis
          }
        }
        if (decodedList.length > 0) {
          this.decodedSfx[key] = decodedList;
        }
      })
    );
  }

  _playSample(key, { volume = 0.85, playbackRate = 1.0, delaySec = 0, maxDuration } = {}) {
    if (!this.enabled || !this.ctx || !this.sfxBusIn) return false;
    const list = this.decodedSfx[key];
    if (!list || list.length === 0) return false;

    const item = list[0];
    const slice = item.slices[this.sliceCycle++ % item.slices.length];
    const t = this.ctx.currentTime + delaySec;
    const dur = maxDuration ? Math.min(slice.duration, maxDuration) : slice.duration;

    try {
      const src = this.ctx.createBufferSource();
      src.buffer = item.buffer;
      src.playbackRate.setValueAtTime(playbackRate, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, t);
      const fadeTime = Math.max(0.025, dur * 0.22);
      gain.gain.setValueAtTime(volume, t + Math.max(0.01, dur - fadeTime));
      gain.gain.exponentialRampToValueAtTime(0.002, t + dur);

      src.connect(gain);
      gain.connect(this.sfxBusIn);
      src.start(t, slice.offset, dur);
      return true;
    } catch {
      return false;
    }
  }

  /* ==========================================================================
   * 4. BGM & 'RADIO TOUGE FM' CONTROLLER
   * ========================================================================== */

  _ensureMusicElement() {
    if (!HAS_WINDOW || typeof Audio === 'undefined') return false;
    this._initContext();
    if (!this.musicEl) {
      const el = new Audio();
      el.loop = true;
      el.preload = 'auto';
      el.setAttribute('playsinline', '');
      el.addEventListener('play', () => this._emit());
      el.addEventListener('pause', () => this._emit());

      if (IS_IOS && this.ctx) {
        try {
          const mediaSrc = this.ctx.createMediaElementSource(el);
          const gain = this.ctx.createGain();
          gain.gain.value = this._targetMusicGain();
          mediaSrc.connect(gain);
          gain.connect(this.ctx.destination);
          this.musicGain = gain;
        } catch {
          this.musicGain = null;
          el.volume = Math.min(1, this._targetMusicGain());
        }
      } else {
        this.musicGain = null;
        el.volume = Math.min(1, this._targetMusicGain());
      }
      this.musicEl = el;
      this.musicLoadedTrackId = null;
    }
    return true;
  }

  _unlockMusicElement() {
    if (this.musicUnlocked) return;
    if (!this._ensureMusicElement() || !this.musicEl) return;
    this.musicUnlocked = true;
    const el = this.musicEl;
    if (this.musicWanted || !el.paused) return;

    const silentUrl = getSilentWavUrl();
    if (!silentUrl) return;
    el.src = silentUrl;
    this.musicLoadedTrackId = null;
    el.play()
      .then(() => {
        if (this.musicLoadedTrackId === null) el.pause();
      })
      .catch(() => {
        this.musicUnlocked = false;
      });
  }

  _targetMusicGain() {
    if (!this.enabled || this.musicPaused || !this.musicWanted) return 0;
    return this.musicVolume * MUSIC_HEADROOM;
  }

  _applyMusicGain(rampSec = 0.25) {
    const target = this._targetMusicGain();
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      const g = this.musicGain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(target, now + Math.max(0.02, rampSec));
    } else if (this.musicEl) {
      this.musicEl.volume = Math.min(1, target);
    }
  }

  _duckMusic(durationSec = 0.5) {
    if (!this.ctx || !this.musicGain || !this.enabled || !this.musicWanted || this.musicPaused) {
      return;
    }
    const base = this._targetMusicGain();
    if (base <= 0.01) return;
    const ducked = base * 0.42;
    const now = this.ctx.currentTime;
    const end = Math.max(now + durationSec, this.musicDuckUntil);
    this.musicDuckUntil = end;

    const g = this.musicGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(ducked, now + 0.045);
    g.setValueAtTime(ducked, end);
    g.linearRampToValueAtTime(base, end + 0.45);
  }

  _loadAndPlayCurrentTrack(fadeSec = 0.7, seekSec = null) {
    const track = RADIO_TRACKS.find((t) => t.id === this.currentTrackId) || RADIO_TRACKS[0];
    if (!track) return;
    if (!this._ensureMusicElement() || !this.musicEl) {
      this._emit();
      return;
    }

    const el = this.musicEl;
    const isSameLoaded = this.musicLoadedTrackId === track.id;

    if (!isSameLoaded) {
      el.src = track.src;
      el.loop = true;
      this.musicLoadedTrackId = track.id;
      if (seekSec !== null && seekSec > 0) {
        el.addEventListener(
          'loadedmetadata',
          () => {
            try {
              el.currentTime = seekSec % (el.duration || Infinity);
            } catch {
              // Start from 0 if seek fails
            }
          },
          { once: true }
        );
      }
      if (this.ctx && this.musicGain) {
        const now = this.ctx.currentTime;
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setValueAtTime(0.001, now);
      } else {
        el.volume = Math.min(1, this._targetMusicGain());
      }
    }

    if (!this.enabled || this.musicPaused || !this.musicWanted) {
      this._emit();
      return;
    }

    this._wakeContext();
    this.musicToken++;
    this._applyMusicGain(isSameLoaded && !el.paused ? 0.25 : fadeSec);
    el.play()
      .then(() => {
        this.musicUnlocked = true;
        this._applyMusicGain(0.2);
        this._emit();
      })
      .catch(() => {
        // Blocked until user gesture; _onUserGesture or ensureDrivingMusic will start playback
        this._emit();
      });
  }

  /**
   * Ensures BGM is actively playing during driving/racing gestures without overriding a user-locked station.
   */
  ensureDrivingMusic(sceneKey = 'roadtest') {
    if (!this.enabled) return;
    this._initContext();
    this._wakeContext();
    if (sceneKey && (!this.currentScene || this.currentScene !== sceneKey)) {
      this.setSceneMusic(sceneKey);
    } else {
      this.musicWanted = true;
      if (!this.musicPaused && (!this.musicEl || this.musicEl.paused)) {
        this._loadAndPlayCurrentTrack(0.35);
      } else {
        this._applyMusicGain(0.2);
      }
    }
  }

  /**
   * Switches BGM according to the active game context/scene:
   * 'title' | 'reception' | 'parking' | 'workbench' | 'roadtest' | 'verdict' | 'market' | 'academy'
   * (Also accepts 'menu', 'workshop', 'verdict_tension', or null/'off' to fade out).
   */
  setSceneMusic(sceneKey, { force = false } = {}) {
    if (!sceneKey || sceneKey === 'off' || sceneKey === 'none') {
      this.stopMusic(0.6);
      return;
    }

    const normalized = String(sceneKey).toLowerCase();
    this.currentScene = normalized;

    // Respect the player's manually selected Radio Touge FM station unless forced
    if (this.userStationLocked && !force) {
      this.musicWanted = true;
      this._emit();
      return;
    }

    const mappedTrackId = SCENE_TRACK_MAP[normalized] || RADIO_TRACKS[0].id;
    const sameTrackPlaying =
      this.musicWanted &&
      !this.musicPaused &&
      this.currentTrackId === mappedTrackId &&
      this.musicEl &&
      !this.musicEl.paused;

    this.currentTrackId = mappedTrackId;
    this.musicWanted = true;

    if (sameTrackPlaying) {
      this._applyMusicGain(0.35);
      this._emit();
      return;
    }

    this._loadAndPlayCurrentTrack(0.8);
    this._emit();
  }

  /** Selects a specific track by ID on 'Radio Touge FM'. */
  selectTrack(trackId) {
    const found = RADIO_TRACKS.find((t) => t.id === trackId);
    if (!found) return;
    this.userStationLocked = true;
    this.currentTrackId = found.id;
    this.musicWanted = true;
    this.musicPaused = false;
    this._playRadioTuneClick();
    this._loadAndPlayCurrentTrack(0.35);
    this._emit();
  }

  /** Cycles to the next station/track on 'Radio Touge FM'. */
  nextTrack() {
    const idx = RADIO_TRACKS.findIndex((t) => t.id === this.currentTrackId);
    const nextIdx = (idx + 1) % RADIO_TRACKS.length;
    this.userStationLocked = true;
    this.currentTrackId = RADIO_TRACKS[nextIdx].id;
    this.musicWanted = true;
    this.musicPaused = false;
    this._playRadioTuneClick();
    this._loadAndPlayCurrentTrack(0.35);
    this._emit();
    return RADIO_TRACKS[nextIdx];
  }

  /** Cycles to the previous station/track on 'Radio Touge FM'. */
  prevTrack() {
    const idx = RADIO_TRACKS.findIndex((t) => t.id === this.currentTrackId);
    const prevIdx = (idx - 1 + RADIO_TRACKS.length) % RADIO_TRACKS.length;
    this.userStationLocked = true;
    this.currentTrackId = RADIO_TRACKS[prevIdx].id;
    this.musicWanted = true;
    this.musicPaused = false;
    this._playRadioTuneClick();
    this._loadAndPlayCurrentTrack(0.35);
    this._emit();
    return RADIO_TRACKS[prevIdx];
  }

  /** Pauses or resumes 'Radio Touge FM' BGM without muting tool/engine SFX. */
  toggleMusicPause() {
    if (!this.musicWanted) {
      this.musicWanted = true;
      this.musicPaused = false;
      this._loadAndPlayCurrentTrack(0.45);
      this._emit();
      return false;
    }

    this.musicPaused = !this.musicPaused;
    if (this.musicPaused) {
      const token = ++this.musicToken;
      this._applyMusicGain(0.14);
      if (HAS_WINDOW) {
        window.setTimeout(() => {
          if (token === this.musicToken && this.musicPaused && this.musicEl) {
            this.musicEl.pause();
            this._emit();
          }
        }, 160);
      } else if (this.musicEl) {
        this.musicEl.pause();
      }
    } else {
      this._loadAndPlayCurrentTrack(0.4);
    }
    this._emit();
    return this.musicPaused;
  }

  stopMusic(fadeSec = 0.5) {
    this.musicWanted = false;
    this.currentScene = null;
    const token = ++this.musicToken;
    if (!this.musicEl) {
      this._emit();
      return;
    }
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
      this.musicGain.gain.linearRampToValueAtTime(0, now + fadeSec);
      if (HAS_WINDOW) {
        window.setTimeout(() => {
          if (token === this.musicToken && this.musicEl) {
            this.musicEl.pause();
            this._emit();
          }
        }, fadeSec * 1000 + 50);
      }
    } else {
      this.musicEl.pause();
    }
    this._emit();
  }

  /** Subtle analog FM tuner dial click + 35ms static wisp when switching tracks. */
  _playRadioTuneClick() {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    const t = this.ctx.currentTime;
    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1150, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.025);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
      osc.connect(g);
      g.connect(this.sfxBusIn);
      osc.start(t);
      osc.stop(t + 0.03);

      if (this.noiseBuffer) {
        const nSrc = this.ctx.createBufferSource();
        nSrc.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2800;
        bp.Q.value = 1.8;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.045, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
        nSrc.connect(bp);
        bp.connect(ng);
        ng.connect(this.sfxBusIn);
        nSrc.start(t, Math.random() * 0.8, 0.06);
      }
    } catch {
      // Ignore radio click failure
    }
  }

  /* ==========================================================================
   * 5. CONTINUOUS ENGINE & MECHANICAL FAULT SYNTHESIZER
   * ========================================================================== */

  _ensureEngineGraph() {
    if (this.engineNodes) return true;
    if (!this._initContext() || !this.ctx || !this.sfxBusIn) return false;

    try {
      const ctx = this.ctx;

      // Master output of the continuous engine & fault graph
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(this.sfxBusIn);

      // Engine core combustion block -> dynamic lowpass filter -> coreGain -> master
      const coreFilter = ctx.createBiquadFilter();
      coreFilter.type = 'lowpass';
      coreFilter.frequency.value = 320;
      coreFilter.Q.value = 2.5;

      const coreGain = ctx.createGain();
      coreGain.gain.value = 0.85;
      coreFilter.connect(coreGain);
      coreGain.connect(master);

      // 4-cylinder primary firing oscillator (2 power strokes/rev = RPM / 30 Hz)
      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.value = 30;
      const g1 = ctx.createGain();
      g1.gain.value = 0.25;
      osc1.connect(g1);
      g1.connect(coreFilter);

      // Sub-harmonic crankshaft / exhaust resonance (0.5x firing frequency)
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 15;
      const g2 = ctx.createGain();
      g2.gain.value = 0.34;
      osc2.connect(g2);
      g2.connect(coreFilter);

      // Induction / starter gear whine harmonic (2x firing frequency or ~195 Hz starter gear)
      const osc3 = ctx.createOscillator();
      osc3.type = 'sawtooth';
      osc3.frequency.value = 60;
      const g3 = ctx.createGain();
      g3.gain.value = 0.08;
      osc3.connect(g3);
      g3.connect(coreFilter);

      // Native C++ thread LFO for 'slow-crank' voltage sag & 'rough-idle' P0171 surge/misfire
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 2.0;

      const lfoToFreq1 = ctx.createGain();
      lfoToFreq1.gain.value = 0;
      const lfoToFreq3 = ctx.createGain();
      lfoToFreq3.gain.value = 0;
      const lfoToAmp = ctx.createGain();
      lfoToAmp.gain.value = 0;

      lfo.connect(lfoToFreq1);
      lfo.connect(lfoToFreq3);
      lfo.connect(lfoToAmp);
      lfoToFreq1.connect(osc1.frequency);
      lfoToFreq3.connect(osc3.frequency);
      lfoToAmp.connect(coreGain.gain);

      // Subtle Contacto II ('ON') throttle-body PWM / fuel-rail electric micro-hum
      const elecOsc = ctx.createOscillator();
      elecOsc.type = 'sine';
      elecOsc.frequency.value = 440;
      const elecGain = ctx.createGain();
      elecGain.gain.value = 0;
      elecOsc.connect(elecGain);
      elecGain.connect(master);

      // Fault Layer A: 'vacuum-whistle' (post-MAF intake leak whistle + narrowband turbulent hiss)
      const whistleOsc = ctx.createOscillator();
      whistleOsc.type = 'sine';
      whistleOsc.frequency.value = 3120;
      const whistleOscGain = ctx.createGain();
      whistleOscGain.gain.value = 0;
      whistleOsc.connect(whistleOscGain);
      whistleOscGain.connect(master);

      // Fault Layer B: 'bearing-hum' (wheel bearing cabin resonance ~115-190 Hz + wheel-beat LFO)
      const bearingOsc = ctx.createOscillator();
      bearingOsc.type = 'sawtooth';
      bearingOsc.frequency.value = 145;
      const bearingFilter = ctx.createBiquadFilter();
      bearingFilter.type = 'bandpass';
      bearingFilter.frequency.value = 155;
      bearingFilter.Q.value = 5.2;
      const bearingGain = ctx.createGain();
      bearingGain.gain.value = 0;
      bearingOsc.connect(bearingFilter);
      bearingFilter.connect(bearingGain);
      bearingGain.connect(master);

      // Looping white noise source feeding Tire Scrub AND Vacuum Hiss filters
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.noiseBuffer;
      noiseSrc.loop = true;

      const tireBand = ctx.createBiquadFilter();
      tireBand.type = 'bandpass';
      tireBand.frequency.value = 1420;
      tireBand.Q.value = 3.6;
      const tireGain = ctx.createGain();
      tireGain.gain.value = 0;
      noiseSrc.connect(tireBand);
      tireBand.connect(tireGain);
      tireGain.connect(master);

      const vacNoiseBand = ctx.createBiquadFilter();
      vacNoiseBand.type = 'bandpass';
      vacNoiseBand.frequency.value = 3350;
      vacNoiseBand.Q.value = 7.5;
      const vacNoiseGain = ctx.createGain();
      vacNoiseGain.gain.value = 0;
      noiseSrc.connect(vacNoiseBand);
      vacNoiseBand.connect(vacNoiseGain);
      vacNoiseGain.connect(master);

      // Sport induction growl formant (DOHC / sporty throttle throatiness)
      const inductionFilter = ctx.createBiquadFilter();
      inductionFilter.type = 'bandpass';
      inductionFilter.frequency.value = 520;
      inductionFilter.Q.value = 3.2;
      const inductionGain = ctx.createGain();
      inductionGain.gain.value = 0.14;
      osc1.connect(inductionFilter);
      osc3.connect(inductionFilter);
      inductionFilter.connect(inductionGain);
      inductionGain.connect(master);

      // Resonant Tire Squeal Oscillator (authentic rubber slip / drift / handbrake screech)
      const squealOsc = ctx.createOscillator();
      squealOsc.type = 'sawtooth';
      squealOsc.frequency.value = 1180;
      const squealFilter = ctx.createBiquadFilter();
      squealFilter.type = 'bandpass';
      squealFilter.frequency.value = 1450;
      squealFilter.Q.value = 6.5;
      const squealGain = ctx.createGain();
      squealGain.gain.value = 0;
      squealOsc.connect(squealFilter);
      squealFilter.connect(squealGain);
      squealGain.connect(master);

      // Off-road gravel / shoulder grass rumble filter
      const gravelFilter = ctx.createBiquadFilter();
      gravelFilter.type = 'bandpass';
      gravelFilter.frequency.value = 240;
      gravelFilter.Q.value = 1.6;
      const gravelGain = ctx.createGain();
      gravelGain.gain.value = 0;
      noiseSrc.connect(gravelFilter);
      gravelFilter.connect(gravelGain);
      gravelGain.connect(master);

      // Turbocharger compressor spool whistle
      const turboOsc = ctx.createOscillator();
      turboOsc.type = 'sine';
      turboOsc.frequency.value = 2600;
      const turboGain = ctx.createGain();
      turboGain.gain.value = 0;
      turboOsc.connect(turboGain);
      turboGain.connect(master);

      osc1.start();
      osc2.start();
      osc3.start();
      lfo.start();
      elecOsc.start();
      whistleOsc.start();
      bearingOsc.start();
      squealOsc.start();
      turboOsc.start();
      noiseSrc.start();

      this.engineNodes = {
        master,
        coreFilter,
        coreGain,
        osc1,
        osc2,
        osc3,
        g1,
        g2,
        g3,
        lfo,
        lfoToFreq1,
        lfoToFreq3,
        lfoToAmp,
        elecOsc,
        elecGain,
        whistleOsc,
        whistleOscGain,
        bearingOsc,
        bearingFilter,
        bearingGain,
        tireBand,
        tireGain,
        vacNoiseBand,
        vacNoiseGain,
        inductionFilter,
        inductionGain,
        squealOsc,
        squealFilter,
        squealGain,
        gravelFilter,
        gravelGain,
        turboOsc,
        turboGain,
      };
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Updates continuous engine & diagnostic fault acoustics in real time.
   * Safe to call inside a 60fps requestAnimationFrame loop (zero allocations).
   *
   * @param {Object} params
   * @param {number} [params.rpm=850]
   * @param {number} [params.throttle=0.15] 0..1
   * @param {'OFF'|'ACC'|'ON'|'CRANK'|'START'|'RUN'} [params.ignitionState='RUN']
   * @param {'normal'|'slow-crank'|'rough-idle'|'vacuum-whistle'|'bearing-hum'} [params.faultEffect='normal']
   * @param {number} [params.tireScrub=0] 0..1 lateral tire slip / road-test load
   * @param {number} [params.lateralLoad] Optional 0..1 explicit wheel-bearing load
   * @param {boolean} [params.revCut=false]
   * @param {boolean} [params.electric=false]
   */
  updateEngine({
    rpm = 850,
    throttle = 0.15,
    ignitionState = 'RUN',
    faultEffect = 'normal',
    tireScrub = 0,
    driftSlip = 0,
    handbrake = false,
    offRoad = false,
    turboBoost = 0,
    engineBrake = false,
    lateralLoad,
    revCut = false,
    electric = false,
  } = {}) {
    if (!this.enabled) return;
    if (!this._ensureEngineGraph() || !this.ctx || !this.engineNodes) return;
    this._wakeContext();

    const n = this.engineNodes;
    const t = this.ctx.currentTime;
    const ign = String(ignitionState || 'RUN').toUpperCase();

    // 1. Key OFF or ACC -> complete silence
    if (ign === 'OFF' || ign === 'ACC') {
      this.silenceEngine();
      return;
    }

    // 2. Key ON (Contacto II without starting engine) -> silent combustion, subtle throttle-body micro-hum
    if (ign === 'ON') {
      n.master.gain.setTargetAtTime(0.08, t, 0.05);
      n.coreGain.gain.setTargetAtTime(0.0, t, 0.04);
      n.lfoToAmp.gain.setTargetAtTime(0.0, t, 0.03);
      n.whistleOscGain.gain.setTargetAtTime(0.0, t, 0.04);
      n.vacNoiseGain.gain.setTargetAtTime(0.0, t, 0.04);
      n.bearingGain.gain.setTargetAtTime(0.0, t, 0.04);
      n.tireGain.gain.setTargetAtTime(0.0, t, 0.04);
      n.elecOsc.frequency.setTargetAtTime(465, t, 0.05);
      n.elecGain.gain.setTargetAtTime(0.016, t, 0.06);
      if (!this.engineActive) {
        this.engineActive = true;
        this._emit();
      }
      return;
    }

    // Key in CRANK / START / RUN
    n.elecGain.gain.setTargetAtTime(0.0, t, 0.04);

    const fault = String(faultEffect || 'normal').toLowerCase();
    const clampedThrottle = Math.max(0, Math.min(1, Number(throttle) || 0));
    const clampedScrub = Math.max(0, Math.min(1, Number(tireScrub) || 0));
    const clampedRpm = Math.max(0, Math.min(8500, Number(rpm) || 0));

    // 3. 'slow-crank' fault: heavy battery voltage drop ("ñiiou... ñiiou...")
    if (fault === 'slow-crank' || (ign === 'CRANK' && clampedRpm < 360)) {
      const sagRate = fault === 'slow-crank' ? 1.75 : 3.4;
      n.master.gain.setTargetAtTime(0.22, t, 0.04);
      n.coreGain.gain.setTargetAtTime(0.58, t, 0.04);

      n.osc1.type = 'sawtooth';
      n.osc1.frequency.setTargetAtTime(fault === 'slow-crank' ? 36 : 52, t, 0.04);
      n.osc2.frequency.setTargetAtTime(fault === 'slow-crank' ? 18 : 26, t, 0.04);
      n.osc3.type = 'square';
      n.osc3.frequency.setTargetAtTime(fault === 'slow-crank' ? 178 : 235, t, 0.04);
      n.g3.gain.setTargetAtTime(0.19, t, 0.04);
      n.coreFilter.frequency.setTargetAtTime(fault === 'slow-crank' ? 420 : 580, t, 0.05);

      // Deep compression-hump pitch & amplitude modulation
      n.lfo.frequency.setTargetAtTime(sagRate, t, 0.04);
      n.lfoToFreq1.gain.setTargetAtTime(fault === 'slow-crank' ? 11 : 7, t, 0.04);
      n.lfoToFreq3.gain.setTargetAtTime(fault === 'slow-crank' ? 46 : 26, t, 0.04);
      n.lfoToAmp.gain.setTargetAtTime(0.36, t, 0.04);

      n.whistleOscGain.gain.setTargetAtTime(0.0, t, 0.04);
      n.vacNoiseGain.gain.setTargetAtTime(0.0, t, 0.04);
      n.bearingGain.gain.setTargetAtTime(0.0, t, 0.04);
      n.tireGain.gain.setTargetAtTime(0.0, t, 0.04);

      if (!this.engineActive) {
        this.engineActive = true;
        this._emit();
      }
      return;
    }

    if (clampedRpm < 70) {
      this.silenceEngine();
      return;
    }

    if (!this.engineActive) {
      this.engineActive = true;
      this._emit();
    }

    // 4. Normal / running 4-cylinder engine foundation with induction roar & engine braking growl
    const clampedDrift = Math.max(0, Math.min(1, Number(driftSlip) || 0));
    const masterLevel = revCut ? 0.08 : 0.18 + clampedThrottle * 0.14 + (engineBrake ? 0.05 : 0);
    n.master.gain.setTargetAtTime(masterLevel, t, 0.035);
    n.coreGain.gain.setTargetAtTime(0.88, t, 0.035);

    if (electric) {
      const whine = 120 + (clampedRpm / 9000) * 620;
      n.osc1.type = 'sine';
      n.osc1.frequency.setTargetAtTime(whine, t, 0.04);
      n.osc2.frequency.setTargetAtTime(whine * 0.5, t, 0.04);
      n.osc3.type = 'sine';
      n.osc3.frequency.setTargetAtTime(whine * 1.5, t, 0.04);
      n.g3.gain.setTargetAtTime(0.05, t, 0.04);
      n.coreFilter.frequency.setTargetAtTime(900 + clampedRpm * 0.12, t, 0.05);
      n.inductionGain.gain.setTargetAtTime(0.0, t, 0.04);
    } else {
      const firingHz = Math.max(22, clampedRpm / 30);
      n.osc1.type = 'sawtooth';
      n.osc1.frequency.setTargetAtTime(firingHz, t, 0.03);
      n.osc2.frequency.setTargetAtTime(firingHz * 0.5, t, 0.03);
      n.osc3.type = 'sawtooth';
      n.osc3.frequency.setTargetAtTime(firingHz * 2.0, t, 0.03);
      n.g3.gain.setTargetAtTime(0.08 + clampedThrottle * 0.12 + (engineBrake ? 0.06 : 0), t, 0.035);
      n.coreFilter.frequency.setTargetAtTime(
        260 + clampedThrottle * 820 + (clampedRpm / 6500) * 780 + (engineBrake ? 240 : 0),
        t,
        0.045
      );
      // Sport DOHC induction throatiness opening up with RPM and load
      const indFreq = 380 + (clampedRpm / 7500) * 1450 + clampedThrottle * 320;
      n.inductionFilter.frequency.setTargetAtTime(indFreq, t, 0.04);
      n.inductionGain.gain.setTargetAtTime(
        0.08 + clampedThrottle * 0.18 + (engineBrake ? 0.1 : 0),
        t,
        0.04
      );
    }

    // Turbo spool whistle under boost
    const boostAmt = Math.max(0, Math.min(1, Number(turboBoost) || 0));
    if (boostAmt > 0.04 && clampedThrottle > 0.2) {
      const spoolHz = 2300 + (clampedRpm / 7000) * 2400 + boostAmt * 500;
      n.turboOsc.frequency.setTargetAtTime(spoolHz, t, 0.06);
      n.turboGain.gain.setTargetAtTime(boostAmt * clampedThrottle * 0.045, t, 0.06);
    } else {
      n.turboGain.gain.setTargetAtTime(0, t, 0.05);
    }

    // Off-road shoulder / grass gravel chatter
    if (offRoad) {
      n.gravelFilter.frequency.setTargetAtTime(210 + (clampedRpm / 6000) * 160, t, 0.05);
      n.gravelGain.gain.setTargetAtTime(0.24, t, 0.04);
    } else {
      n.gravelGain.gain.setTargetAtTime(0, t, 0.05);
    }

    // 5. Fault Effect Modulation Layers
    if (fault === 'rough-idle') {
      // Lean P0171 / vacuum misfire: unstable at low RPM & closed throttle, smooths out at cruise
      const rpmFactor = Math.max(0, 1 - Math.max(0, (clampedRpm - 980) / 1450));
      const throttleFactor = Math.max(0.12, 1 - clampedThrottle * 0.95);
      const roughness = rpmFactor * throttleFactor;

      // Irregular hunting flutter around 2.35 Hz
      const jitterRate = 2.25 + Math.sin(t * 1.7) * 0.45;
      n.lfo.frequency.setTargetAtTime(jitterRate, t, 0.05);
      n.lfoToFreq1.gain.setTargetAtTime(5.8 * roughness, t, 0.04);
      n.lfoToFreq3.gain.setTargetAtTime(11.5 * roughness, t, 0.04);
      n.lfoToAmp.gain.setTargetAtTime(0.38 * roughness, t, 0.04);
    } else {
      n.lfoToFreq1.gain.setTargetAtTime(0, t, 0.04);
      n.lfoToFreq3.gain.setTargetAtTime(0, t, 0.04);
      n.lfoToAmp.gain.setTargetAtTime(0, t, 0.04);
    }

    if (fault === 'vacuum-whistle') {
      // Post-MAF intake vacuum leak: highest vacuum at idle/low throttle, whistling around 3.1 kHz
      const manifoldVacuum = Math.max(0.18, 1 - clampedThrottle * 0.78);
      const whistleFreq = 3040 + clampedThrottle * 310 + (clampedRpm / 6000) * 180;
      n.whistleOsc.frequency.setTargetAtTime(whistleFreq, t, 0.05);
      n.whistleOscGain.gain.setTargetAtTime(0.055 * manifoldVacuum, t, 0.05);
      n.vacNoiseBand.frequency.setTargetAtTime(whistleFreq + 180, t, 0.05);
      n.vacNoiseGain.gain.setTargetAtTime(0.16 * manifoldVacuum, t, 0.05);
    } else {
      n.whistleOscGain.gain.setTargetAtTime(0, t, 0.04);
      n.vacNoiseGain.gain.setTargetAtTime(0, t, 0.04);
    }

    if (fault === 'bearing-hum') {
      // Worn wheel hub bearing: deep cyclic cabin drone ('uuuuuh') proportional to speed & lateral load
      const load =
        lateralLoad !== undefined
          ? clamp01(lateralLoad, 0.5)
          : clampedScrub > 0
            ? clampedScrub
            : 0.45;
      const speedFactor = Math.max(0.35, Math.min(1.4, clampedRpm / 2600));
      const droneHz = 118 + speedFactor * 52;
      n.bearingOsc.frequency.setTargetAtTime(droneHz, t, 0.06);
      n.bearingFilter.frequency.setTargetAtTime(droneHz * 1.12, t, 0.06);
      n.bearingGain.gain.setTargetAtTime(load * 0.48, t, 0.06);
      // Keep tire hiss subtle during bearing test so the low hum is unmistakable
      n.tireGain.gain.setTargetAtTime(clampedScrub * 0.06, t, 0.05);
    } else {
      n.bearingGain.gain.setTargetAtTime(0, t, 0.04);
      // Progressive tire scrub + realistic Drift / Handbrake rubber screech!
      const totalSlip = Math.min(1, Math.max(clampedScrub, clampedDrift, handbrake && clampedScrub > 0.08 ? 0.85 : 0));
      n.tireBand.frequency.setTargetAtTime(980 + totalSlip * 680, t, 0.035);
      n.tireGain.gain.setTargetAtTime(totalSlip * 0.32, t, 0.035);

      const squealIntensity = Math.max(clampedDrift * 0.95, handbrake && totalSlip > 0.15 ? 0.85 : clampedScrub > 0.55 ? (clampedScrub - 0.5) * 1.1 : 0);
      if (squealIntensity > 0.03 && !offRoad) {
        const sqHz = (handbrake ? 1340 : 1120) + squealIntensity * 420 + Math.sin(t * 17) * 28;
        n.squealOsc.frequency.setTargetAtTime(sqHz, t, 0.03);
        n.squealFilter.frequency.setTargetAtTime(sqHz * 1.08, t, 0.03);
        n.squealGain.gain.setTargetAtTime(Math.min(0.16, squealIntensity * 0.14), t, 0.03);
      } else {
        n.squealGain.gain.setTargetAtTime(0, t, 0.04);
      }
    }
  }

  silenceEngine() {
    if (this.ctx && this.engineNodes) {
      const t = this.ctx.currentTime;
      this.engineNodes.master.gain.setTargetAtTime(0, t, 0.04);
      this.engineNodes.tireGain.gain.setTargetAtTime(0, t, 0.04);
      this.engineNodes.squealGain.gain.setTargetAtTime(0, t, 0.04);
      this.engineNodes.gravelGain.gain.setTargetAtTime(0, t, 0.04);
      this.engineNodes.turboGain.gain.setTargetAtTime(0, t, 0.04);
      this.engineNodes.whistleOscGain.gain.setTargetAtTime(0, t, 0.04);
      this.engineNodes.vacNoiseGain.gain.setTargetAtTime(0, t, 0.04);
      this.engineNodes.bearingGain.gain.setTargetAtTime(0, t, 0.04);
      this.engineNodes.elecGain.gain.setTargetAtTime(0, t, 0.04);
    }
    if (this.engineActive) {
      this.engineActive = false;
      this._emit();
    }
  }

  /* ==========================================================================
   * 6. TACTILE WORKSHOP TOOLS & INSTRUMENTATION ('playToolSfx')
   * ========================================================================== */

  /**
   * Plays tactile mechanic tool & diagnostic bench sounds:
   * 'flashlight' | 'dipstick' | 'multimeter' | 'obd' | 'smoke' | 'co2' |
   * 'lift' | 'torque' | 'ratchet' | 'ignition_on' | 'crank_start'
   */
  playToolSfx(type) {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    const kind = String(type || '').toLowerCase();
    const ctx = this.ctx;
    const out = this.sfxBusIn;
    const t = ctx.currentTime;

    try {
      switch (kind) {
        case 'flashlight': {
          // Crisp dual-stage mechanical latch click
          this._synthClickPulse(t, 1520, 310, 0.019, 0.22, 'square');
          this._synthNoiseBurst(t, 3800, 2.2, 0.012, 0.14);
          this._synthClickPulse(t + 0.032, 1080, 480, 0.014, 0.13, 'triangle');
          break;
        }

        case 'dipstick': {
          // Rubber O-ring pop + thin steel blade sliding smoothly through guide tube
          this._synthClickPulse(t, 260, 105, 0.025, 0.16, 'sine');
          if (this.noiseBuffer) {
            const src = ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.Q.value = 6.8;
            bp.frequency.setValueAtTime(1750, t + 0.015);
            bp.frequency.exponentialRampToValueAtTime(4400, t + 0.21);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(0.15, t + 0.045);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
            src.connect(bp);
            bp.connect(g);
            g.connect(out);
            src.start(t, Math.random() * 0.5, 0.25);
          }
          // Delicate steel blade resonant ring
          const ring = ctx.createOscillator();
          const rg = ctx.createGain();
          ring.type = 'sine';
          ring.frequency.setValueAtTime(3280, t + 0.03);
          ring.frequency.linearRampToValueAtTime(3460, t + 0.2);
          rg.gain.setValueAtTime(0.035, t + 0.03);
          rg.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);
          ring.connect(rg);
          rg.connect(out);
          ring.start(t + 0.03);
          ring.stop(t + 0.23);
          break;
        }

        case 'multimeter': {
          // Probe tip micro-scratch + 2.4kHz Fluke piezo continuity beep
          this._synthNoiseBurst(t, 4500, 3.0, 0.01, 0.07);
          const osc = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(2400, t + 0.008);
          lp.type = 'lowpass';
          lp.frequency.value = 6200;
          g.gain.setValueAtTime(0.001, t);
          g.gain.setValueAtTime(0.14, t + 0.01);
          g.gain.setValueAtTime(0.14, t + 0.145);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
          osc.connect(lp);
          lp.connect(g);
          g.connect(out);
          osc.start(t + 0.008);
          osc.stop(t + 0.165);
          break;
        }

        case 'obd': {
          // 16-pin DLC connector thud + modern CAN-Bus handshake double-beep
          this._synthClickPulse(t, 185, 68, 0.032, 0.24, 'triangle');
          [
            { freq: 1760, start: 0.055, dur: 0.055 },
            { freq: 2349.3, start: 0.135, dur: 0.085 },
          ].forEach(({ freq, start, dur }) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t + start);
            g.gain.setValueAtTime(0.17, t + start);
            g.gain.setValueAtTime(0.17, t + start + dur * 0.75);
            g.gain.exponentialRampToValueAtTime(0.001, t + start + dur);
            osc.connect(g);
            g.connect(out);
            osc.start(t + start);
            osc.stop(t + start + dur + 0.01);
          });
          break;
        }

        case 'smoke': {
          // Real spray_hiss.ogg sample layered with pressurized smoke-machine airflow
          const playedSample = this._playSample('smoke_hiss', {
            volume: 0.72,
            playbackRate: 0.96,
            maxDuration: 0.72,
          });
          if (this.noiseBuffer) {
            const src = ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.Q.value = 2.4;
            bp.frequency.setValueAtTime(1400, t);
            bp.frequency.linearRampToValueAtTime(2450, t + 0.22);
            bp.frequency.linearRampToValueAtTime(1850, t + 0.65);
            const g = ctx.createGain();
            const peak = playedSample ? 0.14 : 0.28;
            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(peak, t + 0.06);
            g.gain.setValueAtTime(peak * 0.85, t + 0.44);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
            src.connect(bp);
            bp.connect(g);
            g.connect(out);
            src.start(t, Math.random() * 0.5, 0.7);
          }
          break;
        }

        case 'co2': {
          // Liquid chemical reaction chamber bubbling (7 upward-chirping Helmholtz bubbles)
          const bubbleOffsets = [0.0, 0.075, 0.16, 0.23, 0.33, 0.43, 0.52, 0.61];
          bubbleOffsets.forEach((off, idx) => {
            const bt = t + off + (idx % 2) * 0.012;
            const baseHz = 390 + ((idx * 137) % 340);
            const dur = 0.042 + (idx % 3) * 0.008;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(baseHz, bt);
            osc.frequency.exponentialRampToValueAtTime(baseHz * 1.92, bt + dur);
            g.gain.setValueAtTime(0.001, bt);
            g.gain.linearRampToValueAtTime(0.16, bt + dur * 0.25);
            g.gain.exponentialRampToValueAtTime(0.001, bt + dur);
            osc.connect(g);
            g.connect(out);
            osc.start(bt);
            osc.stop(bt + dur + 0.008);
          });
          break;
        }

        case 'lift': {
          // Electro-hydraulic pump hum + heavy steel safety-lock clank (impactMetal_heavy_000.ogg)
          const motor = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const mg = ctx.createGain();
          motor.type = 'sawtooth';
          motor.frequency.setValueAtTime(108, t);
          motor.frequency.linearRampToValueAtTime(144, t + 0.44);
          lp.type = 'lowpass';
          lp.frequency.value = 380;
          mg.gain.setValueAtTime(0.001, t);
          mg.gain.linearRampToValueAtTime(0.2, t + 0.05);
          mg.gain.setValueAtTime(0.18, t + 0.38);
          mg.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
          motor.connect(lp);
          lp.connect(mg);
          mg.connect(out);
          motor.start(t);
          motor.stop(t + 0.5);

          const hasMetal = this._playSample('metal_heavy', {
            volume: 0.85,
            playbackRate: 0.92,
            delaySec: 0.36,
            maxDuration: 0.45,
          });
          if (!hasMetal) {
            this._synthClickPulse(t + 0.36, 620, 140, 0.09, 0.32, 'square');
          }
          this._synthSubThump(t + 0.36, 130, 42, 0.18, 0.28);
          break;
        }

        case 'torque': {
          // Calibrated torque-wrench internal cam breakaway: crisp metallic "CLIC - CLAC"
          // 1st click (target torque reached!)
          this._synthClickPulse(t, 2250, 520, 0.024, 0.32, 'square');
          this._synthNoiseBurst(t, 3200, 3.5, 0.016, 0.22);
          const ping = ctx.createOscillator();
          const pg = ctx.createGain();
          ping.type = 'triangle';
          ping.frequency.setValueAtTime(1340, t);
          pg.gain.setValueAtTime(0.14, t);
          pg.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
          ping.connect(pg);
          pg.connect(out);
          ping.start(t);
          ping.stop(t + 0.08);

          // 2nd clack (pawl reset on release)
          this._synthClickPulse(t + 0.082, 1560, 410, 0.02, 0.22, 'square');
          this._synthNoiseBurst(t + 0.082, 2600, 3.0, 0.013, 0.15);
          break;
        }

        case 'ratchet': {
          // Fine-tooth 72T socket wrench brisk arc turn (9 accelerating/decelerating pawl clicks)
          const ticksMs = [0, 22, 41, 59, 77, 97, 119, 145, 176];
          ticksMs.forEach((ms, i) => {
            const ct = t + ms / 1000;
            const accent = i === 0 || i === ticksMs.length - 1 ? 0.21 : 0.15;
            this._synthClickPulse(ct, 2750 - (i % 3) * 140, 820, 0.013, accent, 'square');
            this._synthNoiseBurst(ct, 4200, 3.8, 0.008, accent * 0.65);
          });
          break;
        }

        case 'ignition_on': {
          // Key tumbler snap + main EFI relay click + short 0.32s fuel-pump prime hum
          this._synthClickPulse(t, 1680, 440, 0.018, 0.2, 'square');
          this._synthClickPulse(t + 0.07, 960, 290, 0.022, 0.18, 'triangle');
          const pump = ctx.createOscillator();
          const pg = ctx.createGain();
          pump.type = 'triangle';
          pump.frequency.setValueAtTime(295, t + 0.09);
          pump.frequency.linearRampToValueAtTime(325, t + 0.38);
          pg.gain.setValueAtTime(0.001, t + 0.09);
          pg.gain.linearRampToValueAtTime(0.065, t + 0.13);
          pg.gain.setValueAtTime(0.055, t + 0.34);
          pg.gain.exponentialRampToValueAtTime(0.001, t + 0.43);
          pump.connect(pg);
          pg.connect(out);
          pump.start(t + 0.09);
          pump.stop(t + 0.44);
          break;
        }

        case 'crank_start': {
          // 3 starter motor compression turns -> crisp 4-cylinder combustion catch & idle settle
          [0.0, 0.13, 0.26].forEach((off) => {
            const st = t + off;
            const starter = ctx.createOscillator();
            const sg = ctx.createGain();
            starter.type = 'sawtooth';
            starter.frequency.setValueAtTime(165, st);
            starter.frequency.linearRampToValueAtTime(225, st + 0.065);
            starter.frequency.linearRampToValueAtTime(150, st + 0.12);
            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.value = 540;
            sg.gain.setValueAtTime(0.15, st);
            sg.gain.exponentialRampToValueAtTime(0.04, st + 0.12);
            starter.connect(lp);
            lp.connect(sg);
            sg.connect(out);
            starter.start(st);
            starter.stop(st + 0.125);
          });

          // Combustion catch & flare (800 -> 1750 -> 880 RPM)
          const catchT = t + 0.39;
          const eng1 = ctx.createOscillator();
          const eng2 = ctx.createOscillator();
          const elp = ctx.createBiquadFilter();
          const eg = ctx.createGain();

          eng1.type = 'sawtooth';
          eng1.frequency.setValueAtTime(26, catchT);
          eng1.frequency.exponentialRampToValueAtTime(58, catchT + 0.16);
          eng1.frequency.exponentialRampToValueAtTime(29, catchT + 0.56);

          eng2.type = 'triangle';
          eng2.frequency.setValueAtTime(13, catchT);
          eng2.frequency.exponentialRampToValueAtTime(29, catchT + 0.16);
          eng2.frequency.exponentialRampToValueAtTime(14.5, catchT + 0.56);

          elp.type = 'lowpass';
          elp.frequency.setValueAtTime(280, catchT);
          elp.frequency.linearRampToValueAtTime(680, catchT + 0.16);
          elp.frequency.linearRampToValueAtTime(290, catchT + 0.56);

          eg.gain.setValueAtTime(0.01, catchT);
          eg.gain.linearRampToValueAtTime(0.28, catchT + 0.09);
          eg.gain.setValueAtTime(0.2, catchT + 0.38);
          eg.gain.exponentialRampToValueAtTime(0.001, catchT + 0.6);

          eng1.connect(elp);
          eng2.connect(elp);
          elp.connect(eg);
          eg.connect(out);

          eng1.start(catchT);
          eng2.start(catchT);
          eng1.stop(catchT + 0.62);
          eng2.stop(catchT + 0.62);
          break;
        }

        case 'whoosh': {
          this.playTransitionWhoosh();
          break;
        }

        default: {
          this.playClick();
          break;
        }
      }
    } catch {
      // Never throw on audio synthesis edge cases
    }
  }

  /* ==========================================================================
   * 7. 'PAPERS, PLEASE' VERDICT STAMPS, DIALOGUE BLIPS, CASH & PARKING
   * ========================================================================== */

  /**
   * Authoritative official rubber-stamp slam onto the mechanic's clipboard + verdict resolution:
   * - 'honest' (or 'correct'): heavy stamp + luminous warm major-9th chord
   * - 'scam_caught' (or 'scam'): heavy stamp + gritty Anti-Scam inspection alarm siren
   * - 'wrong': heavy stamp + educational warm descending interval
   */
  playStamp(outcome = 'honest') {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    const ctx = this.ctx;
    const out = this.sfxBusIn;
    const t = ctx.currentTime;
    const kind = String(outcome || 'honest').toLowerCase();

    this._duckMusic(0.75);

    // 1. Heavy 'Papers, Please' ink-stamp physical impact (Foley + sub-desk thud + paper slap)
    this._playSample('stamp_slam', { volume: 0.85, playbackRate: 0.95, maxDuration: 0.45 });
    this._playSample('desk_knock', { volume: 0.7, playbackRate: 0.9, maxDuration: 0.25 });
    this._synthSubThump(t, 145, 36, 0.2, 0.42);
    this._synthNoiseBurst(t, 1900, 1.4, 0.045, 0.25);

    // 2. Outcome musical/alarm signature right after the physical slam lands
    try {
      if (kind === 'honest' || kind === 'correct') {
        // Luminous satisfying honest-mechanic resolution (C5 - E5 - G5 - D6)
        const notes = [523.25, 659.25, 783.99, 1174.66];
        notes.forEach((freq, idx) => {
          const nt = t + 0.12 + idx * 0.055;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = idx === notes.length - 1 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, nt);
          g.gain.setValueAtTime(0.001, nt);
          g.gain.linearRampToValueAtTime(0.16 - idx * 0.018, nt + 0.018);
          g.gain.exponentialRampToValueAtTime(0.001, nt + 0.48);
          osc.connect(g);
          g.connect(out);
          osc.start(nt);
          osc.stop(nt + 0.5);
        });
      } else if (kind === 'scam_caught' || kind === 'scam') {
        // Smart client / Anti-Scam Protocol alarm: low dissonant tritone + 2-pulse warning siren
        [0.13, 0.34].forEach((off) => {
          const st = t + off;
          const siren = ctx.createOscillator();
          const sub = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const g = ctx.createGain();

          siren.type = 'sawtooth';
          siren.frequency.setValueAtTime(330, st);
          siren.frequency.linearRampToValueAtTime(225, st + 0.17);

          sub.type = 'square';
          sub.frequency.setValueAtTime(116.5, st); // Bb2 against E4/A3 tritone tension

          lp.type = 'lowpass';
          lp.frequency.value = 1450;

          g.gain.setValueAtTime(0.22, st);
          g.gain.setValueAtTime(0.2, st + 0.13);
          g.gain.exponentialRampToValueAtTime(0.001, st + 0.19);

          siren.connect(lp);
          sub.connect(lp);
          lp.connect(g);
          g.connect(out);

          siren.start(st);
          sub.start(st);
          siren.stop(st + 0.2);
          sub.stop(st + 0.2);
        });
      } else {
        // 'wrong': dry official stamp + warm educational descending cadence (E4 -> B3)
        [
          { freq: 329.63, start: 0.13, dur: 0.16 },
          { freq: 233.08, start: 0.28, dur: 0.28 },
        ].forEach(({ freq, start, dur }) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t + start);
          osc.frequency.linearRampToValueAtTime(freq * 0.97, t + start + dur);
          g.gain.setValueAtTime(0.18, t + start);
          g.gain.exponentialRampToValueAtTime(0.001, t + start + dur);
          osc.connect(g);
          g.connect(out);
          osc.start(t + start);
          osc.stop(t + start + dur + 0.01);
        });
      }
    } catch {
      // Ignore synthesis edge case
    }
  }

  /**
   * Anime / retro typewriter dialogue voice blips:
   * - 'mentor': warm low-baritone veteran mechanic blip
   * - 'client': clear mid-register reception client blip
   * - 'alert': crisp double attention chime
   */
  playVoiceBlip(kind = 'mentor') {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    const mode = String(kind || 'mentor').toLowerCase();
    const nowMs = Date.now();

    // Prevent harsh machine-gun stacking when typewriter streams characters every 16ms
    if (mode !== 'alert' && nowMs - this.lastBlipMs < 34) return;
    this.lastBlipMs = nowMs;

    const ctx = this.ctx;
    const out = this.sfxBusIn;
    const t = ctx.currentTime;

    try {
      if (mode === 'alert') {
        [880, 1318.5].forEach((freq, i) => {
          const at = t + i * 0.06;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, at);
          g.gain.setValueAtTime(0.15, at);
          g.gain.exponentialRampToValueAtTime(0.001, at + 0.075);
          osc.connect(g);
          g.connect(out);
          osc.start(at);
          osc.stop(at + 0.08);
        });
        return;
      }

      const isMentor = mode === 'mentor';
      const jitter = 0.93 + Math.random() * 0.14;
      const baseFreq = (isMentor ? 185 : 365) * jitter;
      const dur = isMentor ? 0.046 : 0.038;

      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = isMentor ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(baseFreq * 0.94, t);
      osc.frequency.linearRampToValueAtTime(baseFreq * 1.04, t + dur * 0.55);

      lp.type = 'lowpass';
      lp.frequency.value = isMentor ? 780 : 1850;

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(isMentor ? 0.13 : 0.11, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(lp);
      lp.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + dur + 0.005);
    } catch {
      // Ignore blip failure
    }
  }

  /**
   * Satisfying mechanical cash drawer latch + brass bell "KA-CHING!" + coin shimmer
   * for tool purchases in the Market and honest-verdict payouts.
   */
  playCashRegister() {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    const ctx = this.ctx;
    const out = this.sfxBusIn;
    const t = ctx.currentTime;

    try {
      // 1. "KA-" mechanical drawer spring release
      this._synthClickPulse(t, 520, 980, 0.035, 0.2, 'square');
      this._synthNoiseBurst(t, 2400, 2.0, 0.04, 0.16);

      // 2. "-CHING!" inharmonic brass register bell + coin sparkle
      const bellPartials = [
        { freq: 2093.0, amp: 0.18, decay: 0.52 },
        { freq: 3135.96, amp: 0.13, decay: 0.44 },
        { freq: 4434.92, amp: 0.08, decay: 0.32 },
      ];
      bellPartials.forEach(({ freq, amp, decay }) => {
        const bt = t + 0.062;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, bt);
        g.gain.setValueAtTime(amp, bt);
        g.gain.exponentialRampToValueAtTime(0.0008, bt + decay);
        osc.connect(g);
        g.connect(out);
        osc.start(bt);
        osc.stop(bt + decay + 0.01);
      });

      // Subtle coin clink tail
      [2637, 3520].forEach((freq, i) => {
        const ct = t + 0.14 + i * 0.055;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ct);
        g.gain.setValueAtTime(0.08, ct);
        g.gain.exponentialRampToValueAtTime(0.001, ct + 0.14);
        osc.connect(g);
        g.connect(out);
        osc.start(ct);
        osc.stop(ct + 0.15);
      });
    } catch {
      // Ignore cash register error
    }
  }

  /**
   * Proximity parking radar beep.
   * Accepts boolean (`urgent = false | true`) OR numeric proximity urgency (`0..1`).
   */
  playParkBeep(urgent = false) {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    const t = this.ctx.currentTime;
    const urgency = typeof urgent === 'number' ? clamp01(urgent, 0) : urgent ? 1 : 0;

    const freq = 1240 + urgency * 480;
    const amp = 0.075 + urgency * 0.065;
    const dur = 0.068 + urgency * 0.026;

    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(amp, t);
      g.gain.setValueAtTime(amp * 0.9, t + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.sfxBusIn);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    } catch {
      // Ignore parking beep failure
    }
  }

  /** Crisp UI click (backwards-compatible with engineAudio.playClick). */
  playClick() {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    this._synthClickPulse(this.ctx.currentTime, 620, 1180, 0.032, 0.12, 'triangle');
  }

  /** Anime cut-in / panel transition whoosh (uses anime_swing_1.mp3 / swing_whoosh.ogg + synth fallback). */
  playTransitionWhoosh() {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    const played = this._playSample('whoosh_anime', {
      volume: 0.55,
      playbackRate: 1.08,
      maxDuration: 0.28,
    });
    if (!played) {
      this._synthNoiseBurst(this.ctx.currentTime, 1200, 1.6, 0.18, 0.16);
    }
  }

  /**
   * Mechanical Handbrake Lever Pull ("KRRR-CLACK!") & Release click.
   */
  playHandbrake(engaged = true) {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    this._wakeContext();
    const t = this.ctx.currentTime;
    try {
      if (engaged) {
        // Rapid 5-tooth steel ratchet pull + heavy cable lock thud
        const teethMs = [0, 16, 31, 47, 65];
        teethMs.forEach((ms, i) => {
          const ct = t + ms / 1000;
          this._synthClickPulse(ct, 1850 + i * 160, 620, 0.014, 0.18 + i * 0.02, 'square');
        });
        this._synthSubThump(t + 0.072, 160, 58, 0.08, 0.24);
      } else {
        // Thumb button release snap
        this._synthClickPulse(t, 1240, 380, 0.02, 0.14, 'triangle');
      }
    } catch {
      // Ignore synthesis edge case
    }
  }

  /**
   * Tactile Gear Shift SFX: linkage clack-thump + Turbo Blow-Off flutter on upshift or Rev-Match bark on downshift!
   */
  playGearShift({ dir = 1, rpm = 4500, hasTurbo = false } = {}) {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    this._wakeContext();
    const t = this.ctx.currentTime;
    const out = this.sfxBusIn;
    try {
      // Mechanical gate H-pattern / sequential linkage clack + synchro thump
      this._synthClickPulse(t, dir > 0 ? 1120 : 1340, 320, 0.022, 0.2, 'square');
      this._synthSubThump(t + 0.018, 135, 48, 0.065, 0.22);

      if (dir > 0 && hasTurbo && rpm > 4100 && this.noiseBuffer) {
        // Turbo blow-off / diverter valve "PSSSHH-tu-tu!" flutter
        [0, 0.065, 0.125].forEach((off, idx) => {
          const bt = t + 0.02 + off;
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(3600 - idx * 450, bt);
          bp.Q.value = 3.2;
          const g = this.ctx.createGain();
          const amp = (0.18 - idx * 0.045) * Math.min(1, rpm / 6000);
          g.gain.setValueAtTime(amp, bt);
          g.gain.exponentialRampToValueAtTime(0.001, bt + 0.075);
          src.connect(bp);
          bp.connect(g);
          g.connect(out);
          src.start(bt, Math.random() * 0.6, 0.08);
        });
      } else if (dir < 0 && rpm > 2600) {
        // Crisp heel-and-toe rev-match throttle blip bark!
        const blip = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        const targetHz = Math.min(240, Math.max(70, (rpm * 1.25) / 30));
        blip.type = 'sawtooth';
        blip.frequency.setValueAtTime(targetHz * 0.72, t + 0.015);
        blip.frequency.exponentialRampToValueAtTime(targetHz, t + 0.065);
        blip.frequency.exponentialRampToValueAtTime(targetHz * 0.85, t + 0.14);
        lp.type = 'lowpass';
        lp.frequency.value = 1150;
        g.gain.setValueAtTime(0.001, t + 0.015);
        g.gain.linearRampToValueAtTime(0.18, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        blip.connect(lp);
        lp.connect(g);
        g.connect(out);
        blip.start(t + 0.015);
        blip.stop(t + 0.16);
      }
    } catch {
      // Ignore synthesis edge case
    }
  }

  /**
   * High-RPM lift-off exhaust overrun burble / pop.
   */
  playExhaustPop() {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    const t = this.ctx.currentTime;
    try {
      this._synthSubThump(t, 175, 44, 0.085, 0.25);
      this._synthNoiseBurst(t, 780, 2.2, 0.055, 0.18);
    } catch {
      // Ignore
    }
  }

  /**
   * Realistic bumper / curb / guardrail physical thud.
   */
  playCollisionThud(intensity = 0.7) {
    if (!this.enabled || !this._initContext() || !this.ctx || !this.sfxBusIn) return;
    const t = this.ctx.currentTime;
    const lv = clamp01(intensity, 0.7);
    try {
      this._playSample('metal_heavy', { volume: 0.45 * lv, playbackRate: 1.05, maxDuration: 0.28 });
      this._synthSubThump(t, 150, 38, 0.14, 0.34 * lv);
      this._synthNoiseBurst(t, 1450, 1.8, 0.07, 0.22 * lv);
    } catch {
      // Ignore
    }
  }

  /* ==========================================================================
   * 8. LOW-LEVEL PROCEDURAL FOLEY PRIMITIVES
   * ========================================================================== */

  _synthClickPulse(at, startHz, endHz, durSec, peakGain, type = 'square') {
    if (!this.ctx || !this.sfxBusIn) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startHz, at);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endHz), at + durSec);
    g.gain.setValueAtTime(peakGain, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + durSec);
    osc.connect(g);
    g.connect(this.sfxBusIn);
    osc.start(at);
    osc.stop(at + durSec + 0.005);
  }

  _synthSubThump(at, startHz, endHz, durSec, peakGain) {
    if (!this.ctx || !this.sfxBusIn) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, at);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, endHz), at + durSec);
    g.gain.setValueAtTime(peakGain, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + durSec);
    osc.connect(g);
    g.connect(this.sfxBusIn);
    osc.start(at);
    osc.stop(at + durSec + 0.01);
  }

  _synthNoiseBurst(at, centerHz, q, durSec, peakGain) {
    if (!this.ctx || !this.sfxBusIn || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = centerHz;
    bp.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(peakGain, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + durSec);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxBusIn);
    src.start(at, Math.random() * 0.9, durSec + 0.01);
  }
}

export const workshopAudio = new WorkshopAudioEngine();
export default workshopAudio;
