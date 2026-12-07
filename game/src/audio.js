// audio.js — every sound in the game is synthesised live with WebAudio.
// No audio files are shipped, nothing is fetched, and the crowd is a loop of
// filtered noise the game shapes when the ball crosses the line.
export class GameAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.crowdGain = null;
    this.crowdFilter = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.startCrowdBed();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.ctx) this.ctx.suspend();
    if (!muted && this.ctx) this.ctx.resume();
  }

  // A low bed of crowd noise that sits under play and swells on goals.
  startCrowdBed() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    this.crowdFilter = ctx.createBiquadFilter();
    this.crowdFilter.type = 'bandpass';
    this.crowdFilter.frequency.value = 420;
    this.crowdFilter.Q.value = 0.6;
    this.crowdGain = ctx.createGain();
    this.crowdGain.gain.value = 0.015;
    src.connect(this.crowdFilter).connect(this.crowdGain).connect(ctx.destination);
    src.start();
  }

  swell(amount) {
    if (!this.ctx || !this.crowdGain) return;
    const t = this.ctx.currentTime;
    this.crowdGain.gain.cancelScheduledValues(t);
    this.crowdGain.gain.setValueAtTime(this.crowdGain.gain.value, t);
    this.crowdGain.gain.linearRampToValueAtTime(0.015 + amount * 0.16, t + 0.25);
    this.crowdGain.gain.linearRampToValueAtTime(0.015, t + 2.6);
  }

  blip(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  kick(power) {
    this.blip(150 + power * 90, 0.09, 'sine', 0.5, 60);
    this.blip(900, 0.03, 'square', 0.08, 300);
  }

  pass() { this.blip(520, 0.06, 'triangle', 0.22, 700); }

  whistle(long) {
    this.blip(2350, long ? 0.7 : 0.22, 'square', 0.12);
    if (long) setTimeout(() => this.blip(2350, 0.5, 'square', 0.12), 180);
  }

  goalCheer() {
    this.swell(1);
    this.blip(660, 0.4, 'triangle', 0.2, 990);
    setTimeout(() => this.blip(880, 0.5, 'triangle', 0.2, 1320), 120);
  }

  click() { this.blip(700, 0.04, 'square', 0.1); }
}
