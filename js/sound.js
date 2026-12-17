/**
 * Zero-dependency 8-bit chiptune sound synthesizer using Web Audio API.
 * Plays retro Nintendo-style bleeps, countdown ticks, and camera shutter sounds.
 */

class RetroSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _playTone(freq, duration, type = 'square', volume = 0.08, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  blip() {
    this._playTone(784, 0.06, 'square', 0.06);
    this._playTone(1046.5, 0.07, 'square', 0.05, 0.04);
  }

  select() {
    this._playTone(587.33, 0.05, 'triangle', 0.08);
    this._playTone(880, 0.08, 'square', 0.05, 0.04);
  }

  tick() {
    this._playTone(659.25, 0.09, 'square', 0.07);
  }

  shutter() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    // Retro noise burst + sparkle arpeggio
    const bufferSize = ctx.sampleRate * 0.08;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    noise.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    this._playTone(1046.5, 0.07, 'square', 0.05, 0.05);
    this._playTone(1318.5, 0.09, 'square', 0.05, 0.1);
  }

  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._playTone(n, 0.12, 'square', 0.055, idx * 0.075);
    });
  }

  pop() {
    this._playTone(520, 0.04, 'triangle', 0.08);
    this._playTone(920, 0.06, 'triangle', 0.06, 0.025);
  }
}

export const sound = new RetroSoundEngine();
