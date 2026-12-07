// main.js — boots DOCKSIDE DERBY: sizes the canvas, owns the frame loop and
// hands every frame to the match. Nothing here knows the rules of football.
import { CANVAS_W, CANVAS_H } from './config.js';
import { Game } from './game.js';

const canvas = document.getElementById('pitch');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const game = new Game(canvas);
window.__derby = game; // for play-testing from the console

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.frozen) {
    game.update(dt);
  } else {
    game.shotTime += dt;
    game.time += dt;
  }
  game.draw();
  game.input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
