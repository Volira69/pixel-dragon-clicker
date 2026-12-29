type ToneType = OscillatorType;

interface ToneOptions {
  type?: ToneType;
  vol?: number;
  delay?: number;
  slideTo?: number;
}

/**
 * All sounds are synthesised in the browser with Web Audio oscillators.
 * No audio files, no network: just little square waves with good manners.
 */
export class SoundManager {
  enabled: boolean;
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;

  constructor(enabled: boolean) {
    this.enabled = enabled;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled) {
      const ctx = this.ensure();
      if (ctx) this.tone(660, 0.06, { type: 'triangle', vol: 0.22, slideTo: 880 });
    }
  }

  /** Call from a user gesture so the browser allows audio. */
  unlock(): void {
    this.ensure();
  }

  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) {
        const w = window as typeof window & { webkitAudioContext?: typeof AudioContext };
        const Ctor = window.AudioContext ?? w.webkitAudioContext;
        if (!Ctor) return null;
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.34;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, dur: number, o: ToneOptions = {}): void {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const { type = 'square', vol = 0.2, delay = 0, slideTo } = o;
    const t0 = ctx.currentTime + Math.max(0, delay);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.03, dur));
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
  }

  click(crit = false): void {
    if (!this.enabled) return;
    const pitch = 1 + (Math.random() - 0.5) * 0.12;
    // soft coin thump
    this.tone(170, 0.07, { type: 'triangle', vol: 0.3, slideTo: 82 });
    // bright clink
    this.tone(560 * pitch, 0.06, { type: 'square', vol: 0.16, slideTo: 880 * pitch });
    this.tone(1180 * pitch, 0.035, { type: 'triangle', vol: 0.1, delay: 0.015 });
    if (crit) {
      this.tone(660, 0.1, { type: 'square', vol: 0.18, delay: 0.02 });
      this.tone(990, 0.1, { type: 'square', vol: 0.16, delay: 0.08 });
      this.tone(1480, 0.16, { type: 'triangle', vol: 0.2, delay: 0.14 });
      this.tone(75, 0.18, { type: 'sawtooth', vol: 0.16, slideTo: 42 });
    }
  }

  purchase(): void {
    if (!this.enabled) return;
    this.tone(523, 0.07, { type: 'square', vol: 0.17 });
    this.tone(784, 0.11, { type: 'square', vol: 0.17, delay: 0.065 });
    this.tone(262, 0.1, { type: 'triangle', vol: 0.2 });
  }

  node(): void {
    if (!this.enabled) return;
    this.tone(740, 0.08, { type: 'triangle', vol: 0.22 });
    this.tone(988, 0.1, { type: 'triangle', vol: 0.2, delay: 0.07 });
    this.tone(1480, 0.12, { type: 'sine', vol: 0.14, delay: 0.13 });
  }

  eternal(): void {
    if (!this.enabled) return;
    this.tone(988, 0.09, { type: 'triangle', vol: 0.2 });
    this.tone(1319, 0.09, { type: 'triangle', vol: 0.2, delay: 0.075 });
    this.tone(1976, 0.16, { type: 'sine', vol: 0.18, delay: 0.15 });
  }

  error(): void {
    if (!this.enabled) return;
    this.tone(170, 0.12, { type: 'square', vol: 0.12, slideTo: 110 });
    this.tone(130, 0.12, { type: 'square', vol: 0.1, delay: 0.09, slideTo: 92 });
  }

  achievement(): void {
    if (!this.enabled) return;
    this.tone(880, 0.12, { type: 'triangle', vol: 0.22 });
    this.tone(1109, 0.12, { type: 'triangle', vol: 0.2, delay: 0.08 });
    this.tone(1319, 0.22, { type: 'triangle', vol: 0.22, delay: 0.16 });
    this.tone(1760, 0.26, { type: 'sine', vol: 0.14, delay: 0.24 });
  }

  /** Background event caught: coins get a bright clink, a click buff gets a rising fanfare. */
  eventCatch(buff = false): void {
    if (!this.enabled) return;
    if (buff) {
      this.tone(523, 0.09, { type: 'triangle', vol: 0.2 });
      this.tone(784, 0.09, { type: 'triangle', vol: 0.2, delay: 0.06 });
      this.tone(1047, 0.12, { type: 'square', vol: 0.14, delay: 0.12 });
      this.tone(1568, 0.22, { type: 'sine', vol: 0.18, delay: 0.18 });
    } else {
      this.tone(880, 0.06, { type: 'square', vol: 0.16 });
      this.tone(1175, 0.08, { type: 'triangle', vol: 0.2, delay: 0.05 });
      this.tone(1760, 0.16, { type: 'triangle', vol: 0.18, delay: 0.11 });
    }
  }

  /** A background event appeared: quiet two-note chime. */
  eventSpawn(): void {
    if (!this.enabled) return;
    this.tone(1319, 0.07, { type: 'sine', vol: 0.1 });
    this.tone(1760, 0.09, { type: 'sine', vol: 0.08, delay: 0.07 });
  }

  /** One meteor of a shower caught: short bright ping. */
  showerDrop(): void {
    if (!this.enabled) return;
    const p = 1 + (Math.random() - 0.5) * 0.16;
    this.tone(1480 * p, 0.045, { type: 'triangle', vol: 0.16, slideTo: 2100 * p });
    this.tone(990 * p, 0.04, { type: 'square', vol: 0.06 });
  }

  /** All meteors of a shower caught. */
  showerPerfect(): void {
    if (!this.enabled) return;
    [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.14, { type: 'triangle', vol: 0.2, delay: i * 0.07 }));
    this.tone(1976, 0.3, { type: 'sine', vol: 0.16, delay: 0.28 });
  }

  /** Golden vein caught: rising golden whoosh. */
  vein(): void {
    if (!this.enabled) return;
    this.tone(196, 0.3, { type: 'sawtooth', vol: 0.12, slideTo: 784 });
    this.tone(523, 0.14, { type: 'triangle', vol: 0.18, delay: 0.1 });
    this.tone(659, 0.14, { type: 'triangle', vol: 0.18, delay: 0.18 });
    this.tone(784, 0.2, { type: 'triangle', vol: 0.2, delay: 0.26 });
    this.tone(1568, 0.3, { type: 'sine', vol: 0.14, delay: 0.34 });
  }

  /** Companion dragon catches something: quick two-note chirp. */
  companionCatch(): void {
    if (!this.enabled) return;
    this.tone(1320, 0.06, { type: 'triangle', vol: 0.16, slideTo: 1760 });
    this.tone(1760, 0.1, { type: 'triangle', vol: 0.14, delay: 0.08 });
  }

  /** Sky whale caught: low horn plus a bright sparkle. */
  whaleCatch(): void {
    if (!this.enabled) return;
    this.tone(98, 0.6, { type: 'triangle', vol: 0.22, slideTo: 196 });
    this.tone(523, 0.1, { type: 'square', vol: 0.14, delay: 0.12 });
    this.tone(784, 0.14, { type: 'triangle', vol: 0.18, delay: 0.2 });
    this.tone(1568, 0.3, { type: 'sine', vol: 0.16, delay: 0.3 });
  }

  evolve(): void {
    if (!this.enabled) return;
    const notes = [392, 523, 659, 784, 1047, 1319];
    notes.forEach((f, i) => {
      this.tone(f, 0.24, { type: 'triangle', vol: 0.22, delay: i * 0.085 });
      this.tone(f / 2, 0.2, { type: 'square', vol: 0.07, delay: i * 0.085 });
    });
    this.tone(1568, 0.5, { type: 'sine', vol: 0.16, delay: 0.52 });
    this.tone(2093, 0.55, { type: 'sine', vol: 0.12, delay: 0.6 });
  }

  prestige(): void {
    if (!this.enabled) return;
    const notes = [523, 659, 784, 1047, 1319, 1568, 2093];
    notes.forEach((f, i) => {
      this.tone(f, 0.3, { type: 'sine', vol: 0.22, delay: i * 0.09 });
      this.tone(f * 0.5, 0.2, { type: 'triangle', vol: 0.1, delay: i * 0.09 });
    });
    this.tone(104, 0.7, { type: 'triangle', vol: 0.22, slideTo: 262, delay: 0.05 });
  }
}
