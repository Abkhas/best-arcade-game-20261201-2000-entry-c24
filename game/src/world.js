// VOID DEBT — deterministic field. One file, one job: the stars and dust from one seed.
import { mulberry32 } from './physics.js';
import { WORLD_SEED } from './config.js';

// The field is fixed by the seed: same seed, same stars, same dust, every run.
export function buildField(seed = WORLD_SEED) {
  const rand = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({ x: Math.floor(rand() * 1280), y: Math.floor(rand() * 720), r: rand() < 0.12 ? 2 : 1, gold: rand() < 0.3 });
  }
  const dust = [];
  for (let i = 0; i < 40; i++) {
    dust.push({ x: Math.floor(rand() * 1280), y: Math.floor(rand() * 720), r: 1 + Math.floor(rand() * 2) });
  }
  return { stars, dust };
}

// Two fields from the same seed are identical, point for point.
export function fieldsEqual(a, b) {
  if (a.stars.length !== b.stars.length || a.dust.length !== b.dust.length) return false;
  for (let i = 0; i < a.stars.length; i++) {
    const s = a.stars[i];
    const t = b.stars[i];
    if (s.x !== t.x || s.y !== t.y || s.r !== t.r || s.gold !== t.gold) return false;
  }
  for (let i = 0; i < a.dust.length; i++) {
    if (a.dust[i].x !== b.dust[i].x || a.dust[i].y !== b.dust[i].y) return false;
  }
  return true;
}
