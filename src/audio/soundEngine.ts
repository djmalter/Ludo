class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = false;
  private vibrationEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public syncSettings(sfx: boolean, music: boolean, vibration: boolean) {
    this.sfxEnabled = sfx;
    this.vibrationEnabled = vibration;
    if (music !== this.musicEnabled) {
      this.musicEnabled = music;
      if (music) {
        this.startMusic();
      } else {
        this.stopMusic();
      }
    }
  }

  public vibrate(pattern: number | number[]) {
    if (!this.vibrationEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported devices
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    freqEnd?: number
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(520, 0.055, 'triangle', 0.09, 0, 340);
    this.vibrate(8);
  }

  public playDiceRoll() {
    if (!this.sfxEnabled) {
      this.vibrate([15, 30, 15]);
      return;
    }
    const ticks = [0, 0.06, 0.12, 0.19, 0.27, 0.36];
    ticks.forEach((delay, idx) => {
      const pitch = 240 + (idx % 3) * 85 + Math.random() * 40;
      this.playTone(pitch, 0.045, 'square', 0.055, delay, pitch * 0.65);
    });
    this.vibrate([18, 40, 18, 40, 24]);
  }

  public playTokenStep(stepIdx: number) {
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25];
    const freq = scale[stepIdx % scale.length];
    this.playTone(freq, 0.09, 'triangle', 0.11, 0, freq * 1.08);
  }

  public playTokenRelease() {
    this.playTone(523.25, 0.14, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.12, 0.07);
    this.playTone(783.99, 0.24, 'sine', 0.14, 0.14);
    this.vibrate(25);
  }

  public playCapture() {
    this.playTone(220, 0.24, 'sawtooth', 0.14, 0, 75);
    this.playTone(440, 0.16, 'triangle', 0.12, 0.06, 150);
    this.playTone(660, 0.22, 'sine', 0.12, 0.14, 880);
    this.vibrate([40, 30, 65]);
  }

  public playHomeReached() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.26, 'triangle', 0.13, i * 0.075);
    });
    this.vibrate([25, 25, 45]);
  }

  public playVictory() {
    const fanfare = [
      { f: 523.25, d: 0.18, t: 0 },
      { f: 659.25, d: 0.18, t: 0.14 },
      { f: 783.99, d: 0.18, t: 0.28 },
      { f: 1046.5, d: 0.45, t: 0.42 },
      { f: 783.99, d: 0.18, t: 0.72 },
      { f: 1046.5, d: 0.65, t: 0.9 },
    ];
    fanfare.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.16, n.t));
    this.vibrate([60, 40, 60, 40, 120]);
  }

  public unlockAndStartMusicIfEnabled() {
    const ctx = this.ensureContext();
    if (ctx && this.musicEnabled && this.musicTimer === null) {
      this.startMusic();
    }
  }

  public startMusic() {
    if (typeof window === 'undefined' || this.musicTimer !== null) return;
    // Ambient pentatonic motif in D minor / Dorian
    const melody = [293.66, 349.23, 440, 392, 349.23, 293.66, 261.63, 329.63];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const note = melody[this.musicStep % melody.length];
      this.musicStep += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.0);
    }, 1100);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
