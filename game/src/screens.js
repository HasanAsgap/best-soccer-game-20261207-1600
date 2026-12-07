// screens.js — everything that is not the ninety minutes: the title board,
// the tactics board (formations, weather, both squads), the goal banner,
// half-time, full-time and the pause card.
import { CANVAS_W, CANVAS_H, TEAMS, SQUADS, FORMATIONS, WEATHERS, FEATS, CONTROLS } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(6,24,15,0.92)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#f2b705';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function title(ctx, text, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(text, CANVAS_W / 2, y);
}

export function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(4,16,10,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  title(ctx, 'THE DOCKSIDE DERBY', 150, 58, '#f2b705');
  title(ctx, 'THE PASS PAYS', 205, 30, '#ffffff');
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Build the move. Don\'t chase the ball. Every pass in the chain makes the goal worth more.', CANVAS_W / 2, 245);
  ctx.fillText(`${TEAMS[0].name} vs ${TEAMS[1].name} · ${g.stadium.name} · ${g.weather.name}`, CANVAS_W / 2, 272);
  // The two shirts, facing off.
  drawShirt(ctx, CANVAS_W / 2 - 130, 320, TEAMS[0]);
  drawShirt(ctx, CANVAS_W / 2 + 130, 320, TEAMS[1]);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('VS', CANVAS_W / 2, 352);
  panel(ctx, CANVAS_W / 2 - 260, 400, 520, 118);
  ctx.fillStyle = '#f2b705';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('HOW IT PAYS', CANVAS_W / 2, 428);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Chain ×3 → goal worth 2 · Chain ×5 → goal worth 3', CANVAS_W / 2, 456);
  ctx.fillText('Sprint drains stamina · Pressing steals · A charged shot rises', CANVAS_W / 2, 482);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('ENTER — TACTICS BOARD', CANVAS_W / 2, 566);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('2 named teams · 22 named players · 4 formations · 3 weathers · 10 feats', CANVAS_W / 2, 596);
}

function drawShirt(ctx, x, y, team) {
  ctx.fillStyle = team.shirt;
  ctx.strokeStyle = team.shirtTrim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 42, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = team.text;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(team.short, x, y);
  ctx.textBaseline = 'alphabetic';
}

export function drawTactics(ctx, g) {
  ctx.fillStyle = 'rgba(4,16,10,0.78)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  title(ctx, 'TACTICS BOARD', 96, 40, '#f2b705');
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Pick a shape, pick the night, then kick off. 1–4 shape, Q/E weather, Enter confirms.', CANVAS_W / 2, 126);

  // Formation cards.
  FORMATIONS.forEach((f, i) => {
    const x = 90 + i * 285, y = 150, w = 265, h = 150;
    const sel = g.formationIndex === i;
    ctx.fillStyle = sel ? 'rgba(242,183,5,0.22)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = sel ? '#f2b705' : '#475569';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = sel ? '#fde047' : '#ffffff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(f.name, x + 14, y + 28);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(f.note, x + 14, y + 52);
    // Mini pitch with the six spots.
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 14, y + 66, 120, 70);
    ctx.beginPath(); ctx.moveTo(x + 74, y + 66); ctx.lineTo(x + 74, y + 136); ctx.stroke();
    for (const s of f.spots) {
      ctx.fillStyle = s.role === 'GK' ? '#f2b705' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(x + 14 + s.x * 120, y + 66 + s.y * 70, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(sel ? '◉ SELECTED — ENTER TO KICK OFF' : '○ press ' + (i + 1), x + 150, y + 100);
  });

  // Weather cards.
  WEATHERS.forEach((w, i) => {
    const x = 90 + i * 285, y = 320, h = 74;
    const sel = g.weatherIndex === i;
    ctx.fillStyle = sel ? 'rgba(56,189,248,0.20)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, y, 265, h);
    ctx.strokeStyle = sel ? '#38bdf8' : '#475569';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.strokeRect(x, y, 265, h);
    ctx.fillStyle = sel ? '#bae6fd' : '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(w.name, x + 14, y + 28);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(w.note, x + 14, y + 52);
  });

  // Both squads, named, side by side.
  panel(ctx, 90, 414, 545, 210);
  panel(ctx, 645, 414, 545, 210);
  drawSquad(ctx, 90, 414, TEAMS[0], SQUADS.rovers, g.formation.spots);
  drawSquad(ctx, 645, 414, TEAMS[1], SQUADS.lights, g.formation.spots);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('1–4 FORMATION · Q/E WEATHER · ENTER KICK OFF · ESC BACK', CANVAS_W / 2, 660);
}

function drawSquad(ctx, x, y, team, squad, spots) {
  ctx.fillStyle = team.text;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${team.name.toUpperCase()} — ${team.motto}`, x + 14, y + 26);
  ctx.font = '13px system-ui, sans-serif';
  squad.forEach((pl, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const px = x + 14 + col * 265, py = y + 52 + row * 26;
    const onPitch = i < spots.length;
    ctx.fillStyle = onPitch ? '#ffffff' : '#64748b';
    ctx.fillText(`${onPitch ? '●' : '○'} #${pl.num} ${pl.name} · ${pl.pos}`, px, py);
  });
}

