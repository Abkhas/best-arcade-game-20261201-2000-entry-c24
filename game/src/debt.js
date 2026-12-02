// VOID DEBT — the interlock. One file, one job: borrow, its perfect rule, its picks.
// The verb is BORROW: shards now, a debt due at the wave clear. Everything else is support.
import { COSTS, PICKS, SET_BONUS } from './config.js';

// A PERFECT BORROW is taken while the comet is inside the slingshot window
// (within 10 degrees of the perfect line): the next loan owes 15, not 30.
export function perfectBorrowWindow(angleDeg) {
  return Math.abs(angleDeg) <= 10;
}

export function applyPerfectBorrow(run) {
  return { ...run, nextOwe: 15 };
}

// Take a pick card. The card costs shards; its effect is a modifier on the run.
// Two DEBT cards taken sets the set bonus: the next loan is interest-free (owes 20).
export function takePick(run, key) {
  const pick = PICKS.find((p) => p.key === key);
  if (!pick) return { run, ok: false, why: 'NO SUCH CARD' };
  if (run.over) return { run, ok: false, why: 'RUN OVER' };
  if (run.shards < pick.cost) return { run, ok: false, why: 'NEED ' + pick.cost + ' SHARDS' };
  let next = { ...run, shards: run.shards - pick.cost, debtCards: run.debtCards + 1 };
  if (key === '1') next = { ...next, nextOwe: 15 };
  if (key === '2') next = { ...next, loansMax: run.loansMax + 1 };
  if (key === '3') next = { ...next, oweEach: 25 };
  if (next.debtCards >= 2 && !next.freeLoan) next = { ...next, freeLoan: true };
  return { run: next, ok: true, why: '', pick };
}

export function setBonusText() {
  return SET_BONUS;
}

// The debt clock: how the HUD shows what is owed and when it is due.
export function debtLine(run) {
  return 'DEBT ' + run.debt + ' · DUE IN ' + run.dueIn + 's';
}

// What the score would have been without the debt: the leverage, made arithmetic.
export function withoutDebt(score, leverage) {
  return score - leverage;
}
