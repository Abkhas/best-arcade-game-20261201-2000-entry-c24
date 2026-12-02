// VOID DEBT — headless logic test. One file, one job: prove the rules hold, exit 0.
// Run: node src/sim.js (from game/). No network, no files, no JSON.stringify anywhere.
import { SAVE, LEDGER, LEDGER_TOTAL, WITHOUT_DEBT, COSTS } from './config.js';
import { freshRun, borrow, waveClear, burst, lock, hitRock, hitFlare, collectShard, slingshot, tick } from './state.js';
import { perfectBorrowWindow, applyPerfectBorrow, takePick, setBonusText, debtLine, withoutDebt } from './debt.js';
import { bossPhase, bossTelegraph, damageBoss, bossHpLine } from './boss.js';
import { actionFor, helpLine } from './input.js';
import { mulberry32, orbitPoint, pullToward, pushTrail, stepRock } from './physics.js';
import { buildField, fieldsEqual } from './world.js';
import { dossierText } from './dossier.js';

let passed = 0;
let failed = 0;
function check(name, got, want) {
  const ok = deepEqual(got, want);
  if (ok) passed++;
  else { failed++; console.log('FAIL ' + name + ': got ' + show(got) + ', want ' + show(want)); }
}
function deepEqual(a, b) {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) if (!deepEqual(a[k], b[k])) return false;
  return true;
}
function show(v) {
  if (typeof v === 'string') return "'" + v + "'";
  if (typeof v === 'object' && v !== null) {
    const keys = Object.keys(v);
    return '{' + keys.slice(0, 6).map((k) => k + ':' + show(v[k])).join(',') + (keys.length > 6 ? ',…' : '') + '}';
  }
  return String(v);
}

// 1. Ledger sums exactly; without-debt is arithmetic, not a claim.
check('ledger sum', LEDGER.reduce((s, r) => s + r[1], 0), LEDGER_TOTAL);
check('ledger rows', LEDGER.length, 7);
check('without-debt', withoutDebt(LEDGER_TOTAL, 15300), WITHOUT_DEBT);
check('without-debt fn', withoutDebt(97650, 15300), 82350);

