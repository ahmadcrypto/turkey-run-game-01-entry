// Turkey Run — Escape Thanksgiving
// audio.js — tiny synthesised sound effects with the Web Audio API. No
// audio files are shipped, so the game stays fully offline. Everything is
// guarded: if the browser has no audio, the game simply plays silent.

const SoundFX = {
  ctx: null,
  muted: false,

  ensure() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch (error) {
      this.ctx = null;
    }
  },

  tone(freq, duration, type, volume, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      gain.gain.setValueAtTime(volume || 0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (error) {
      // Silence is fine; the game never depends on sound.
    }
  },

  play(name) {
    if (this.muted) return;
    this.ensure();
    if (!this.ctx) return;
    if (name === 'jump') this.tone(280, 0.16, 'sine', 0.14, 620);
    else if (name === 'corn') { this.tone(880, 0.09, 'triangle', 0.12); this.tone(1320, 0.12, 'triangle', 0.1); }
    else if (name === 'pie') { this.tone(523, 0.1, 'triangle', 0.13); this.tone(659, 0.1, 'triangle', 0.13); this.tone(784, 0.16, 'triangle', 0.13); }
    else if (name === 'slide') this.tone(500, 0.14, 'sine', 0.07, 180);
    else if (name === 'hit') this.tone(160, 0.25, 'sawtooth', 0.18, 60);
    else if (name === 'spotted') this.tone(440, 0.12, 'square', 0.08, 330);
    else if (name === 'win') {
      [523, 659, 784, 1047].forEach((freq, i) => {
        window.setTimeout(() => this.tone(freq, 0.22, 'triangle', 0.14), i * 110);
      });
    } else if (name === 'lose') {
      [392, 330, 262, 196].forEach((freq, i) => {
        window.setTimeout(() => this.tone(freq, 0.24, 'sawtooth', 0.1), i * 130);
      });
    }
  },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
