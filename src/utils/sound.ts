class SoundFX {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors
    }
  }

  stamp() {
    this.playTone(520, 0.09, 'triangle', 0.08);
    this.playTone(740, 0.11, 'sine', 0.06, 0.04);
  }

  hop() {
    this.playTone(440, 0.08, 'sine', 0.07);
    this.playTone(587.33, 0.1, 'sine', 0.07, 0.05);
  }

  arrive() {
    this.playTone(523.25, 0.12, 'sine', 0.08);
    this.playTone(659.25, 0.14, 'sine', 0.08, 0.06);
  }

  busy() {
    this.playTone(220, 0.12, 'sawtooth', 0.05);
    this.playTone(185, 0.15, 'sawtooth', 0.05, 0.09);
  }

  lost() {
    this.playTone(392, 0.14, 'triangle', 0.08);
    this.playTone(261.63, 0.22, 'triangle', 0.08, 0.11);
  }

  tcpRequest() {
    this.playTone(587.33, 0.1, 'sine', 0.08);
    this.playTone(880, 0.15, 'sine', 0.08, 0.08);
  }

  complete() {
    this.playTone(523.25, 0.14, 'sine', 0.08, 0);
    this.playTone(659.25, 0.14, 'sine', 0.08, 0.09);
    this.playTone(783.99, 0.16, 'sine', 0.08, 0.18);
    this.playTone(1046.5, 0.28, 'sine', 0.09, 0.27);
  }
}

export const soundFX = new SoundFX();
