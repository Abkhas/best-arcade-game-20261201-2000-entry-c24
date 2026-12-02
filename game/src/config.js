// VOID DEBT — frozen save, ledger, costs, palette, layout, picks.
// One file, one job: every number the game and its renders agree on lives here.
export const SAVE = Object.freeze({
  wave: 9,
  waves: 12,
  waveName: 'DEBT',
  score: 97650,
  best: 101300,
  runs: 58,
  lives: 7,
  shards: 68,
  hull: 77,
  debt: 30,
  loansUsed: 1,
  loansMax: 3,
  mult: 22,
  bossHp: 6,
  bossMax: 7,
  timer: 54,
  dueIn: 12,
});

export const LEDGER = Object.freeze([
  ['SLINGSHOT CHAIN', 24100],
  ['STAR SHARDS', 18700],
  ['DEBT LEVERAGE', 15300],
  ['PERFECT BORROWS', 11900],
  ['WAVE CLEARS', 10400],
  ['BOSS DAMAGE', 9600],
  ['FLARE DODGES', 7650],
]);
export const LEDGER_TOTAL = 97650;
export const WITHOUT_DEBT = 82350;

export const COSTS = Object.freeze({
  borrowGain: 20,
  borrowOwe: 30,
  borrowOweFree: 20,
  burst: 10,
  lock: 5,
  cheapBorrow: 15,
  extraSlot: 20,
  lowerInterest: 10,
  unpaidHull: 15,
  rockHull: 15,
  flareHull: 10,
  shardValue: 100,
});

export const PALETTE = Object.freeze({
  field: '#0A0D06',
  fieldEdge: '#050703',
  lime: '#B4F12B',
  limeBright: '#D6FF4D',
  limeDim: '#7DA81F',
  gold: '#FFC531',
  goldDeep: '#D9930D',
  ink: '#101408',
  rock: '#2A2E22',
  rockEdge: '#FFC531',
  white: '#F2F7E6',
  panel: '#0E120A',
  panelEdge: '#B4F12B',
  dim: '#8A9A6B',
});

export const BOSS = Object.freeze({
  name: 'THE VOID KING',
  hp: 6,
  max: 7,
  pull: 8,
  devour: 4,
  cool: 6,
  x: 1140,
  y: 300,
  r: 60,
  rim: 6,
});

// Planets: big discs with strong rims, readable at sheet scale.
// Field scene lives below y 240 (HUD + title + headline banner occupy the top).
export const PLANETS = Object.freeze([
  { name: 'VERDANT', x: 300, y: 330, r: 80, inner: '#C9F24B', outer: '#5E8A12', rim: '#D6FF4D', rimW: 4 },
  { name: 'AURELIA', x: 1000, y: 300, r: 60, inner: '#FFD964', outer: '#B97A08', rim: '#FFC531', rimW: 4 },
  { name: 'OBSIDIAN', x: 850, y: 540, r: 100, inner: '#1A2113', outer: '#070903', rim: '#B4F12B', rimW: 4 },
]);

// Rocks: charcoal discs with gold rims — the threats.
export const ROCKS = Object.freeze([
  { name: 'rock-a', x: 620, y: 500, r: 26 },
  { name: 'rock-b', x: 480, y: 620, r: 22 },
  { name: 'rock-c', x: 1100, y: 480, r: 28 },
]);

// Gold debt coins scattered on the field.
export const COINS = Object.freeze([
  { x: 200, y: 520, r: 10 },
  { x: 420, y: 270, r: 10 },
  { x: 700, y: 300, r: 10 },
  { x: 1080, y: 600, r: 10 },
  { x: 560, y: 660, r: 10 },
]);

// The comet's slingshot trail: fixed points, shared by both renderers.
// A real arc: it swings up around VERDANT, then flattens into the comet.
export const TRAIL = Object.freeze([
  [150, 690], [250, 630], [350, 545], [450, 465], [540, 420], [600, 412], [640, 420],
]);
export const COMET = Object.freeze({ x: 640, y: 420, core: 22, glow: 85 });

export const PICKS = Object.freeze([
  { key: '1', name: 'CHEAPER BORROW', cost: 15, effect: 'NEXT LOAN OWES 15, NOT 30' },
  { key: '2', name: '+1 LOAN SLOT', cost: 20, effect: 'FOUR LOANS A RUN, NOT THREE' },
  { key: '3', name: 'LOWER INTEREST', cost: 10, effect: 'EVERY LOAN OWES 25, NOT 30' },
]);
export const SET_BONUS = 'TWO DEBT CARDS — ONE LOAN IS INTEREST-FREE';

export const FLARES = Object.freeze({ incoming: 2, inSeconds: 5 });

export const WORLD_SEED = 251202;
export const FRAME_LIMIT = 600;
