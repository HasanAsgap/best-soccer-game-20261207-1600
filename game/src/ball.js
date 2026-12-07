// ball.js — the ball: its physics, its rise on a shot, and the trail and
// shadow that keep it readable at speed. A shot rises; a pass travels flat.
import { PITCH, GOAL } from './config.js';
import { clamp } from './rng.js';

export class Ball {
  constructor() {
    this.reset(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2);
    this.trail = [];
  }

  reset(x, y) {
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.z = 0; this.vz = 0; // height above the grass, for rising shots
    this.owner = null; // player holding it, or null while it travels
    this.lastTouch = null;
    this.trail = [];
  }

  kick(angle, speed, rise, kicker) {
    this.owner = null;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.vz = rise;
    this.lastTouch = kicker;
  }

  update(dt, grip) {
    if (this.owner) {
      // Glued to its owner's feet, just ahead of them.
      this.x = this.owner.x + Math.cos(this.owner.face) * 16;
      this.y = this.owner.y + Math.sin(this.owner.face) * 16;
      this.z = 0; this.vx = 0; this.vy = 0; this.vz = 0;
      return;
    }
    const friction = 0.62 * grip; // per second, exponential-ish drag
    this.vx *= Math.max(0, 1 - friction * dt);
    this.vy *= Math.max(0, 1 - friction * dt);
    if (Math.abs(this.vx) < 4) this.vx = 0;
    if (Math.abs(this.vy) < 4) this.vy = 0;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    // Height: gravity pulls a rising shot back down.
    this.z += this.vz * dt;
    this.vz -= 420 * dt;
    if (this.z <= 0) { this.z = 0; if (this.vz < 0) this.vz = 0; }
    // Soft bounce off the touchlines (top and bottom of the pitch).
    if (this.y < PITCH.y + 8) { this.y = PITCH.y + 8; this.vy = Math.abs(this.vy) * 0.55; }
    if (this.y > PITCH.y + PITCH.h - 8) { this.y = PITCH.y + PITCH.h - 8; this.vy = -Math.abs(this.vy) * 0.55; }
    // Behind the goal line, outside the mouth: bounce back in as a goal kick.
    const { top, bottom } = { top: PITCH.y + (PITCH.h - GOAL.mouth) / 2, bottom: PITCH.y + (PITCH.h + GOAL.mouth) / 2 };
    const inMouth = this.y > top && this.y < bottom;
    if (!inMouth) {
      if (this.x < PITCH.x + 8) { this.x = PITCH.x + 8; this.vx = Math.abs(this.vx) * 0.5; }
      if (this.x > PITCH.x + PITCH.w - 8) { this.x = PITCH.x + PITCH.w - 8; this.vx = -Math.abs(this.vx) * 0.5; }
    }
    this.x = clamp(this.x, PITCH.x - GOAL.depth - 4, PITCH.x + PITCH.w + GOAL.depth + 4);
    this.trail.push({ x: this.x, y: this.y - this.z * 0.45 });
    if (this.trail.length > 14) this.trail.shift();
  }

  speed() { return Math.sqrt(this.vx * this.vx + this.vy * this.vy); }

  draw(ctx) {
    // Trail: the faster the ball, the longer the tail.
    const n = this.trail.length;
    for (let i = 0; i < n; i++) {
      const t = this.trail[i];
      ctx.globalAlpha = (i / n) * 0.35;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(t.x, t.y, 3 + (i / n) * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Shadow on the grass, shrinking as the ball rises.
    const shR = 9 - Math.min(5, this.z * 0.03);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 6, shR, shR * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    // The ball itself, lifted by its height.
    const by = this.y - this.z * 0.45;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(this.x, by, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(this.x, by, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(this.x - 2, by - 2, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(this.x + 3, by + 2, 1.8, 0, Math.PI * 2); ctx.fill();
  }
}