// 2. Borrow: +20 now, owe 30 at the wave clear.
{
  const r0 = freshRun();
  check('fresh shards', r0.shards, 68);
  check('fresh debt', r0.debt, 30);
  check('fresh loans', r0.loansUsed, 1);
  const r1 = borrow(r0);
  check('borrow ok', r1.ok, true);
  check('borrow gained', r1.gained, 20);
  check('borrow owed', r1.owed, 30);
  check('borrow shards', r1.run.shards, 88);
  check('borrow debt', r1.run.debt, 60);
  check('borrow loans', r1.run.loansUsed, 2);
}
// 3. Borrow refusals: no slot left, run over.
{
  const full = { ...freshRun(), loansUsed: 3 };
  check('borrow no slot', borrow(full).ok, false);
  check('borrow no slot why', borrow(full).why, 'NO LOAN SLOT');
  const over = { ...freshRun(), over: true };
  check('borrow post-run', borrow(over).ok, false);
  check('borrow post-run why', borrow(over).why, 'RUN OVER');
}
// 4. Perfect borrow: inside 10 degrees the next loan owes 15.
check('perfect window 10', perfectBorrowWindow(10), true);
check('perfect window 0', perfectBorrowWindow(0), true);
check('perfect window 11', perfectBorrowWindow(11), false);
{
  const r0 = applyPerfectBorrow(freshRun());
  const r1 = borrow(r0);
  check('perfect borrow owes', r1.owed, 15);
  check('perfect borrow debt', r1.run.debt, 45);
}
// 5. Set bonus: two DEBT cards → the next loan is interest-free (owes 20).
{
  let run = { ...freshRun(), shards: 100 };
  const a = takePick(run, '1');
  check('pick1 ok', a.ok, true);
  run = a.run;
  const b = takePick(run, '2');
  check('pick2 ok', b.ok, true);
  run = b.run;
  check('set bonus armed', run.freeLoan, true);
  const c = borrow(run);
  check('free loan owes', c.owed, 20);
  check('free loan spent', c.run.freeLoan, false);
  check('set bonus text', setBonusText(), 'TWO DEBT CARDS — ONE LOAN IS INTEREST-FREE');
}
// 6. Pick cards: costs, effects, refusals.
{
  let run = { ...freshRun(), shards: 100 };
  const a = takePick(run, '1');
  check('pick1 cost', a.run.shards, 85);
  check('pick1 nextOwe', a.run.nextOwe, 15);
  const b = takePick(run, '2');
  check('pick2 cost', b.run.shards, 80);
  check('pick2 loansMax', b.run.loansMax, 4);
  const c = takePick(run, '3');
  check('pick3 cost', c.run.shards, 90);
  check('pick3 oweEach', c.run.oweEach, 25);
  const broke = { ...freshRun(), shards: 5 };
  check('pick broke', takePick(broke, '1').ok, false);
  check('pick unknown', takePick(run, '9').ok, false);
  check('debt line', debtLine(freshRun()), 'DEBT 30 · DUE IN 12s');
}
// 7. Burst 10 / lock 5 + refusals.
{
  const r0 = freshRun();
  const b = burst(r0);
  check('burst ok', b.ok, true);
  check('burst cost', b.run.shards, 58);
  check('burst not ready', burst(b.run).ok, false);
  const l = lock(r0);
  check('lock ok', l.ok, true);
  check('lock cost', l.run.shards, 63);
  check('lock not ready', lock(l.run).ok, false);
  const broke = { ...freshRun(), shards: 4 };
  check('burst broke', burst(broke).ok, false);
  check('lock broke', lock(broke).ok, false);
  const over = { ...freshRun(), over: true };
  check('burst post-run', burst(over).ok, false);
}
// 8. Wave clear: pay in full, or the hull pays.
{
  const rich = { ...freshRun(), shards: 100, debt: 30 };
  const p = waveClear(rich);
  check('wave clear pays', p.paid, 30);
  check('wave clear shards', p.run.shards, 70);
  check('wave clear debt', p.run.debt, 0);
  const poor = { ...freshRun(), shards: 10, debt: 30, hull: 77 };
  const q = waveClear(poor);
  check('wave clear unpaid', q.unpaid, true);
  check('wave clear hull', q.run.hull, 62);
  check('wave clear debt zero', q.run.debt, 0);
  const lethal = { ...freshRun(), shards: 0, debt: 30, hull: 15 };
  const r = waveClear(lethal);
  check('wave clear lethal over', r.run.over, true);
  check('wave clear lethal why', r.run.overReason, 'DEBT UNPAID');
  const free = { ...freshRun(), debt: 0 };
  check('wave clear no debt', waveClear(free).paid, 0);
}
// 9. Rock: −15 hull, multiplier resets to 1; lethal ends the run.
{
  const r0 = { ...freshRun(), mult: 22 };
  const r1 = hitRock(r0);
  check('rock hull', r1.hull, 62);
  check('rock mult reset', r1.mult, 1);
  const lethal = { ...freshRun(), hull: 15 };
  const r2 = hitRock(lethal);
  check('rock lethal over', r2.over, true);
  check('rock lethal why', r2.overReason, 'PLANET HIT');
}
// 10. Flare: −10 hull, multiplier untouched.
{
  const r0 = { ...freshRun(), mult: 22 };
  const r1 = hitFlare(r0);
  check('flare hull', r1.hull, 67);
  check('flare mult kept', r1.mult, 22);
  const lethal = { ...freshRun(), hull: 10 };
  check('flare lethal why', hitFlare(lethal).overReason, 'FLARE HIT');
}
// 11. Shard: +100 × multiplier; slingshot raises mult, capped at 22.
{
  const r0 = freshRun();
  const r1 = collectShard(r0);
  check('shard count', r1.shards, 69);
  check('shard score', r1.score, 97650 + 100 * 22);
  const low = { ...freshRun(), mult: 21 };
  check('slingshot up', slingshot(low).mult, 22);
  check('slingshot cap', slingshot(freshRun()).mult, 22);
}
// 12. Boss clock: PULL 8s → DEVOUR 4s → COOL 6s, then repeats.
check('boss phase 0', bossPhase(0).phase, 'PULL');
check('boss phase 7', bossPhase(7).phase, 'PULL');
check('boss phase 8', bossPhase(8).phase, 'DEVOUR');
check('boss phase 11', bossPhase(11).phase, 'DEVOUR');
check('boss phase 12', bossPhase(12).phase, 'COOL');
check('boss phase 17', bossPhase(17).phase, 'COOL');
check('boss phase 18', bossPhase(18).phase, 'PULL');
check('boss telegraph pull', bossTelegraph('PULL'), 'THE VOID KING PULLS — 8s');
check('boss telegraph devour', bossTelegraph('DEVOUR'), 'DEVOUR — ROCKS MELT FAST');
check('boss damage', damageBoss(6, 2).hp, 4);
check('boss dead', damageBoss(1, 1).dead, true);
check('boss hp line', bossHpLine(6, 7), 'BOSS HP 6/7');
// 13. Keys.
check('key l', actionFor('l'), 'borrow');
check('key L', actionFor('L'), 'borrow');
check('key b', actionFor('b'), 'burst');
check('key o', actionFor('o'), 'lock');
check('key 1', actionFor('1'), 'pick1');
check('key 2', actionFor('2'), 'pick2');
check('key 3', actionFor('3'), 'pick3');
check('key Enter', actionFor('Enter'), 'start');
check('key p', actionFor('p'), 'pause');
check('key x', actionFor('x'), null);
check('help line', helpLine(), '[L] BORROW 20 · [B] BURST 10 · [O] LOCK 5 · [1/2/3] PICK · [P] PAUSE');
// 14. Physics: orbit, pull, trail cap, rock step, scatter bounds.
{
  const p = orbitPoint(0, 0, 10, 0);
  check('orbit x', p[0], 10);
  check('orbit y', Math.abs(p[1]) < 1e-9, true);
  const pull = pullToward(0, 0, 3, 4, 5);
  check('pull x', pull[0], 3);
  check('pull y', pull[1], 4);
  let trail = [];
  for (let i = 0; i < 10; i++) trail = pushTrail(trail, [i, i], 5);
  check('trail cap', trail.length, 5);
  check('trail last', trail[4], [9, 9]);
  const rock = stepRock({ x: -50, y: 100, r: 10 }, -5, 0, 1280, 720);
  check('rock wraps', rock.x, 1320);
}
// 15. World deterministic: same seed, same field; another seed differs.
{
  const a = buildField();
  const b = buildField();
  check('field deterministic', fieldsEqual(a, b), true);
  const c = buildField(999);
  check('field seed matters', fieldsEqual(a, c), false);
  check('stars count', a.stars.length, 90);
  check('dust count', a.dust.length, 40);
}
// 16. Mulberry32 deterministic.
{
  const g1 = mulberry32(251202);
  const g2 = mulberry32(251202);
  const draws1 = [g1(), g1(), g1(), g1(), g1()];
  const draws2 = [g2(), g2(), g2(), g2(), g2()];
  check('rng deterministic', draws1, draws2);
  check('rng in range', draws1.every((v) => v >= 0 && v < 1), true);
}
// 17. Frames finite: the timer ends the run; 600 ticks never run away.
{
  let run = freshRun();
  for (let i = 0; i < 600; i++) run = tick(run);
  check('600 ticks over', run.over, true);
  check('600 ticks reason', run.overReason, 'TIME UP');
  check('600 ticks frames', run.frames <= 600, true);
  check('tick dueIn', tick(freshRun()).dueIn, 11);
}
// 18. The record: save, ledger, proof all present.
{
  const t = dossierText();
  check('record has score', t.includes('97,650'), true);
  check('record has wave', t.includes('WAVE 9 OF 12 "DEBT"'), true);
  check('record has ledger', t.includes('DEBT LEVERAGE 15,300'), true);
  check('record has proof', t.includes('WITHOUT DEBT: 82,350'), true);
  check('save frozen wave', SAVE.wave, 9);
  check('save frozen mult', SAVE.mult, 22);
  check('costs borrow', COSTS.borrowGain, 20);
  check('costs owe', COSTS.borrowOwe, 30);
}

console.log('sim: ' + passed + ' passed, ' + failed + ' failed');
if (failed > 0) process.exit(1);
