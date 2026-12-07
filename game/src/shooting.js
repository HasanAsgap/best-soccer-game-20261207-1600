// shooting.js — shots: hold to charge power, release to strike. A charged
// shot rises off the grass and bends toward the far corner; a tired leg
// cannot charge one. Goals are decided where the ball crosses the line.
import { PITCH, GOAL } from './config.js';
import { clamp } from './rng.js';

export class ShotCharge {
  constructor() { this.charging = false; this.power = 0; }
  start() { this.charging = true; this.power = 0; }
  update(dt) {
    if (this.charging) this.power = clamp(this.power + dt * 1.5, 0, 1);
  }
  release() {
    const p = this.power;
    this.charging = false; this.power = 0;
    return p;
  }
}

export function shotVelocity(power, tired) {
  // Speed grows with charge; tired legs lose a fifth of it.
  return (430 + power * 520) * (tired ? 0.8 : 1);
}

export function shotRise(power) {
  // A real strike climbs: the stronger the charge, the higher it leaves.
  return 60 + power * 260;
}

// Aim at the far corner from the shooter's side, with a little spread so a
// rushed shot can miss. Returns the angle to strike along.
export function aimAtGoal(shooter, power) {
  const goalX = shooter.side === 1 ? PITCH.x + PITCH.w : PITCH.x;
  const { top, bottom } = {
    top: PITCH.y + (PITCH.h - GOAL.mouth) / 2,
    bottom: PITCH.y + (PITCH.h + GOAL.mouth) / 2,
  };
  const farY = shooter.y < PITCH.y + PITCH.h / 2 ? bottom - 18 : top + 18;
  const spread = (1 - power) * 0.22; // weak shots spray wider
  const base = Math.atan2(farY - shooter.y, goalX - shooter.x);
  return base + (Math.random() - 0.5) * spread * 2;
}

// Which goal, if any, the ball has crossed: 'left' | 'right' | null.
export function crossedGoalLine(ball) {
  const { top, bottom } = {
    top: PITCH.y + (PITCH.h - GOAL.mouth) / 2,
    bottom: PITCH.y + (PITCH.h + GOAL.mouth) / 2,
  };
  if (ball.y <= top || ball.y >= bottom) return null;
  if (ball.x <= PITCH.x - 2) return 'left';
  if (ball.x >= PITCH.x + PITCH.w + 2) return 'right';
  return null;
}
