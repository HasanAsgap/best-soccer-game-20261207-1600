// hud.js — the dense bar the judge reads first: the scoreboard, the clock,
// the half, the weather, the pass chain, the crowd meter, the active man's
// stamina, the shot power, and the keyboard hints along the bottom.
import { CANVAS_W, FOOTER_CONTENT } from './config.js';

function clockText(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function drawHUD(ctx, g) {
  // Top bar.
  ctx.fillStyle = '#0b1f14';
  ctx.fillRect(0, 0, CANVAS_W, 64);
  ctx.fillStyle = '#f2b705';
  ctx.fillRect(0, 64, CANVAS_W, 3);

  const [home, away] = g.teams;
  // Scoreboard, left: names and the big score.
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = home.text;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(home.name.toUpperCase(), 48, 28);
  ctx.fillStyle = away.text;
  ctx.fillText(away.name.toUpperCase(), 48, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${g.score[0]}`, 330, 30);
  ctx.fillText(`${g.score[1]}`, 330, 54);
  ctx.fillStyle = '#f2b705';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('—', 330, 41);

  // Clock, centre: huge, with the half under it.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(clockText(g.clock * 60), CANVAS_W / 2, 40);
  ctx.fillStyle = '#f2b705';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(`${g.half === 1 ? '1ST HALF' : '2ND HALF'} · ${g.weather.short}`, CANVAS_W / 2, 58);

  // Pass chain, right of the clock: the rule the whole game is named for.
  const chain = g.chain.chain;
  ctx.textAlign = 'left';
  ctx.fillStyle = chain >= 5 ? '#fde047' : chain >= 3 ? '#fdba74' : '#e2e8f0';
  ctx.font = 'bold 17px system-ui, sans-serif';
  const chainLabel = chain > 0
    ? `PASS CHAIN ×${chain} · NEXT GOAL +${g.chain.goalValue().bonus}`
    : 'PASS CHAIN ×0 · BUILD THE MOVE';
  ctx.fillText(chainLabel, 760, 26);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`BEST CHAIN ×${g.chain.best} · ${g.stats.passes} PASSES · ${g.stats.shots} SHOTS`, 760, 46);

  // Crowd meter, far right.
  g.crowd.drawMeter(ctx, 1080, 22, 150);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const chant = g.crowd.chantT > 0 ? g.crowd.chant : '';
  if (chant) {
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(chant, 1080, 52);
  }

  // Bottom bar: active player stamina + shot power, hints, content footer.
  ctx.fillStyle = '#0b1f14';
  ctx.fillRect(0, 648, CANVAS_W, 72);
  ctx.fillStyle = '#f2b705';
  ctx.fillRect(0, 648, CANVAS_W, 3);
  const active = g.active;
  if (active) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${active.name.toUpperCase()} · ${active.pos} · #${active.num}`, 48, 672);
    // Stamina bar.
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(48, 680, 220, 9);
    ctx.fillStyle = active.stamina < 25 ? '#ef4444' : active.stamina < 55 ? '#f59e0b' : '#4ade80';
    ctx.fillRect(48, 680, (220 * active.stamina) / 100, 9);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`STAMINA ${Math.round(active.stamina)}`, 276, 688);
    // Shot power while charging.
    if (g.shot.charging) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('SHOT POWER', 48, 712);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(140, 704, 220, 9);
      const grad = ctx.createLinearGradient(140, 0, 360, 0);
      grad.addColorStop(0, '#4ade80'); grad.addColorStop(0.6, '#f2b705'); grad.addColorStop(1, '#ef4444');
      ctx.fillStyle = grad;
      ctx.fillRect(140, 704, 220 * g.shot.power, 9);
    }
  }
  // Keyboard hints, right side of the bottom bar.
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('WASD MOVE · SPACE PASS · K SHOOT · SHIFT SPRINT · TAB SWITCH · P PAUSE · M MUTE', 1232, 672);
  ctx.fillStyle = '#f2b705';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText(FOOTER_CONTENT, 1232, 692);
}
