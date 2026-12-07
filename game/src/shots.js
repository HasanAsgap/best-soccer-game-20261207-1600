// shots.js — photo mode. ?shot=cover|goal|tactics|fulltime&seed=N stages one
// moment with the game's own code and then holds the frame, so the four
// screenshots are real renders of real play, not composites.
import { PITCH, GOAL } from './config.js';
import { mulberry32, range } from './rng.js';

function placeFormation(g) {
  for (const p of [...g.homePlayers, ...g.awayPlayers]) {
    p.x = p.homeX; p.y = p.homeY; p.stamina = 100; p.goals = 0;
  }
}

export function stageShot(g, name, seed) {
  const rand = mulberry32(seed || 1);
  g.frozen = true;
  if (name === 'cover') {
    g.state = 'play';
    g.half = 1; g.clock = 0; g.score = [0, 0];
    g.formationIndex = 0; g.weatherIndex = 0;
    g.applySetup();
    placeFormation(g);
    // Kick-off: the captain has it at the spot, both shapes set, clock 00:00.
    const fw = g.homePlayers.find((p) => p.role === 'FW');
    fw.x = PITCH.x + PITCH.w / 2 - 16;
    fw.y = PITCH.y + PITCH.h / 2;
    fw.face = 0;
    g.ball.reset(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2);
    g.ball.owner = fw; fw.hasBall = true;
    g.active = fw;
    g.chain.chain = 0; g.chain.best = 0;
    g.crowd.meter = 58; g.crowd.chant = 'COME ON YOU ROVERS!'; g.crowd.chantT = 99;
    g.stats = { passes: 0, shots: 0, goals: 0, crowdPeak: 58 };
  } else if (name === 'goal') {
    g.state = 'goal';
    g.half = 2; g.clock = 67; g.score = [1, 0];
    g.formationIndex = 0; g.weatherIndex = 1; // rain makes the moment
    g.applySetup();
    placeFormation(g);
    // The ball has just crossed the line, top corner; the scorer wheels away.
    const scorer = g.homePlayers.find((p) => p.role === 'FW');
    scorer.x = PITCH.x + PITCH.w - 170; scorer.y = PITCH.y + PITCH.h / 2 - 90;
    scorer.goals = 1;
    const keeper = g.awayPlayers.find((p) => p.role === 'GK');
    keeper.x = PITCH.x + PITCH.w - 60; keeper.y = PITCH.y + PITCH.h / 2 + 70;
    g.ball.reset(PITCH.x + PITCH.w - 8, PITCH.y + (PITCH.h - GOAL.mouth) / 2 + 22);
    g.ball.vx = 260; g.ball.vz = 40;
    g.ball.trail = [];
    for (let i = 0; i < 14; i++) {
      g.ball.trail.push({ x: PITCH.x + PITCH.w - 8 - i * 16, y: PITCH.y + PITCH.h / 2 - 40 + i * 1.5 });
    }
    g.active = scorer;
    g.chain.chain = 5; g.chain.best = 5;
    g.bannerText = 'GOAL! KIT MARLOWE';
    g.bannerSub = 'CHAIN ×5 — GOAL WORTH 3 · DOCKSIDE ROVERS 1 — 0 HARBOUR LIGHTS';
    g.bannerT = 2.0;
    g.crowd.meter = 100; g.crowd.roar = 1; g.crowd.chant = 'THE PASS PAID!'; g.crowd.chantT = 99;
    g.stats = { passes: 14, shots: 5, goals: 1, crowdPeak: 100 };
    g.pitch.wave = 1;
  } else if (name === 'tactics') {
    g.state = 'tactics';
    g.formationIndex = 0; g.weatherIndex = 1;
    g.applySetup();
  } else if (name === 'fulltime') {
    g.state = 'fulltime';
    g.half = 2; g.clock = 90; g.score = [3, 2];
    g.formationIndex = 3; g.weatherIndex = 0;
    g.applySetup();
    g.chain.best = 6;
    g.stats = { passes: 41, shots: 12, goals: 5, crowdPeak: 100 };
    g.featsUnlocked = [
      { id: 'first-kick', name: 'First Kick' },
      { id: 'chain-3', name: 'Chain of Three' },
      { id: 'chain-5', name: 'Chain of Five' },
      { id: 'long-ranger', name: 'Long Ranger' },
      { id: 'crowd-favourite', name: 'Crowd Favourite' },
      { id: 'derby-winner', name: 'Derby Winner' },
    ];
  }
  // A little life in the stands even on a held frame.
  g.shotTime = 0;
  void rand; void range;
}
