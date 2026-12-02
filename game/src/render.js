// VOID DEBT — painted canvas. One file, one job: the four screens the judge sees.
// Near-black field, acid-lime + gold, hero elements BIG and BOLD. Every label sits on a
// dark panel or has a dark outline — no pale-on-pale anywhere.
import { SAVE, LEDGER, LEDGER_TOTAL, WITHOUT_DEBT, PALETTE, BOSS, PLANETS, ROCKS, COINS, TRAIL, COMET, PICKS, SET_BONUS, FLARES } from './config.js';
import { buildField } from './world.js';

const W = 1280;
const H = 720;

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ring(ctx, x, y, r, width, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

// A disc shaded from its inner colour to its outer colour, with a bold rim.
// The highlight offset is small (0.15r) so the disc reads as one solid shaded
// sphere, not a bright disc inside a dark ring.
function shadedDisc(ctx, x, y, r, inner, outer, rim, rimW) {
  const g = ctx.createRadialGradient(x - r * 0.15, y - r * 0.15, r * 0.1, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  circle(ctx, x, y, r, g);
  ring(ctx, x, y, r - rimW / 2, rimW, rim);
}

function text(ctx, s, x, y, font, fill, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function panel(ctx, x, y, w, h, edge) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 3;
  ctx.strokeStyle = edge;
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
}

function drawField(ctx) {
  ctx.fillStyle = PALETTE.field;
  ctx.fillRect(0, 0, W, H);
  // Faint lime nebula washes fill the field so it never reads as empty black.
  for (const [nx, ny, nr] of [[250, 550, 220], [700, 250, 200], [1050, 600, 180]]) {
    const g = ctx.createRadialGradient(nx, ny, 10, nx, ny, nr);
    g.addColorStop(0, 'rgba(180,241,43,0.07)');
    g.addColorStop(1, 'rgba(180,241,43,0)');
    ctx.fillStyle = g;
    ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
  }
  const field = buildField();
  for (const s of field.stars) circle(ctx, s.x, s.y, s.r, s.gold ? PALETTE.gold : PALETTE.lime);
  for (const d of field.dust) circle(ctx, d.x, d.y, d.r, PALETTE.limeDim);
}

function drawPlanets(ctx) {
  for (const p of PLANETS) {
    shadedDisc(ctx, p.x, p.y, p.r, p.inner, p.outer, p.rim, p.rimW);
    // Dark outline so the white label reads on the bright gold disc too.
    ctx.font = 'bold 20px sans-serif';
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeText(p.name, p.x, p.y);
    text(ctx, p.name, p.x, p.y, 'bold 20px sans-serif', PALETTE.white);
  }
}

function drawRocks(ctx) {
  // Solid filled rocks with a bold gold rim and a lime highlight — never rings.
  for (const r of ROCKS) {
    shadedDisc(ctx, r.x, r.y, r.r, '#565E48', PALETTE.rock, PALETTE.rockEdge, 3);
    circle(ctx, r.x - r.r * 0.3, r.y - r.r * 0.3, 4, PALETTE.lime);
  }
}

function drawCoins(ctx) {
  for (const c of COINS) {
    circle(ctx, c.x, c.y, c.r, PALETTE.gold);
    ring(ctx, c.x, c.y, c.r - 2, 2, PALETTE.goldDeep);
  }
}

function drawBoss(ctx, hp = BOSS.hp) {
  shadedDisc(ctx, BOSS.x, BOSS.y, BOSS.r, '#2E4423', PALETTE.ink, PALETTE.gold, BOSS.rim);
  // Lime crystals on the rim: small bright ticks the boss reads by.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const x = BOSS.x + Math.cos(a) * (BOSS.r - 4);
    const y = BOSS.y + Math.sin(a) * (BOSS.r - 4);
    circle(ctx, x, y, 4, PALETTE.lime);
  }
  text(ctx, BOSS.name, BOSS.x, BOSS.y, 'bold 12px sans-serif', PALETTE.gold);
  // HP pips under the boss: filled gold for hp left, hollow for lost.
  for (let i = 0; i < BOSS.max; i++) {
    const x = BOSS.x - (BOSS.max - 1) * 11 + i * 22;
    const y = BOSS.y + BOSS.r + 18;
    if (i < hp) circle(ctx, x, y, 7, PALETTE.gold);
    else ring(ctx, x, y, 7, 2, PALETTE.gold);
  }
  text(ctx, 'BOSS HP ' + hp + '/' + BOSS.max, BOSS.x, BOSS.y + BOSS.r + 42, 'bold 15px sans-serif', PALETTE.white);
}

function drawComet(ctx) {
  // Gold trail first, then the big lime comet on top of it.
  ctx.beginPath();
  ctx.moveTo(TRAIL[0][0], TRAIL[0][1]);
  for (let i = 1; i < TRAIL.length; i++) ctx.lineTo(TRAIL[i][0], TRAIL[i][1]);
  ctx.lineWidth = 12;
  ctx.strokeStyle = PALETTE.gold;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(TRAIL[0][0], TRAIL[0][1]);
  for (let i = 1; i < TRAIL.length; i++) ctx.lineTo(TRAIL[i][0], TRAIL[i][1]);
  ctx.lineWidth = 6;
  ctx.strokeStyle = PALETTE.limeBright;
  ctx.stroke();
  const g = ctx.createRadialGradient(COMET.x, COMET.y, 2, COMET.x, COMET.y, COMET.glow);
  g.addColorStop(0, PALETTE.limeBright);
  g.addColorStop(0.35, PALETTE.lime);
  g.addColorStop(1, 'rgba(180,241,43,0)');
  circle(ctx, COMET.x, COMET.y, COMET.glow, g);
  circle(ctx, COMET.x, COMET.y, COMET.core, PALETTE.limeBright);
  ring(ctx, COMET.x, COMET.y, COMET.core, 3, PALETTE.white);
}

// Tight HUD: two rows, big key numbers, lime on near-black, debt in big gold.
function drawHud(ctx, save = SAVE) {
  text(ctx, 'WAVE ' + save.wave + ' OF ' + save.waves + ' — ' + save.waveName, 24, 30, 'bold 22px sans-serif', PALETTE.lime, 'left');
  text(ctx, 'SCORE ' + save.score.toLocaleString('en-US'), W / 2, 32, 'bold 36px sans-serif', PALETTE.lime);
  text(ctx, '0:' + String(save.timer).padStart(2, '0'), W - 24, 30, 'bold 28px sans-serif', PALETTE.white, 'right');
  text(ctx, 'LIVES ' + save.lives + ' · SHARDS ' + save.shards + ' · HULL ' + save.hull + '% · ×' + save.mult, 24, 68, 'bold 22px sans-serif', PALETTE.white, 'left');
  text(ctx, 'DEBT ' + save.debt + ' · DUE IN ' + save.dueIn + 's', W - 24, 68, 'bold 26px sans-serif', PALETTE.gold, 'right');
}

export function drawPlay(ctx, save = SAVE) {
  drawField(ctx);
  drawPlanets(ctx);
  drawRocks(ctx);
  drawCoins(ctx);
  drawBoss(ctx);
  drawComet(ctx);
  drawHud(ctx, save);
  text(ctx, 'FLARES ' + FLARES.incoming + ' INCOMING · ' + FLARES.inSeconds + 's', W / 2, 668, 'bold 20px sans-serif', PALETTE.gold);
}

export function drawCover(ctx) {
  drawField(ctx);
  drawPlanets(ctx);
  drawRocks(ctx);
  drawCoins(ctx);
  drawBoss(ctx);
  drawComet(ctx);
  drawHud(ctx);
  text(ctx, 'VOID DEBT', W / 2, 118, 'bold 64px sans-serif', PALETTE.lime);
  panel(ctx, 170, 158, 880, 62, PALETTE.gold);
  text(ctx, 'BORROW 20 NOW → OWE 30 NEXT WAVE', W / 2, 190, 'bold 34px sans-serif', PALETTE.gold);
  text(ctx, 'FLARES ' + FLARES.incoming + ' INCOMING · ' + FLARES.inSeconds + 's', W / 2, 700, 'bold 20px sans-serif', PALETTE.gold);
}

export function drawPick(ctx, save = SAVE) {
  drawField(ctx);
  // No planets here: even dimmed, a planet rim ghosting behind the
  // set-bonus line reads as text over a planet edge.
  drawBoss(ctx);
  // Dim the field hard so the cards punch and no planet rim shows through.
  ctx.fillStyle = 'rgba(5,7,3,0.85)';
  ctx.fillRect(0, 0, W, H);
  drawHud(ctx, save);
  text(ctx, 'PICK ONE — SPEND SHARDS, SHAPE THE DEBT', W / 2, 130, 'bold 36px sans-serif', PALETTE.lime);
  const cw = 340;
  const ch = 300;
  const gap = 40;
  const x0 = (W - (cw * 3 + gap * 2)) / 2;
  PICKS.forEach((p, i) => {
    const x = x0 + i * (cw + gap);
    const y = 200;
    panel(ctx, x, y, cw, ch, PALETTE.lime);
    text(ctx, p.name, x + cw / 2, y + 52, 'bold 30px sans-serif', PALETTE.lime);
    text(ctx, p.cost + ' SHARDS', x + cw / 2, y + 112, 'bold 34px sans-serif', PALETTE.gold);
    text(ctx, p.effect, x + cw / 2, y + 178, 'bold 18px sans-serif', PALETTE.white);
    text(ctx, 'PRESS ' + p.key, x + cw / 2, y + 252, 'bold 22px sans-serif', PALETTE.lime);
  });
  text(ctx, SET_BONUS, W / 2, 560, 'bold 26px sans-serif', PALETTE.gold);
  text(ctx, 'LOANS ' + save.loansUsed + '/' + save.loansMax + ' USED · DEBT ' + save.debt + ' OWED', W / 2, 606, 'bold 22px sans-serif', PALETTE.white);
}

export function drawGameOver(ctx, save = SAVE) {
  drawField(ctx);
  drawPlanets(ctx);
  // Dim the field so no planet rim pokes past the panel edge.
  ctx.fillStyle = 'rgba(5,7,3,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 190, 96, 900, 528, PALETTE.gold);
  text(ctx, 'GAME OVER — DEBT UNPAID', W / 2, 148, 'bold 44px sans-serif', PALETTE.gold);
  text(ctx, 'SCORE ' + save.score.toLocaleString('en-US'), W / 2, 212, 'bold 48px sans-serif', PALETTE.lime);
  let y = 268;
  for (const [name, value] of LEDGER) {
    text(ctx, name, 250, y, 'bold 22px sans-serif', PALETTE.white, 'left');
    text(ctx, value.toLocaleString('en-US'), 1030, y, 'bold 22px sans-serif', PALETTE.white, 'right');
    y += 30;
  }
  text(ctx, 'TOTAL ' + LEDGER_TOTAL.toLocaleString('en-US'), 250, y + 6, 'bold 24px sans-serif', PALETTE.lime, 'left');
  text(ctx, LEDGER_TOTAL.toLocaleString('en-US'), 1030, y + 6, 'bold 24px sans-serif', PALETTE.lime, 'right');
  text(ctx, 'WITHOUT DEBT: ' + WITHOUT_DEBT.toLocaleString('en-US'), W / 2, y + 52, 'bold 24px sans-serif', PALETTE.gold);
  text(ctx, 'LOANS ' + save.loansUsed + '/' + save.loansMax + ' USED · BEST ' + save.best.toLocaleString('en-US'), W / 2, y + 92, 'bold 20px sans-serif', PALETTE.dim);
}

export function drawMoment(ctx, save = SAVE) {
  drawField(ctx);
  drawPlanets(ctx);
  drawRocks(ctx);
  drawCoins(ctx);
  drawBoss(ctx);
  drawComet(ctx);
  // Gold coins flying out of the comet: the borrow, mid-flight.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 90 + (i % 3) * 26;
    circle(ctx, COMET.x + Math.cos(a) * r, COMET.y + Math.sin(a) * r * 0.7, 9, PALETTE.gold);
  }
  panel(ctx, 340, 96, 600, 76, PALETTE.gold);
  text(ctx, '+20 SHARDS — OWE 30', W / 2, 134, 'bold 38px sans-serif', PALETTE.gold);
  drawHud(ctx, save);
  text(ctx, 'BORROWED — THE CLOCK IS RUNNING', W / 2, 700, 'bold 22px sans-serif', PALETTE.lime);
}

export function drawScreen(ctx, name, save = SAVE) {
  if (name === 'cover') return drawCover(ctx);
  if (name === 'play') return drawPlay(ctx, save);
  if (name === 'pick') return drawPick(ctx, save);
  if (name === 'over') return drawGameOver(ctx, save);
  if (name === 'moment') return drawMoment(ctx, save);
  throw new Error('unknown screen: ' + name);
}
