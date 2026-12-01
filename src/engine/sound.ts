import { Rarity } from '../types';

/**
 * Pure Web Audio API procedural sound effects (zero external audio files).
 * Includes distinct SR / SSR / UR cinematic fanfares, chest shake/pop, and 10-pull card flicks.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playTear() {
    const ctx = this.ensure();
    if (!ctx) return;
    const dur = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.28;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(4600, ctx.currentTime + dur);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start();
  }

  /** Exclusive dramatic charge-up + burst chime for SR / SSR / UR cinematics */
  public playRarityCinematic(rarity: 'SR' | 'SSR' | 'UR') {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Rising shimmer sweep
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = rarity === 'UR' ? 'sawtooth' : 'triangle';
    const baseF = rarity === 'UR' ? 220 : rarity === 'SSR' ? 196 : 261.6;
    const peakF = rarity === 'UR' ? 1320 : rarity === 'SSR' ? 987 : 784;
    const riseDur = rarity === 'UR' ? 0.55 : rarity === 'SSR' ? 0.42 : 0.28;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(600, now);
    lp.frequency.exponentialRampToValueAtTime(4200, now + riseDur);

    sweep.frequency.setValueAtTime(baseF, now);
    sweep.frequency.exponentialRampToValueAtTime(peakF, now + riseDur);
    sweepGain.gain.setValueAtTime(0.001, now);
    sweepGain.gain.linearRampToValueAtTime(0.09, now + riseDur * 0.8);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + riseDur + 0.12);

    sweep.connect(lp).connect(sweepGain).connect(ctx.destination);
    sweep.start(now);
    sweep.stop(now + riseDur + 0.15);

    // Impact chord burst right at peak
    const burstStart = now + riseDur * 0.85;
    const notes =
      rarity === 'UR'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093]
        : rarity === 'SSR'
          ? [440, 554.37, 659.25, 880, 1108.73, 1318.5]
          : [392, 493.88, 587.33, 783.99, 987.77];

    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      const t0 = burstStart + idx * (rarity === 'UR' ? 0.045 : 0.04);
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.11, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + (rarity === 'UR' ? 1.25 : 0.85));
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 1.3);
    });
  }

  public playCardReveal(rarity: Rarity) {
    const ctx = this.ensure();
    if (!ctx) return;

    const chords: Record<Rarity, number[]> = {
      N: [392, 493.88],
      R: [440, 554.37, 659.25],
      SR: [523.25, 659.25, 783.99, 1046.5],
      SSR: [587.33, 739.99, 880, 1174.66, 1479.98],
      UR: [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093],
    };

    const notes = chords[rarity];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = rarity === 'UR' || rarity === 'SSR' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.05 + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.0008,
        now + idx * 0.05 + (rarity === 'UR' ? 0.9 : 0.45),
      );
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.95);
    });
  }

  public playFlipTick(pitchBoost = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 + pitchBoost * 38, now);
    osc.frequency.exponentialRampToValueAtTime(840 + pitchBoost * 45, now + 0.06);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  public playClick() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playChestShake() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.1, 0.2].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240 + i * 70, now + offset);
      osc.frequency.exponentialRampToValueAtTime(180 + i * 60, now + offset + 0.06);
      g.gain.setValueAtTime(0.09, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.07);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  public playChest() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.06);
      g.gain.setValueAtTime(0.12, now + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.5);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.55);
    });
  }
}

export const sound = new SoundEngine();
