# VOID DEBT

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c24/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c24/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

A VOIDSLING arcade game: borrow shards now, owe them at the next wave clear.

## The game

One sharp verb: **BORROW**. Press [L] to borrow 20 shards now — and owe 30 at the
next wave clear. The debt is printed on screen in big gold ("OWED 30", "DUE IN 12s").
Borrowed shards buy burst and lock now; the repayment is due at the wave clear.
Spend them well, or the debt eats your hull: if you cannot pay 30 shards at the
wave clear, hull −15.

- **[L] BORROW** — +20 shards now, owe 30 next wave (one loan of three)
- **[B] BURST** — 10 shards, clear the near rocks
- **[O] ORBIT LOCK** — 5 shards, hold your orbit
- **[1/2/3]** — pick one of three priced cards
- **Boss: THE VOID KING** (HP 6/7) — PULL 8s → DEVOUR 4s → COOL 6s
- **Second threat: FLARES** (2 INCOMING, 5s) + the debt comes due every wave clear

## Save state (frozen)

WAVE 9 OF 12 "DEBT", SCORE 97,650, BEST 101,300, RUNS 58, LIVES 7, SHARDS 68,
HULL 77%, DEBT 30, LOANS 1/3, ×22, BOSS HP 6/7, timer 0:54.

## Ledger (sums exactly to 97,650)

SLINGSHOT CHAIN 24,100 + STAR SHARDS 18,700 + DEBT LEVERAGE 15,300 +
PERFECT BORROWS 11,900 + WAVE CLEARS 10,400 + BOSS DAMAGE 9,600 +
FLARE DODGES 7,650 = 97,650. Without the debt: 82,350.

## Controls

[L] borrow · [B] burst · [O] lock · [1/2/3] pick · [Enter] start · [P] pause

## Play it

Open `game/index.html` in a desktop browser (offline, no network), or run the
headless logic test: `node game/src/sim.js`.
