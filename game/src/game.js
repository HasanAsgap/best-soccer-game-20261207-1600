// game.js — the match itself: the state machine (title, tactics, play, goal,
// half-time, full-time), the clock, the kick-offs, the tackles, the saves,
// the goals and the feats. Everything the screens show, this decides.
import {
  PITCH, GOAL, TEAMS, SQUADS, FORMATIONS, WEATHERS, MATCH,
} from './config.js';
import { Pitch } from './pitch.js';
import { Ball } from './ball.js';
import { makePlayer, movePlayer, drawPlayer } from './players.js';
import { PassChain, chooseReceiver, passSpeed } from './passing.js';
import { ShotCharge, shotVelocity, shotRise, aimAtGoal, crossedGoalLine } from './shooting.js';
import { updateAI } from './ai.js';
import { Crowd, CHANTS } from './crowd.js';
import { GameAudio } from './audio.js';
import { Input } from './input.js';
import { drawHUD } from './hud.js';
import {
  drawTitle, drawTactics, drawGoalBanner, drawHalftime, drawFulltime, drawPause,
} from './screens.js';
import { stageShot } from './shots.js';
import { dist, clamp, mulberry32 } from './rng.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.audio = new GameAudio();
    this.state = 'title';
    this.frozen = false;
    this.shotTime = 0;
    this.stadium = { name: 'Dockside Arena' };
    this.formationIndex = 0;
    this.weatherIndex = 0;
    this.formation = FORMATIONS[0];
    this.weather = WEATHERS[0];
    this.pitch = new Pitch(this.weather);
    this.ball = new Ball();
    this.chain = new PassChain();
    this.crowd = new Crowd();
    this.shot = new ShotCharge();
    this.half = 1;
    this.clock = 0; // match minutes, 0..90; one real second is one game minute
    this.score = [0, 0];
    this.stats = { passes: 0, shots: 0, goals: 0, crowdPeak: 0 };
    this.featsUnlocked = [];
    this.bannerText = '';
    this.bannerSub = '';
    this.bannerT = 0;
    this.teams = TEAMS;
    this.active = null;
    this.time = 0;
    this.aiClock = 0;
    this.wasBehind = false;
    this.buildTeams();
    this.kickoff(1);
    this.state = 'title';
    // Photo mode: ?shot=cover|goal|tactics|fulltime&seed=N
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
      const seed = Number(params.get('seed') || '1');
      stageShot(this, shot, seed);
      if (shot === 'tactics') this.state = 'tactics';
    }
  }

  get homePlayers() { return this._home; }
  get awayPlayers() { return this._away; }

  applySetup() {
    this.formation = FORMATIONS[this.formationIndex];
    this.weather = WEATHERS[this.weatherIndex];
    this.pitch = new Pitch(this.weather);
    this.buildTeams();
  }

  buildTeams() {
    const spots = this.formation.spots;
    this._home = spots.map((s, i) => makePlayer(TEAMS[0], SQUADS.rovers[i], s, 1));
    this._away = spots.map((s, i) => makePlayer(TEAMS[1], SQUADS.lights[i], s, -1));
  }

  kickoff(side) {
    for (const p of [...this._home, ...this._away]) {
      p.x = p.homeX; p.y = p.homeY; p.hasBall = false; p.stamina = Math.max(p.stamina, 60);
    }
    const team = side === 1 ? this._home : this._away;
    const fw = team.find((p) => p.role === 'FW');
    this.ball.reset(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2);
    this.ball.owner = fw;
    fw.hasBall = true;
    this.chain.break();
    this.active = side === 1 ? fw : this._home.find((p) => p.role === 'MF');
    this.unlock('first-kick');
  }

  unlock(id) {
    const feat = this.featsUnlocked.find((f) => f.id === id);
    if (feat) return;
    const def = [
      { id: 'first-kick', name: 'First Kick' },
      { id: 'chain-3', name: 'Chain of Three' },
      { id: 'chain-5', name: 'Chain of Five' },
      { id: 'long-ranger', name: 'Long Ranger' },
      { id: 'clean-sheet', name: 'Clean Sheet' },
      { id: 'crowd-favourite', name: 'Crowd Favourite' },
      { id: 'iron-lungs', name: 'Iron Lungs' },
      { id: 'comeback', name: 'Comeback' },
      { id: 'hat-trick', name: 'Hat-Trick Hero' },
      { id: 'derby-winner', name: 'Derby Winner' },
    ].find((f) => f.id === id);
    if (def) this.featsUnlocked.push(def);
  }

  startMatch() {
    this.applySetup();
    this.half = 1; this.clock = 0; this.score = [0, 0];
    this.stats = { passes: 0, shots: 0, goals: 0, crowdPeak: 0 };
    this.featsUnlocked = [];
    this.chain = new PassChain();
    this.crowd = new Crowd();
    this.wasBehind = false;
    this.kickoff(1);
    this.state = 'play';
    this.audio.ensure();
    this.audio.whistle(false);
    this.crowd.add(10, CHANTS.kickoff);
  }

  // -- human actions -------------------------------------------------------

  doPass(aimX, aimY) {
    const passer = this.ball.owner;
    if (!passer || passer.team !== TEAMS[0]) return;
    const mates = this._home;
    const receiver = chooseReceiver(passer, mates, aimX, aimY);
    if (!receiver) return;
    const angle = Math.atan2(receiver.y - passer.y, receiver.x - passer.x);
    this.ball.kick(angle, passSpeed(passer, receiver), 0, passer);
    passer.hasBall = false;
    passer.passes += 1;
    this.stats.passes += 1;
    this.audio.pass();
    this.passTarget = receiver;
  }

  doShoot() {
    const shooter = this.ball.owner;
    if (!shooter || shooter.team !== TEAMS[0]) return;
    const power = this.shot.release();
    const tired = shooter.stamina < 25;
    const angle = aimAtGoal(shooter, power);
    this.ball.kick(angle, shotVelocity(power, tired), shotRise(power), shooter);
    shooter.hasBall = false;
    this.stats.shots += 1;
    this.lastShotFrom = { x: shooter.x, y: shooter.y, by: shooter };
    this.audio.kick(power);
    this.crowd.add(6, CHANTS.shot);
  }

  switchPlayer() {
    const sorted = [...this._home].sort((a, b) =>
      dist(a.x, a.y, this.ball.x, this.ball.y) - dist(b.x, b.y, this.ball.x, this.ball.y));
    const i = sorted.indexOf(this.active);
    this.active = sorted[(i + 1) % sorted.length] || sorted[0];
  }

  // -- per-frame update ----------------------------------------------------

  update(dt) {
    this.time += dt;
    const inp = this.input;
    if (inp.hit('m')) {
      this.audio.ensure();
      this.audio.setMuted(!this.audio.muted);
    }
    if (this.state === 'title') {
      if (inp.hit('Enter')) { this.state = 'tactics'; this.audio.ensure(); this.audio.click(); }
      return;
    }
    if (this.state === 'tactics') {
      if (inp.hit('Escape')) this.state = 'title';
      if (inp.hit('1', '2', '3', '4')) this.formationIndex = Number(inp.pressed.has('1') ? 0 : inp.pressed.has('2') ? 1 : inp.pressed.has('3') ? 2 : 3);
      if (inp.hit('q')) this.weatherIndex = (this.weatherIndex + WEATHERS.length - 1) % WEATHERS.length;
      if (inp.hit('e')) this.weatherIndex = (this.weatherIndex + 1) % WEATHERS.length;
      if (inp.hit('Enter')) { this.audio.click(); this.startMatch(); }
      return;
    }
    if (this.state === 'halftime') {
      if (inp.hit('Enter')) {
        this.half = 2; this.clock = 45;
        this.kickoff(-1);
        this.state = 'play';
        this.audio.whistle(false);
      }
      return;
    }
    if (this.state === 'fulltime') {
      if (inp.hit('r')) this.startMatch();
      if (inp.hit('t')) this.state = 'tactics';
      return;
    }
    if (this.state === 'paused') {
      if (inp.hit('p', 'Escape')) this.state = 'play';
      if (inp.hit('r')) this.startMatch();
      return;
    }
    if (this.state === 'goal') {
      this.bannerT -= dt;
      this.crowd.update(dt);
      this.pitch.wave = Math.max(0, this.pitch.wave - dt * 0.4);
      if (this.bannerT <= 0) {
        this.kickoff(this.concededSide === 1 ? -1 : 1);
        this.state = 'play';
      }
      return;
    }
    // state === 'play'
    if (inp.hit('p', 'Escape')) { this.state = 'paused'; return; }
    if (inp.hit('r')) { this.startMatch(); return; }
    if (inp.hit('Tab')) this.switchPlayer();

    // Clock: one real second is one game minute.
    this.clock += dt;
    if (this.half === 1 && this.clock >= 45) return this.endHalf();
    if (this.half === 2 && this.clock >= 90) return this.endMatch();

    this.updateHuman(dt);
    updateAI(this._home, this.ball, dt, true);
    updateAI(this._away, this.ball, dt, false);
    this.updateAIWithBall(dt);
    this.ball.update(dt, this.weather.grip);
    this.checkReception();
    this.checkSteals(dt);
    this.checkGoal();
    this.checkGoalKick();
    this.crowd.update(dt);
    this.stats.crowdPeak = Math.max(this.stats.crowdPeak, this.crowd.meter);
    if (this.crowd.meter >= 100) this.unlock('crowd-favourite');
    this.pitch.wave = Math.max(0, this.pitch.wave - dt * 0.3);
    this.shot.update(dt);
  }

  updateHuman(dt) {
    const inp = this.input;
    const owner = this.ball.owner;
    // Who you control: the carrier when you have it, else the man nearest it.
    if (owner && owner.team === TEAMS[0]) this.active = owner;
    else if (!owner || owner.team !== TEAMS[0]) {
      const nearest = [...this._home].sort((a, b) =>
        dist(a.x, a.y, this.ball.x, this.ball.y) - dist(b.x, b.y, this.ball.x, this.ball.y))[0];
      if (!this.active || this.active.hasBall) this.active = nearest;
      if (this.active && this.ball.owner === this.active) this.active = nearest;
    }
    if (!this.active) return;
    for (const p of this._home) p.controlled = (p === this.active);
    const mv = inp.moveVector();
    const sprint = inp.down('Shift');
    if (mv.x !== 0 || mv.y !== 0) {
      const tx = this.active.x + mv.x * 60, ty = this.active.y + mv.y * 60;
      this.active.face = Math.atan2(mv.y, mv.x);
      movePlayer(this.active, tx, ty, dt, sprint);
    } else {
      this.active.sprinting = false;
      this.active.stamina = clamp(this.active.stamina + MATCH.staminaRegen * dt, 0, 100);
    }
    // Pass: Space / J, or a mouse click toward the pointer.
    if (inp.hit(' ', 'j')) {
      const aimX = this.active.x + Math.cos(this.active.face) * 200;
      const aimY = this.active.y + Math.sin(this.active.face) * 200;
      this.doPass(aimX, aimY);
    }
    if (inp.mouse.clicked) this.doPass(inp.mouse.x, inp.mouse.y);
    // Shoot: hold K to charge, release to strike.
    if (inp.down('k') && this.ball.owner === this.active && !this.shot.charging) {
      this.shot.start();
    }
    if (!inp.down('k') && this.shot.charging) this.doShoot();
  }

  updateAIWithBall(dt) {
    this.aiClock += dt;
    if (this.aiClock < 0.55) return;
    this.aiClock = 0;
    const owner = this.ball.owner;
    if (!owner || owner.team !== TEAMS[1]) return;
    const rand = mulberry32((Date.now() % 100000) | 0);
    const goalX = PITCH.x;
    const dGoal = dist(owner.x, owner.y, goalX, PITCH.y + PITCH.h / 2);
    if (owner.role === 'GK') {
      // Clear it upfield.
      const mates = this._away.filter((p) => p.role !== 'GK');
      const target = mates[Math.floor(rand() * mates.length)];
      if (target) this.aiPass(owner, target);
      return;
    }
    if (dGoal < MATCH.aiShotRange && rand() < 0.55) {
      const power = 0.5 + rand() * 0.5;
      const angle = aimAtGoal(owner, power);
      this.ball.kick(angle, shotVelocity(power, false), shotRise(power), owner);
      owner.hasBall = false;
      this.stats.shots += 1;
      this.lastShotFrom = { x: owner.x, y: owner.y, by: owner };
      this.audio.kick(power);
      this.crowd.add(5, CHANTS.shot);
      return;
    }
    // Otherwise keep the move alive: pass forward.
    const receiver = chooseReceiver(owner, this._away, PITCH.x, PITCH.y + PITCH.h / 2);
    if (receiver && rand() < 0.75) this.aiPass(owner, receiver);
  }

  aiPass(owner, receiver) {
    const angle = Math.atan2(receiver.y - owner.y, receiver.x - owner.x);
    this.ball.kick(angle, passSpeed(owner, receiver), 0, owner);
    owner.hasBall = false;
    owner.passes += 1;
    this.stats.passes += 1;
    this.audio.pass();
    this.passTarget = receiver;
  }

  checkReception() {
    const ball = this.ball;
    if (ball.owner || ball.speed() > 720) return;
    for (const p of [...this._home, ...this._away]) {
      if (p.role === 'GK' && ball.z > 26) continue; // a rising shot beats the keeper's hands
      if (dist(p.x, p.y, ball.x, ball.y) < 24) {
        const passerTeam = ball.lastTouch ? ball.lastTouch.team : null;
        ball.owner = p;
        p.hasBall = true;
        ball.vx = 0; ball.vy = 0; ball.vz = 0; ball.z = 0;
        if (passerTeam && passerTeam === p.team) {
          const chain = this.chain.complete(p.team);
          if (p.team === TEAMS[0]) {
            this.crowd.add(2, chain >= 3 ? CHANTS.pass : null);
            if (chain === 3) this.unlock('chain-3');
            if (chain === 5) this.unlock('chain-5');
          }
        } else {
          this.chain.break();
        }
        return;
      }
    }
  }

  checkSteals(dt) {
    const carrier = this.ball.owner;
    if (!carrier) return;
    const foes = carrier.team === TEAMS[0] ? this._away : this._home;
    for (const foe of foes) {
      const d = dist(foe.x, foe.y, carrier.x, carrier.y);
      if (d > 26) continue;
      const pressing = foe.team === TEAMS[0]
        ? (foe === this.active && this.input.down('Shift'))
        : foe.pressT > 0.2;
      if (!pressing) continue;
      const chance = MATCH.pressStealChance * dt * (0.4 + (foe.stamina / 100) * 0.6);
      if (Math.random() < chance) {
        carrier.hasBall = false;
        this.ball.owner = foe;
        foe.hasBall = true;
        this.chain.break();
        this.audio.kick(0.2);
        foe.pressT = 0;
        return;
      }
    }
  }

  checkGoal() {
    const side = crossedGoalLine(this.ball);
    if (!side) return;
    // The keeper got a hand to it: a save, not a goal.
    const defending = side === 'left' ? this._home : this._away;
    const keeper = defending.find((p) => p.role === 'GK');
    if (keeper && dist(keeper.x, keeper.y, this.ball.x, this.ball.y) < 46 && this.ball.z < 30) {
      this.ball.kick(keeper.side === 1 ? 0.3 : Math.PI - 0.3, 420, 130, keeper);
      this.crowd.add(8, CHANTS.save);
      this.audio.kick(0.6);
      return;
    }
    const scoring = side === 'left' ? TEAMS[1] : TEAMS[0];
    const scorer = this.lastShotFrom ? this.lastShotFrom.by : this.ball.lastTouch;
    const tier = this.chain.goalValue();
    const value = 1 + tier.bonus;
    if (scoring === TEAMS[0]) this.score[0] += value; else this.score[1] += value;
    this.stats.goals += 1;
    if (scorer && scorer.team === scoring) {
      scorer.goals += 1;
      if (this.lastShotFrom && dist(this.lastShotFrom.x, this.lastShotFrom.y,
        side === 'left' ? PITCH.x : PITCH.x + PITCH.w, PITCH.y + PITCH.h / 2) > 320) {
        this.unlock('long-ranger');
      }
      if (scorer.goals >= 3) this.unlock('hat-trick');
    }
    if (scoring === TEAMS[0] && this.wasBehind) this.unlock('comeback');
    this.wasBehind = this.score[0] < this.score[1];
    this.concededSide = scoring === TEAMS[0] ? -1 : 1;
    this.bannerText = tier.bonus > 0 ? `GOAL! ${tier.label}` : 'GOAL!';
    this.bannerSub = scorer
      ? `${scorer.name.toUpperCase()} · ${scoring.name.toUpperCase()} ${this.score[0]} — ${this.score[1]} ${scoring === TEAMS[0] ? TEAMS[1].name.toUpperCase() : TEAMS[0].name.toUpperCase()}`
      : `${scoring.name.toUpperCase()} ${this.score[0]} — ${this.score[1]}`;
    this.bannerT = 2.6;
    this.state = 'goal';
    this.crowd.goal();
    this.audio.goalCheer();
    this.pitch.wave = 1;
    this.chain.break();
  }

  checkGoalKick() {
    const ball = this.ball;
    if (ball.owner) return;
    const { top, bottom } = {
      top: PITCH.y + (PITCH.h - GOAL.mouth) / 2,
      bottom: PITCH.y + (PITCH.h + GOAL.mouth) / 2,
    };
    const inMouth = ball.y > top && ball.y < bottom;
    if (inMouth) return;
    if (ball.x <= PITCH.x + 4 || ball.x >= PITCH.x + PITCH.w - 4) {
      // Dead ball behind the line: the defending keeper restarts.
      const defending = ball.x <= PITCH.x + PITCH.w / 2 ? this._home : this._away;
      const keeper = defending.find((p) => p.role === 'GK');
      ball.reset(keeper.x, keeper.y);
      ball.owner = keeper;
      keeper.hasBall = true;
      this.chain.break();
    }
  }

  endHalf() {
    if (this.score[1] === 0) this.unlock('clean-sheet');
    if (this.active && this.active.stamina > 50) this.unlock('iron-lungs');
    this.state = 'halftime';
    this.audio.whistle(true);
  }

  endMatch() {
    this.state = 'fulltime';
    this.audio.whistle(true);
    if (this.score[0] > this.score[1]) this.unlock('derby-winner');
    this.stats.crowdPeak = Math.max(this.stats.crowdPeak, this.crowd.meter);
  }

  // -- drawing --------------------------------------------------------------

  draw() {
    const ctx = this.ctx;
    this.pitch.draw(ctx, this.time, this.weather);
    // Players, away first so the home side draws on top.
    for (const p of this._away) drawPlayer(ctx, p, {});
    for (const p of this._home) drawPlayer(ctx, p, { active: p === this.active && (this.state === 'play' || this.state === 'goal') });
    this.ball.draw(ctx);
    if (this.state === 'play' || this.state === 'goal' || this.state === 'paused') {
      drawHUD(ctx, this);
    }
    if (this.state === 'goal') drawGoalBanner(ctx, this);
    if (this.state === 'title') drawTitle(ctx, this);
    if (this.state === 'tactics') drawTactics(ctx, this);
    if (this.state === 'halftime') drawHalftime(ctx, this);
    if (this.state === 'fulltime') drawFulltime(ctx, this);
    if (this.state === 'paused') drawPause(ctx);
  }
}
