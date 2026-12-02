// VOID DEBT — orbit, pull, trail, seeded RNG. One file, one job: motion math only.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Orbit position: angle advances with speed, radius fixed.
export function orbitPoint(cx, cy, radius, angle) {
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

// Slingshot pull: the comet is pulled toward the planet, stronger when closer.
export function pullToward(px, py, tx, ty, strength) {
  const dx = tx - px;
  const dy = ty - py;
  const d = Math.hypot(dx, dy) || 1;
  return [dx / d * strength, dy / d * strength];
}

// Trail: keep the last N positions, oldest dropped.
export function pushTrail(trail, point, cap) {
  const next = [...trail, point];
  while (next.length > cap) next.shift();
  return next;
}

// A rock steps along its drift each frame; wraps inside the field.
export function stepRock(rock, vx, vy, w, h) {
  let x = rock.x + vx;
  let y = rock.y + vy;
  if (x < -40) x = w + 40;
  if (x > w + 40) x = -40;
  if (y < -40) y = h + 40;
  if (y > h + 40) y = -40;
  return { ...rock, x, y };
}
