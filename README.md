[![Make the best soccer game](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/HasanAsgap/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/HasanAsgap/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

# DOCKSIDE DERBY: the pass pays

**Build the move, don't chase the ball — 2 named teams, 22 named players, 4 formations, 3 weathers, 10 feats.**

A complete floodlit-night soccer game for the make.fun bounty
[Make the best soccer game](https://make.fun/bounty/best-soccer-game-20261207-1600):
a pitch, two goals, two teams, a ball, a scoreboard and a clock — and a match
that ends, at Dockside Arena under four amber towers.

## The one rule

**THE PASS PAYS.** Every completed pass extends the chain, and the chain is
what a goal is worth: chain ×3 makes a goal worth 2, chain ×5 makes it worth
3. Chasing the ball drains stamina and breaks the chain; shaping the move
wins the derby.

## What is in the game

- **2 named teams** — Dockside Rovers (navy/amber) vs Harbour Lights (teal/white),
  each with **11 named players**; six take the pitch per side.
- **4 formations** — Harbour 2-2-1, Dock 1-3-1, Tide 3-1-1, Lantern 1-2-2.
- **3 named weathers** — Clear Night at Dockside, Rain at Dockside (grip −10%),
  Fog on the Harbour (sight −15%).
- **2 halves** of 45 game-minutes, a half-time board and a full-time board with
  match stats and feats.
- **10 feats** — First Kick, Chain of Three, Chain of Five, Long Ranger,
  Clean Sheet, Crowd Favourite, Iron Lungs, Comeback, Hat-Trick Hero, Derby Winner.
- **Passing, pressing, shooting, stamina** — passes travel with a trail, a
  charged shot rises off the grass, pressing steals, sprinting drains stamina.
- **A crowd that reacts** — a meter, chants and a wave in the stands when the
  ball crosses the line.
- **Synthesised sound** — kick, pass, whistle and crowd, made live with
  WebAudio. No audio files, no network, nothing fetched.

## Controls

| Keys | Action |
|---|---|
| WASD / Arrows | Move |
| Space / J | Pass (toward where you face) |
| Click | Pass toward the pointer |
| K | Shoot — hold to charge, release to strike |
| Shift | Sprint / press |
| Tab | Switch player |
| P | Pause · M mute · R restart |

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome — no build step, no network request:

```sh
python3 -m http.server --directory game 8000
# open http://localhost:8000
```

## Photo mode

The four screenshots are real renders of the game's own code, staged by
`game/src/shots.js`:

- `game/index.html?shot=cover&seed=1` — kick-off, both shapes set
- `game/index.html?shot=goal&seed=1` — the ball crosses the line, chain ×5
- `game/index.html?shot=tactics&seed=1` — the tactics board
- `game/index.html?shot=fulltime&seed=1` — full-time, Rovers 3 — 2 Lights

See `shots.json` for the list.

## Structure

`game/src/` is split one job per file, named for what it does:
`config.js` (teams, squads, formations, weathers, feats),
`pitch.js`, `ball.js`, `players.js`, `ai.js`, `passing.js`, `shooting.js`,
`crowd.js`, `hud.js`, `screens.js`, `shots.js`, `game.js`, `main.js`,
plus `rng.js`, `audio.js` and `input.js`. The rules of the game are written
out in `docs/CONTRACT.md`.

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with `buildDossier` from
the kit's `vendor/makefun-game.ts`.
