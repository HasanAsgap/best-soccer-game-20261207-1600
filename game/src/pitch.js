// pitch.js — draws Dockside Arena: striped grass, marked areas, two goals
// with nets, the floodlit stands around it, and the named weather on top.
// Everything is drawn, nothing is an image, so the pitch reads at any size.
import { CANVAS_W, CANVAS_H, PITCH, GOAL } from './config.js';
import { mulberry32 } from './rng.js';

const STAND_COLORS = ['#f2b705', '#f8fafc', '#7dd3fc', '#fda4af', '#fde68a', '#e2e8f0'];

export class Pitch {
  constructor(weather) {
    this.weather = weather;
    // One fixed crowd per match: the same faces in the same seats every time.
    const rand = mulberry32(20261207);
    this.crowd = [];
    for (let i = 0; i < 520; i++) {
      this.crowd.push({
        x: rand(), y: rand(), c: STAND_COLORS[Math.floor(rand() * STAND_COLORS.length)],
        ph: rand() * Math.PI * 2, s: 2 + rand() * 2.4,
      });
    }
    this.rain = [];
    for (let i = 0; i < 130; i++) {
      this.rain.push({ x: rand() * CANVAS_W, y: rand() * CANVAS_H, l: 10 + rand() * 14, v: 520 + rand() * 260 });
    }
    this.wave = 0; // crowd wave energy, 0..1, set by the game on goals
  }

  goalMouthY() {
    return { top: PITCH.y + (PITCH.h - GOAL.mouth) / 2, bottom: PITCH.y + (PITCH.h + GOAL.mouth) / 2 };
  }

  draw(ctx, time, weather) {
    const p = PITCH;
    // Night surround and stands.
    ctx.fillStyle = '#0b1f14';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    this.drawStands(ctx, time);
    // Grass with mowing stripes.
    const stripes = 12;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? p.stripeA : p.stripeB;
      ctx.fillRect(p.x + (i * p.w) / stripes, p.y, p.w / stripes + 1, p.h);
    }
    // Floodlight wash: brighter in the middle, darker at the corners.
    const wash = ctx.createRadialGradient(
      CANVAS_W / 2, CANVAS_H / 2, 120, CANVAS_W / 2, CANVAS_H / 2, 820);
    wash.addColorStop(0, 'rgba(255,244,200,0.10)');
    wash.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = wash;
    ctx.fillRect(p.x, p.y, p.w, p.h);

    this.drawMarkings(ctx);
    this.drawGoals(ctx);
    if (weather.sky === 'rain') this.drawRain(ctx, time);
    if (weather.sky === 'fog') this.drawFog(ctx);
  }

  drawStands(ctx, time) {
    // Four stands of dots, denser behind the goals, with a wave on goals.
    ctx.fillStyle = '#12291b';
    ctx.fillRect(0, 64, CANVAS_W, 14);
    ctx.fillRect(0, 640, CANVAS_W, 16);
    for (const fan of this.crowd) {
      const jump = this.wave > 0 ? Math.sin(time * 9 + fan.ph) * 5 * this.wave : 0;
      ctx.fillStyle = fan.c;
      ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(time * 1.5 + fan.ph));
      ctx.fillRect(14 + fan.x * (CANVAS_W - 28), 66 + fan.y * 10 - jump, fan.s, fan.s);
      ctx.fillRect(14 + fan.x * (CANVAS_W - 28), 644 + fan.y * 10 - jump, fan.s, fan.s);
    }
    ctx.globalAlpha = 1;
    // Stand boards name the ground.
    ctx.fillStyle = '#0e2a1c';
    ctx.fillRect(330, 30, 620, 26);
    ctx.fillStyle = '#f2b705';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ DOCKSIDE ARENA · OLD HARBOUR · CAPACITY 18,400 ★', CANVAS_W / 2, 48);
  }

  drawMarkings(ctx) {
    const p = PITCH;
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 2.5;
    ctx.fillStyle = p.line;
    ctx.strokeRect(p.x, p.y, p.w, p.h);
    // Halfway line and centre circle + spot.
    ctx.beginPath();
    ctx.moveTo(p.x + p.w / 2, p.y); ctx.lineTo(p.x + p.w / 2, p.y + p.h);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Penalty boxes, six-yard boxes and spots, both ends.
    for (const side of [0, 1]) {
      const x0 = side === 0 ? p.x : p.x + p.w;
      const dir = side === 0 ? 1 : -1;
      ctx.strokeRect(Math.min(x0, x0 + dir * 150), p.y + 118, 150, p.h - 236);
      ctx.strokeRect(Math.min(x0, x0 + dir * 62), p.y + 196, 62, p.h - 392);
      ctx.beginPath();
      ctx.arc(x0 + dir * 108, p.y + p.h / 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x0, p.y + p.h / 2, 62, -Math.PI / 2, Math.PI / 2);
      if (side === 1) ctx.arc(x0, p.y + p.h / 2, 62, Math.PI / 2, Math.PI * 1.5);
      ctx.stroke();
    }
    // Corner arcs.
    for (const [cx, cy, a0, a1] of [
      [p.x, p.y, 0, Math.PI / 2], [p.x + p.w, p.y, Math.PI / 2, Math.PI],
      [p.x, p.y + p.h, -Math.PI / 2, 0], [p.x + p.w, p.y + p.h, Math.PI, Math.PI * 1.5],
    ]) {
      ctx.beginPath(); ctx.arc(cx, cy, 14, a0, a1); ctx.stroke();
    }
  }

  drawGoals(ctx) {
    const p = PITCH;
    const { top, bottom } = this.goalMouthY();
    for (const side of [0, 1]) {
      const x = side === 0 ? p.x - GOAL.depth : p.x + p.w;
      // Net: pale mesh behind the mouth.
      ctx.fillStyle = 'rgba(240,248,255,0.16)';
      ctx.fillRect(x, top, GOAL.depth, GOAL.mouth);
      ctx.strokeStyle = 'rgba(240,248,255,0.55)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(x, top + (i * GOAL.mouth) / 4);
        ctx.lineTo(x + GOAL.depth, top + (i * GOAL.mouth) / 4);
        ctx.stroke();
      }
      for (let i = 0; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(x + (i * GOAL.depth) / 2, top);
        ctx.lineTo(x + (i * GOAL.depth) / 2, bottom);
        ctx.stroke();
      }
      // Posts and crossbar, bright white so the goal reads at a glance.
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, top); ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 2, top - 3, GOAL.depth + 4, 5);
      ctx.fillRect(x - 2, bottom - 2, GOAL.depth + 4, 5);
    }
  }

  drawRain(ctx, dt) {
    ctx.strokeStyle = 'rgba(190,220,255,0.35)';
    ctx.lineWidth = 1;
    for (const drop of this.rain) {
      drop.y += drop.v * dt;
      if (drop.y > CANVAS_H) { drop.y = -20; drop.x = Math.random() * CANVAS_W; }
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 3, drop.y + drop.l);
      ctx.stroke();
    }
  }

  drawFog(ctx) {
    const fog = ctx.createLinearGradient(0, PITCH.y, 0, PITCH.y + PITCH.h);
    fog.addColorStop(0, 'rgba(210,225,235,0.10)');
    fog.addColorStop(0.5, 'rgba(210,225,235,0.20)');
    fog.addColorStop(1, 'rgba(210,225,235,0.10)');
    ctx.fillStyle = fog;
    ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  }
}