export function drawGoalBanner(ctx, g) {
  const t = g.bannerT; // counts down from 2.6
  const a = t > 2.2 ? (2.6 - t) / 0.4 : t < 0.6 ? t / 0.6 : 1;
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.fillStyle = 'rgba(4,16,10,0.55)';
  ctx.fillRect(0, 250, CANVAS_W, 150);
  ctx.fillStyle = '#f2b705';
  ctx.fillRect(0, 250, CANVAS_W, 4);
  ctx.fillRect(0, 396, CANVAS_W, 4);
  title(ctx, g.bannerText, 330, 64, '#ffffff');
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(g.bannerSub, CANVAS_W / 2, 372);
  ctx.globalAlpha = 1;
}

export function drawHalftime(ctx, g) {
  ctx.fillStyle = 'rgba(4,16,10,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  title(ctx, 'HALF-TIME', 170, 54, '#f2b705');
  title(ctx, `${g.teams[0].short} ${g.score[0]} — ${g.score[1]} ${g.teams[1].short}`, 240, 34, '#ffffff');
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${g.stats.passes} passes · best chain ×${g.chain.best} · ${g.stats.shots} shots · crowd ${Math.round(g.crowd.meter)}`, CANVAS_W / 2, 290);
  ctx.fillText('The gaffer says: keep the chain alive. ENTER — SECOND HALF', CANVAS_W / 2, 330);
}

export function drawFulltime(ctx, g) {
  ctx.fillStyle = 'rgba(4,16,10,0.80)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  title(ctx, 'FULL-TIME', 130, 56, '#f2b705');
  title(ctx, `${g.teams[0].name} ${g.score[0]} — ${g.score[1]} ${g.teams[1].name}`, 190, 32, '#ffffff');
  const winner = g.score[0] > g.score[1] ? g.teams[0].name : g.score[1] > g.score[0] ? g.teams[1].name : null;
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(winner ? `${winner.toUpperCase()} WIN THE DOCKSIDE DERBY` : 'A DERBY DRAW — HONOURS EVEN AT DOCKSIDE', CANVAS_W / 2, 232);
  // Match stats, three columns.
  const stats = [
    ['PASSES', String(g.stats.passes)], ['BEST CHAIN', `×${g.chain.best}`],
    ['SHOTS', String(g.stats.shots)], ['GOALS', String(g.stats.goals)],
    ['CROWD PEAK', `${Math.round(g.stats.crowdPeak)}`], ['FEATS', `${g.featsUnlocked.length} / ${FEATS.length}`],
  ];
  stats.forEach(([label, value], i) => {
    const x = 240 + (i % 3) * 270, y = 290 + Math.floor(i / 3) * 62;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(value, x, y + 30);
  });
  // Feats unlocked.
  ctx.fillStyle = '#f2b705';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('FEATS UNLOCKED', CANVAS_W / 2, 448);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '14px system-ui, sans-serif';
  const names = g.featsUnlocked.map((f) => f.name).join(' · ') || 'None yet — run it back.';
  ctx.fillText(names, CANVAS_W / 2, 474);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('R — PLAY IT AGAIN · T — BACK TO TACTICS', CANVAS_W / 2, 540);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Dockside Arena · ' + g.weather.name + ' · ' + g.formation.name, CANVAS_W / 2, 572);
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(4,16,10,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  title(ctx, 'PAUSED', 300, 54, '#ffffff');
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('P — RESUME · R — RESTART · M — MUTE', CANVAS_W / 2, 350);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px system-ui, sans-serif';
  CONTROLS.forEach((c, i) => {
    ctx.fillText(`${c.keys} — ${c.action}`, CANVAS_W / 2, 390 + i * 22);
  });
}
