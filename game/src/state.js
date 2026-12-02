// VOID DEBT — run state and its only mutators. One file, one job: what changes, and how.
// Every change to a run goes through one of these functions; nothing else mutates state.
import { SAVE, COSTS } from './config.js';

export function freshRun() {
  return {
    wave: SAVE.wave,
    score: SAVE.score,
    lives: SAVE.lives,
    shards: SAVE.shards,
    hull: SAVE.hull,
    debt: SAVE.debt,
    loansUsed: SAVE.loansUsed,
    loansMax: SAVE.loansMax,
    mult: SAVE.mult,
    bossHp: SAVE.bossHp,
    timer: SAVE.timer,
    dueIn: SAVE.dueIn,
    burstReady: true,
    lockReady: true,
    over: false,
    overReason: '',
    frames: 0,
    // Pick modifiers, all off until a card is taken.
    nextOwe: null,
    oweEach: COSTS.borrowOwe,
    freeLoan: false,
    debtCards: 0,
  };
}

export function canBorrow(run) {
  if (run.over) return { ok: false, why: 'RUN OVER' };
  if (run.loansUsed >= run.loansMax) return { ok: false, why: 'NO LOAN SLOT' };
  return { ok: true, why: '' };
}

// BORROW: +20 shards now, owe at the next wave clear. The owe is set by the modifiers:
// a free loan owes 20, a cheap-borrow loan owes 15, lower interest owes 25, else 30.
export function borrow(run) {
  const check = canBorrow(run);
  if (!check.ok) return { run, ok: false, why: check.why };
  let owe = run.oweEach;
  if (run.freeLoan) owe = COSTS.borrowOweFree;
  else if (run.nextOwe !== null) owe = run.nextOwe;
  const next = {
    ...run,
    shards: run.shards + COSTS.borrowGain,
    debt: run.debt + owe,
    loansUsed: run.loansUsed + 1,
    freeLoan: false,
    nextOwe: null,
  };
  return { run: next, ok: true, why: '', gained: COSTS.borrowGain, owed: owe };
}

// WAVE CLEAR: the debt comes due. Pay it in full, or the hull pays instead.
export function waveClear(run) {
  if (run.over) return { run, ok: false, why: 'RUN OVER' };
  if (run.debt === 0) return { run: { ...run, dueIn: SAVE.dueIn }, ok: true, why: '', paid: 0 };
  if (run.shards >= run.debt) {
    return { run: { ...run, shards: run.shards - run.debt, debt: 0, dueIn: SAVE.dueIn }, ok: true, why: '', paid: run.debt };
  }
  const hull = run.hull - COSTS.unpaidHull;
  const next = { ...run, debt: 0, hull, dueIn: SAVE.dueIn };
  if (hull <= 0) {
    next.over = true;
    next.overReason = 'DEBT UNPAID';
    next.hull = 0;
  }
  return { run: next, ok: true, why: '', paid: 0, unpaid: true };
}

export function burst(run) {
  if (run.over) return { run, ok: false, why: 'RUN OVER' };
  if (!run.burstReady) return { run, ok: false, why: 'BURST NOT READY' };
  if (run.shards < COSTS.burst) return { run, ok: false, why: 'NEED 10 SHARDS' };
  return { run: { ...run, shards: run.shards - COSTS.burst, burstReady: false }, ok: true, why: '' };
}

export function lock(run) {
  if (run.over) return { run, ok: false, why: 'RUN OVER' };
  if (!run.lockReady) return { run, ok: false, why: 'LOCK NOT READY' };
  if (run.shards < COSTS.lock) return { run, ok: false, why: 'NEED 5 SHARDS' };
  return { run: { ...run, shards: run.shards - COSTS.lock, lockReady: false }, ok: true, why: '' };
}

export function hitRock(run) {
  if (run.over) return run;
  const hull = run.hull - COSTS.rockHull;
  const next = { ...run, hull: Math.max(0, hull), mult: 1 };
  if (hull <= 0) {
    next.over = true;
    next.overReason = 'PLANET HIT';
    next.hull = 0;
  }
  return next;
}

export function hitFlare(run) {
  if (run.over) return run;
  const hull = run.hull - COSTS.flareHull;
  const next = { ...run, hull: Math.max(0, hull) };
  if (hull <= 0) {
    next.over = true;
    next.overReason = 'FLARE HIT';
    next.hull = 0;
  }
  return next;
}

export function collectShard(run) {
  if (run.over) return run;
  return { ...run, shards: run.shards + 1, score: run.score + COSTS.shardValue * run.mult };
}

// A clean slingshot pass raises the multiplier by one, up to the cap of 22.
export function slingshot(run) {
  if (run.over) return run;
  return { ...run, mult: Math.min(run.mult + 1, 22) };
}

export function tick(run) {
  if (run.over) return run;
  const timer = run.timer - 1;
  const dueIn = run.dueIn > 0 ? run.dueIn - 1 : 0;
  const next = { ...run, timer: Math.max(0, timer), dueIn, frames: run.frames + 1 };
  if (timer <= 0) {
    next.over = true;
    next.overReason = 'TIME UP';
  }
  return next;
}
