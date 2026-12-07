// players.js — the footballers: where they stand, how fast they run, and the
// stamina that decides it. Sprinting drains it, jogging restores it, and an
// empty tank means a slow player with a weak shot.
import { PITCH, MATCH } from './config.js';
import { clamp, dist } from './rng.js';

export const PLAYER_R = 13;

export function makePlayer(team, squadEntry, spot, side) {
  // side +1 attacks right, -1 attacks left. Spots are given from the team's
  // own goal, so the away side mirrors them across the pitch.
  const x = side === 1
    ? PITCH.x + spot.x * PITCH.w
    : PITCH.x + (1 - spot.x) * PITCH.w;
  const y = PITCH.y + spot.y * PITCH.h;
  return {
    team, name: squadEntry.name, pos: squadEntry.pos, num: squadEntry.num,
    role: spot.role, side,
    x, y, homeX: x, homeY: y,
    vx: 0, vy: 0, face: side === 1 ? 0 : Math.PI,
    stamina: 100, sprinting: false, hasBall: false,
    speed: spot.role === 'FW' ? 218 : spot.role === 'MF' ? 205 : spot.role === 'DF' ? 198 : 185,
    pressT: 0, goals: 0, passes: 0,
  };
}

export function movePlayer(p, tx, ty, dt, sprint) {
  const d = dist(p.x, p.y, tx, ty);
  if (d < 2) { p.vx = 0; p.vy = 0; return; }
  const tired = p.stamina < 25 ? 0.72 : p.stamina < 55 ? 0.88 : 1;
  const wantSprint = sprint && p.stamina > 1;
  const speed = p.speed * tired * (wantSprint ? 1.42 : 1);
  p.sprinting = wantSprint;
  const step = Math.min(d, speed * dt);
  p.vx = ((tx - p.x) / d) * speed;
  p.vy = ((ty - p.y) / d) * speed;
  p.x += ((tx - p.x) / d) * step;
  p.y += ((ty - p.y) / d) * step;
  p.face = Math.atan2(p.vy, p.vx);
  if (wantSprint) p.stamina = clamp(p.stamina - MATCH.sprintDrain * dt, 0, 100);
  else p.stamina = clamp(p.stamina + MATCH.staminaRegen * dt, 0, 100);
  p.x = clamp(p.x, PITCH.x + 10, PITCH.x + PITCH.w - 10);
  p.y = clamp(p.y, PITCH.y + 10, PITCH.y + PITCH.h - 10);
}

export function drawPlayer(ctx, p, opts = {}) {
  const team = p.team;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 10, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Active-player ring, so the eye always finds who you control.
  if (opts.active) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R + 5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - PLAYER_R - 14);
    ctx.lineTo(p.x - 6, p.y - PLAYER_R - 22);
    ctx.lineTo(p.x + 6, p.y - PLAYER_R - 22);
    ctx.closePath(); ctx.fill();
  }
  // Shirt.
  ctx.fillStyle = team.shirt;
  ctx.strokeStyle = team.shirtTrim;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Facing tick.
  ctx.strokeStyle = team.shirtTrim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x + Math.cos(p.face) * (PLAYER_R + 4), p.y + Math.sin(p.face) * (PLAYER_R + 4));
  ctx.stroke();
  // Number, big enough to read at a glance.
  ctx.fillStyle = team.text;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), p.x, p.y + 0.5);
  // Stamina bar over the active player and any tired one.
  if (opts.active || p.stamina < 40) {
    const w = 34, h = 4, bx = p.x - w / 2, by = p.y - PLAYER_R - 10;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(bx - 1, by - 1, w + 2, h + 2);
    ctx.fillStyle = p.stamina < 25 ? '#ef4444' : p.stamina < 55 ? '#f59e0b' : '#4ade80';
    ctx.fillRect(bx, by, (w * p.stamina) / 100, h);
  }
  // Name tag under the active player.
  if (opts.active) {
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    const label = `${p.name} · ${p.pos}`;
    const tw = ctx.measureText(label).width;
    ctx.fillRect(p.x - tw / 2 - 5, p.y + PLAYER_R + 6, tw + 10, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, p.x, p.y + PLAYER_R + 14);
  }
}
