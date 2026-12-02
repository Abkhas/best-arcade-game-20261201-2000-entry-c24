// VOID DEBT — the hand-in. Node 22, standard library only.
// Copies this directory's game/ and screenshots/ to the output directory and
// writes dossier.json with the vendored make.fun library. The dossier is the
// summary the judge reads; it must equal what buildDossier writes from the
// same game/ and screenshots/, so this program writes exactly that and nothing
// else. Run it from anywhere: MAKEFUN_OUTPUT_DIR stands in for /output.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest refuse
// an entry the scorer would refuse (more than 4 screenshots or one over 256 KiB;
// more than 993 files in game/ or 48 MiB of game files, or a path over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  const dest = join(out, 'dossier.json');
  writeFileSync(dest, buildDossier(out, caps), { mode: 0o644 });
  chmodSync(dest, 0o644);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: no dossier.json written: ' + err.message);
  for (const line of refusals(out)) console.error('  ' + line);
  process.exitCode = 1;
}

// My own compact refusal check: every problem buildDossier could find, one
// line each. It reads only directory listings, file sizes and the first 8
// bytes of each screenshot — it never reads a game's source.
function refusals(dir: string): string[] {
  const found: string[] = [];
  const walk = (root: string): { path: string; bytes: number; dir: boolean }[] => {
    const out: { path: string; bytes: number; dir: boolean }[] = [];
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      let entries: { name: string; isDirectory: () => boolean; isFile: () => boolean }[] = [];
      try {
        entries = readdirSync(rel === '' ? root : join(root, rel), { withFileTypes: true });
      } catch {
        found.push('dossier: ' + (rel === '' ? root : join(root, rel)) + ' cannot be read');
        continue;
      }
      for (const e of entries) {
        const p = rel === '' ? e.name : rel + '/' + e.name;
        const st = lstatSync(join(root, p));
        out.push({ path: p, bytes: st.size, dir: st.isDirectory() });
        if (st.isDirectory()) stack.push(p);
      }
    }
    return out;
  };
  const game = walk(join(dir, 'game'));
  const gameFiles = game.filter((f) => !f.dir);
  if (gameFiles.length === 0) found.push('dossier: game/ holds no files');
  if (game.length > 993) found.push('dossier cap: game/ has ' + game.length + ' entries (max 993)');
  const gameBytes = gameFiles.reduce((s, f) => s + f.bytes, 0);
  if (gameBytes > 50331648) found.push('dossier cap: game/ files come to ' + gameBytes + ' bytes (max 50331648)');
  for (const f of gameFiles) if (Buffer.byteLength(f.path) > 1000) found.push('dossier cap: game/' + f.path + ' is a path over 1000 bytes');
  const index = gameFiles.find((f) => f.path === 'index.html');
  if (!index) found.push('dossier: game/index.html is missing');
  else if (index.bytes > 1048576) found.push('dossier cap: game/index.html is ' + index.bytes + ' bytes (max 1048576)');
  const shotsDir = join(dir, 'screenshots');
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory');
  }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
  if (shots.length > 4) found.push('dossier cap: screenshots/ has ' + shots.length + ' files (max 4)');
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const path = join(shotsDir, name);
    const size = lstatSync(path).size;
    if (size > 262144) found.push('dossier cap: screenshots/' + name + ' is ' + size + ' bytes (max 262144)');
    const head = Buffer.alloc(8);
    const fd = openSync(path, 'r');
    try {
      readSync(fd, head, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
      found.push('dossier: screenshots/' + name + ' is neither a PNG nor a JPEG');
    }
  }
  return found;
}
