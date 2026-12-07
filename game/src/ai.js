// ai.js — the other twenty-one boots. Defenders hold their shape and press
// the carrier, midfielders offer lanes, forwards make runs — nobody just
// chases the ball, because chasing is what loses derbies.
import { PITCH, MATCH } from './config.js';
import { dist, clamp } from './rng.js';

function homeOf(p, ball) {
  // Drift home toward the formation spot, but shade toward the ball.
  const shade = 0.35;
  const bx = clamp(ball.x, PITCH.x, PITCH.x + PITCH.w);
  const by = clamp(ball.y, PITCH.y, PITCH.y + PITCH.h);
  return {
    x: p.homeX + (bx - p.homeX) * shade * (p.role === 'GK' ? 0.1 : 1) * 0.4,
    y: p.homeY + (by - p.homeY) * shade * (p.role === 'GK' ? 0.15 : 1) * 0.4,
  };
}

export function keeperTarget(p, ball) {
  // The keeper guards the mouth: shuffle along it, tracking the ball's line.
  const ownGoalX = p.side === 1 ? PITCH.x + 26 : PITCH.x + PITCH.w - 26;
  const cy = PITCH.y + PITCH.h / 2;
  const track = clamp(ball.y, cy - 52, cy + 52);
  return { x: ownGoalX, y: cy + (track - cy) * 0.55 };
}

export function updateAI(players, ball, dt, isHumanTeam) {
  // players: the eleven (six) of one side, already mirrored to their half.
  const carrier = ball.owner;
  const myBall = carrier && carrier.team === players[0].team;
  for (const p of players) {
    if (p === carrier) continue;
    if (isHumanTeam && p.controlled) continue; // the human drives this one
    let tx, ty;
    if (p.role === 'GK') {
      ({ x: tx, y: ty } = keeperTarget(p, ball));
      // A keeper with the ball at his feet clears it upfield.
      if (myBall && carrier === p) continue;
    } else if (!myBall && ball.owner) {
      // Defending: the nearest outfielder presses, the rest hold shape.
      const d = dist(p.x, p.y, ball.x, ball.y);
      const nearest = players.filter((q) => q.role !== 'GK')
        .reduce((a, b) => (dist(a.x, a.y, ball.x, ball.y) < dist(b.x, b.y, ball.x, ball.y) ? a : b));
      if (p === nearest && d < 420) {
        tx = ball.x; ty = ball.y;
        p.pressT += dt;
      } else {
        const home = homeOf(p, ball);
        tx = home.x; ty = home.y;
      }
    } else if (myBall) {
      // Attacking: offer a lane — push wide and ahead of the carrier.
      const home = homeOf(p, ball);
      const ahead = carrier.side === 1 ? 90 : -90;
      tx = clamp(home.x + ahead * 0.4, PITCH.x + 30, PITCH.x + PITCH.w - 30);
      ty = home.y + (p.role === 'FW' ? (carrier.y < PITCH.y + PITCH.h / 2 ? 60 : -60) : 0);
    } else {
      // Loose ball: the nearest two converge, the rest hold.
      const d = dist(p.x, p.y, ball.x, ball.y);
      const sorted = [...players].filter((q) => q.role !== 'GK')
        .sort((a, b) => dist(a.x, a.y, ball.x, ball.y) - dist(b.x, b.y, ball.x, ball.y));
      if (sorted.indexOf(p) < 2 && d < 460) { tx = ball.x; ty = ball.y; }
      else { const home = homeOf(p, ball); tx = home.x; ty = home.y; }
    }
    // Move toward the target at the player's own pace.
    const dd = dist(p.x, p.y, tx, ty);
    if (dd > 4) {
      const step = Math.min(dd, p.speed * 0.92 * dt);
      p.x += ((tx - p.x) / dd) * step;
      p.y += ((ty - p.y) / dd) * step;
      p.face = Math.atan2(ty - p.y, tx - p.x);
      p.stamina = clamp(p.stamina + MATCH.staminaRegen * 0.6 * dt, 0, 100);
    }
    p.x = clamp(p.x, PITCH.x + 10, PITCH.x + PITCH.w - 10);
    p.y = clamp(p.y, PITCH.y + 10, PITCH.y + PITCH.h - 10);
  }
}
