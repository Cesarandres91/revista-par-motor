// Zero-dependency Web Audio API engine & tire sound synthesizer (opt-in, muted by default)
class EngineAudioSynth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.osc1 = null;
    this.osc2 = null;
    this.filter = null;
    this.noiseGain = null;
    this.enabled = false;
    this.running = false;
  }

  init() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0;
      master.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 2.4;
      filter.connect(master);

      // Primary 4-cylinder firing frequency oscillator (2 firings per rev = RPM / 30 Hz)
      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.value = 40;
      const g1 = ctx.createGain();
      g1.gain.value = 0.24;
      osc1.connect(g1);
      g1.connect(filter);

      // Sub-harmonic exhaust rumble
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 20;
      const g2 = ctx.createGain();
      g2.gain.value = 0.34;
      osc2.connect(g2);
      g2.connect(filter);

      // Tire scrub / hiss filtered white noise
      const bufSize = ctx.sampleRate * 1.5;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      noise.loop = true;

      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 1350;
      band.Q.value = 3.2;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0;
      noise.connect(band);
      band.connect(noiseGain);
      noiseGain.connect(master);

      osc1.start();
      osc2.start();
      noise.start();

      this.ctx = ctx;
      this.master = master;
      this.osc1 = osc1;
      this.osc2 = osc2;
      this.filter = filter;
      this.noiseGain = noiseGain;
      this.running = true;
      return true;
    } catch {
      return false;
    }
  }

  async setEnabled(next) {
    this.enabled = next;
    if (next) {
      const ok = this.init();
      if (!ok) {
        this.enabled = false;
        return false;
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume().catch(() => {});
      }
      this.master.gain.setTargetAtTime(0.16, this.ctx.currentTime, 0.06);
      return true;
    }
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.05);
      this.noiseGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.04);
    }
    return false;
  }

  updateEngine({ rpm = 900, throttle = 0.2, revCut = false, electric = false, tireScrub = 0 }) {
    if (!this.enabled || !this.running || !this.ctx) return;
    const t = this.ctx.currentTime;
    const clampedRpm = Math.max(0, Math.min(8500, rpm));

    if (clampedRpm < 100) {
      this.master.gain.setTargetAtTime(0.0, t, 0.05);
      return;
    }

    const baseGain = revCut ? 0.05 : 0.11 + Math.min(1, throttle) * 0.11;
    this.master.gain.setTargetAtTime(baseGain, t, 0.04);

    if (electric) {
      const whine = 120 + (clampedRpm / 9000) * 620;
      this.osc1.type = 'sine';
      this.osc1.frequency.setTargetAtTime(whine, t, 0.04);
      this.osc2.frequency.setTargetAtTime(whine * 0.5, t, 0.04);
      this.filter.frequency.setTargetAtTime(900 + clampedRpm * 0.12, t, 0.05);
    } else {
      // 4-cylinder firing frequency = (RPM / 60) * 2 = RPM / 30
      const firingHz = Math.max(22, clampedRpm / 30);
      this.osc1.type = 'sawtooth';
      this.osc1.frequency.setTargetAtTime(firingHz, t, 0.035);
      this.osc2.frequency.setTargetAtTime(firingHz * 0.5, t, 0.035);
      this.filter.frequency.setTargetAtTime(220 + throttle * 650 + (clampedRpm / 6500) * 520, t, 0.05);
    }

    const scrubLevel = Math.max(0, Math.min(1, tireScrub)) * 0.22;
    this.noiseGain.gain.setTargetAtTime(scrubLevel, t, 0.04);
  }

  playClick() {
    if (!this.enabled || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(65, t + 0.05);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start(t);
      o.stop(t + 0.06);
    } catch {
      // Ignore audio click failures
    }
  }

  playParkBeep(urgent = false) {
    if (!this.enabled || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(urgent ? 1680 : 1240, t);
      g.gain.setValueAtTime(urgent ? 0.09 : 0.055, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (urgent ? 0.09 : 0.07));
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start(t);
      o.stop(t + 0.095);
    } catch {
      // Ignore beep failure
    }
  }

  silence() {
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.04);
      this.noiseGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.04);
    }
  }
}

export const engineAudio = new EngineAudioSynth();
