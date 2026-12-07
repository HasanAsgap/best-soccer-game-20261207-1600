// crowd.js — the 18,400 at Dockside Arena. The meter rises on every good
// pass and every shot, and explodes when the ball crosses the line. The
// crowd remembers: a full meter is a feat, and the chants name the moment.
import { clamp } from './rng.js';

export const CHANTS = {
  pass: ['OLE!', 'BUILD IT!', 'THE PASS PAYS!', 'ONE MORE!'],
  shot: ['OOOH!', 'SHOOT!', 'THAT ONE\'S IN!'],
  goal: ['GOAL! GOAL! GOAL!', 'DOCKSIDE! DOCKSIDE!', 'THE PASS PAID!'],
  save: ['WHAT A STOP!', 'KEEPER! KEEPER!'],
  kickoff: ['COME ON YOU ROVERS!', 'LIGHTS! LIGHTS! LIGHTS!'],
};

export class Crowd {
  constructor() {
    this.meter = 34; // the ground is already buzzing at kick-off
    this.chant = 'COME ON YOU ROVERS!';
    this.chantT = 0;
    this.roar = 0; // 0..1, drives the wave in the stands
    this.full = false;
  }

  add(n, chantList) {
    this.meter = clamp(this.meter + n, 0, 100);
    if (chantList && chantList.length) {
      this.chant = chantList[Math.floor(Math.random() * chantList.length)];
      this.chantT = 2.2;
    }
    if (this.meter >= 100) this.full = true;
  }

  goal() {
    this.meter = 100;
    this.roar = 1;
    this.full = true;
    this.chant = CHANTS.goal[Math.floor(Math.random() * CHANTS.goal.length)];
    this.chantT = 3.5;
  }

  update(dt) {
    this.meter = clamp(this.meter - 1.6 * dt, 0, 100);
    this.roar = Math.max(0, this.roar - dt * 0.45);
    if (this.chantT > 0) this.chantT -= dt;
  }

  drawMeter(ctx, x, y, w) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(x - 2, y - 2, w + 4, 14);
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.6, '#f2b705');
    grad.addColorStop(1, '#ef4444');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, (w * this.meter) / 100, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`CROWD ${Math.round(this.meter)}`, x, y - 5);
  }
}
