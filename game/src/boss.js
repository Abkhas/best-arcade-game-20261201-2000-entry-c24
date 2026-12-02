// VOID DEBT — the boss. One file, one job: THE VOID KING's clock and telegraphs.
// PULL 8s → DEVOUR 4s → COOL 6s, then it repeats. Rocks melt faster in DEVOUR.
import { BOSS } from './config.js';

export function bossPhase(elapsed) {
  const cycle = BOSS.pull + BOSS.devour + BOSS.cool;
  const t = elapsed % cycle;
  if (t < BOSS.pull) return { phase: 'PULL', left: BOSS.pull - t };
  if (t < BOSS.pull + BOSS.devour) return { phase: 'DEVOUR', left: BOSS.pull + BOSS.devour - t };
  return { phase: 'COOL', left: cycle - t };
}

export function bossTelegraph(phase) {
  if (phase === 'PULL') return 'THE VOID KING PULLS — 8s';
  if (phase === 'DEVOUR') return 'DEVOUR — ROCKS MELT FAST';
  return 'COOL — 6s SAFE';
}

export function damageBoss(hp, amount) {
  const next = Math.max(0, hp - amount);
  return { hp: next, dead: next === 0 };
}

export function bossHpLine(hp, max) {
  return 'BOSS HP ' + hp + '/' + max;
}
