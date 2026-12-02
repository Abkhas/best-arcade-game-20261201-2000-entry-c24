// VOID DEBT — the game's own record. One file, one job: save, ledger, proof, as text.
import { SAVE, LEDGER, LEDGER_TOTAL, WITHOUT_DEBT, BOSS, FLARES } from './config.js';

export function ledgerText() {
  const lines = LEDGER.map(([name, value]) => name + ' ' + value.toLocaleString('en-US'));
  lines.push('TOTAL ' + LEDGER_TOTAL.toLocaleString('en-US'));
  return lines.join('\n');
}

export function saveText() {
  return [
    'VOID DEBT',
    'WAVE ' + SAVE.wave + ' OF ' + SAVE.waves + ' "' + SAVE.waveName + '"',
    'SCORE ' + SAVE.score.toLocaleString('en-US'),
    'BEST ' + SAVE.best.toLocaleString('en-US'),
    'RUNS ' + SAVE.runs,
    'LIVES ' + SAVE.lives,
    'SHARDS ' + SAVE.shards,
    'HULL ' + SAVE.hull + '%',
    'DEBT ' + SAVE.debt,
    'LOANS ' + SAVE.loansUsed + '/' + SAVE.loansMax,
    'x' + SAVE.mult,
    'BOSS HP ' + SAVE.bossHp + '/' + SAVE.bossMax,
    'TIMER 0:' + String(SAVE.timer).padStart(2, '0'),
    'DUE IN ' + SAVE.dueIn + 's',
    'BOSS ' + BOSS.name,
    'FLARES ' + FLARES.incoming + ' INCOMING ' + FLARES.inSeconds + 's',
  ].join('\n');
}

export function proofText() {
  return [
    'WITHOUT DEBT: ' + WITHOUT_DEBT.toLocaleString('en-US'),
    'DEBT LEVERAGE: ' + (LEDGER_TOTAL - WITHOUT_DEBT).toLocaleString('en-US'),
    'LEDGER SUMS TO ' + LEDGER_TOTAL.toLocaleString('en-US'),
  ].join('\n');
}

export function dossierText() {
  return [saveText(), '', ledgerText(), '', proofText()].join('\n');
}
