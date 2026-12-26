"use client";

/**
 * Zero-dependency Web Audio API sound synthesizer for ThreeSec.
 * Produces crisp, subtle tactile UI cues without any external audio files.
 * Respects browser autoplay policies by lazily creating/resuming AudioContext
 * on the first user gesture.
 */

const STORAGE_KEY = "threesec:sound-enabled";

class ThreeSecSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private unlocked = false;
  private lastTickTime = 0;

  constructor() {
    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored !== null) {
          this.enabled = stored === "true";
        }
      } catch {
        // Ignore storage errors
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
    }
    if (next) {
      this.unlock();
      this.playTick(1.15);
    }
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    return next;
  }

  public unlock(): void {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.unlocked) {
      this.unlock();
    }
    if (!this.ctx || this.ctx.state !== "running") {
      if (this.ctx && this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    return this.ctx;
  }

  /**
   * Soft tactile tick when switching modes, chips, or dragging sliders.
   */
  public playTick(pitchFactor = 1): void {
    const nowMs = Date.now();
    // Throttle fast slider drags so ticks feel like a crisp rotary encoder
    if (nowMs - this.lastTickTime < 42) return;
    this.lastTickTime = nowMs;

    const ctx = this.getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    const baseFreq = 720 * Math.max(0.65, Math.min(1.6, pitchFactor));
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, t + 0.028);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.045, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.04);
  }

  /**
   * Subtle rising pop/chime as each of the 5 AI agents drops into the live feed.
   */
  public playAgentDrop(agentIndex: number): void {
    const ctx = this.getContext();
    if (!ctx) return;

    // C pentatonic rising progression across 5 agents
    const notes = [392.0, 440.0, 523.25, 587.33, 659.25];
    const freq = notes[Math.max(0, Math.min(notes.length - 1, agentIndex))];
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const gain = ctx.createGain();
    const shimmerGain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 0.92, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.045);

    shimmer.type = "triangle";
    shimmer.frequency.setValueAtTime(freq * 2, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.065, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

    shimmerGain.gain.setValueAtTime(0.0001, t);
    shimmerGain.gain.linearRampToValueAtTime(0.016, t + 0.008);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    gain.connect(ctx.destination);
    shimmerGain.connect(ctx.destination);

    osc.start(t);
    shimmer.start(t);
    osc.stop(t + 0.28);
    shimmer.stop(t + 0.14);
  }

  /**
   * Short low "buzz / swipe-skip" tone when the Doom-Scroller flags the exact kill_word.
   */
  public playSwipeKill(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const t = ctx.currentTime;

    // Low downward swipe buzz
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(68, t + 0.22);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(750, t);
    filter.frequency.exponentialRampToValueAtTime(180, t + 0.22);
    filter.Q.setValueAtTime(2.5, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.065, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.26);
  }

  /**
   * Warm ascending major-9th chord when the Head of Creative reveals the Rebuilt Version.
   */
  public playRevealChord(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    // Cmaj9 voicing: C4, E4, G4, B4, D5
    const freqs = [261.63, 329.63, 392.0, 493.88, 587.33];

    freqs.forEach((freq, idx) => {
      const start = t + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1800, start);
      filter.frequency.exponentialRampToValueAtTime(650, start + 0.72);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.042, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.78);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.82);
    });
  }

  /**
   * Gentle confirmation chime for copy / upload success.
   */
  public playSuccess(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const start = t + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.045, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }

  /**
   * Subtle muted double-thud for warnings/errors.
   */
  public playError(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    [180, 140].forEach((freq, idx) => {
      const start = t + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.028, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.085);
    });
  }

  /**
   * Tiny arcade coin-pickup blip when earning XP.
   */
  public playXpPop(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(1320, t + 0.065);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.038, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  /**
   * Crisp victorious arcade fanfare for Kill Word hit or badge unlock.
   */
  public playWinFanfare(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const start = t + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  /**
   * Bright celebratory chord when leveling up.
   */
  public playLevelUp(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((freq, idx) => {
      const start = t + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.05, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }
}

export const sound = new ThreeSecSoundEngine();
