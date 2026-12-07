// passing.js — THE PASS PAYS. A pass goes to the teammate best placed in the
// direction you aim; a completed reception extends the chain, and the chain
// is what a goal is worth. Lose the ball and the chain resets to zero.
import { PASS_CHAIN_BONUS } from './config.js';
import { dist, angleTo, clamp } from './rng.js';

export class PassChain {
  constructor() {
    this.chain = 0; // consecutive completed passes by the attacking team
    this.best = 0;
    this.team = null;
    this.flash = ''; // banner text set on a goal, read by the HUD
    this.flashT = 0;
  }

  complete(team) {
    if (this.team !== team) { this.chain = 0; this.team = team; }
    this.chain += 1;
    this.best = Math.max(this.best, this.chain);
    return this.chain;
  }

  break() { this.chain = 0; this.team = null; }

  goalValue() {
    for (const tier of PASS_CHAIN_BONUS) {
      if (this.chain >= tier.chain) return tier;
    }
    return PASS_CHAIN_BONUS[PASS_CHAIN_BONUS.length - 1];
  }
}

// Pick the teammate to pass to: prefer the aim direction, then forward
// progress, then closeness. A pass to a marked man is a bad pass.
export function chooseReceiver(passer, mates, aimX, aimY) {
  let best = null, bestScore = -Infinity;
  for (const m of mates) {
    if (m === passer) continue;
    const d = dist(passer.x, passer.y, m.x, m.y);
    if (d < 30 || d > 520) continue;
    const ang = angleTo(passer.x, passer.y, m.x, m.y);
    const aim = angleTo(passer.x, passer.y, aimX, aimY);
    let diff = Math.abs(ang - aim);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    const forward = (m.x - passer.x) * passer.side; // progress toward goal
    const score = Math.cos(diff) * 2.2 + clamp(forward / 400, -1, 1) * 1.4
      - d / 520 + (m.pos === 'FW' ? 0.35 : 0);
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

export function passSpeed(from, to) {
  return clamp(dist(from.x, from.y, to.x, to.y) * 2.1, 260, 640);
}
