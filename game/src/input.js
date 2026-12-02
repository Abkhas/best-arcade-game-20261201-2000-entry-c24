// VOID DEBT — input. One file, one job: keys to actions, nothing else.
// L borrow · B burst · O orbit lock · 1/2/3 pick a card · Enter start · P pause.
export const KEYS = Object.freeze({
  borrow: 'l',
  burst: 'b',
  lock: 'o',
  pick1: '1',
  pick2: '2',
  pick3: '3',
  start: 'Enter',
  pause: 'p',
});

export function actionFor(key) {
  const k = typeof key === 'string' ? key.toLowerCase() : '';
  if (k === KEYS.borrow) return 'borrow';
  if (k === KEYS.burst) return 'burst';
  if (k === KEYS.lock) return 'lock';
  if (k === KEYS.pick1) return 'pick1';
  if (k === KEYS.pick2) return 'pick2';
  if (k === KEYS.pick3) return 'pick3';
  if (key === KEYS.start) return 'start';
  if (k === KEYS.pause) return 'pause';
  return null;
}

export function helpLine() {
  return '[L] BORROW 20 · [B] BURST 10 · [O] LOCK 5 · [1/2/3] PICK · [P] PAUSE';
}
