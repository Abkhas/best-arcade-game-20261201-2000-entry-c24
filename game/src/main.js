// VOID DEBT — game loop. One file, one job: screens, frames, and the keys that move them.
import { SAVE, FRAME_LIMIT } from './config.js';
import { freshRun, borrow, burst, lock, hitRock, hitFlare, collectShard, tick, waveClear } from './state.js';
import { takePick } from './debt.js';
import { bossPhase, bossTelegraph } from './boss.js';
import { actionFor, helpLine } from './input.js';
import { drawScreen } from './render.js';
import { dossierText } from './dossier.js';

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  let screen = 'cover';
  let run = freshRun();
  let paused = false;
  let elapsed = 0;

  function render() {
    drawScreen(ctx, screen, run);
    if (screen === 'play') {
      const phase = bossPhase(elapsed);
      ctx.font = 'bold 20px sans-serif';
      ctx.fillStyle = '#FFC531';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bossTelegraph(phase.phase), 640, 700);
    }
  }

  function step() {
    if (paused || run.over) return;
    run = tick(run);
    elapsed += 1;
    if (run.frames >= FRAME_LIMIT) run = { ...run, over: true, overReason: 'TIME UP' };
    render();
  }

  function key(k) {
    const action = actionFor(k);
    if (action === null) return 'IGNORED';
    if (action === 'start') {
      if (screen === 'cover' || run.over) {
        run = freshRun();
        screen = 'play';
        elapsed = 0;
        render();
        return 'STARTED';
      }
      return 'IGNORED';
    }
    if (action === 'pause') {
      paused = !paused;
      render();
      return paused ? 'PAUSED' : 'RESUMED';
    }
    if (screen !== 'play' || run.over) return 'IGNORED';
    if (action === 'borrow') {
      const r = borrow(run);
      run = r.run;
      render();
      return r.ok ? 'BORROWED +' + r.gained + ' OWE ' + r.owed : 'REFUSED ' + r.why;
    }
    if (action === 'burst') {
      const r = burst(run);
      run = r.run;
      render();
      return r.ok ? 'BURST' : 'REFUSED ' + r.why;
    }
    if (action === 'lock') {
      const r = lock(run);
      run = r.run;
      render();
      return r.ok ? 'LOCKED' : 'REFUSED ' + r.why;
    }
    if (action === 'pick1' || action === 'pick2' || action === 'pick3') {
      const r = takePick(run, action.slice(-1));
      run = r.run;
      render();
      return r.ok ? 'PICKED ' + r.pick.name : 'REFUSED ' + r.why;
    }
    return 'IGNORED';
  }

  function show(name) {
    screen = name;
    render();
  }

  function state() {
    return { screen, run, paused, elapsed, help: helpLine(), record: dossierText() };
  }

  // The browser wiring: one listener, keys only, no network, no storage.
  function attach() {
    render();
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') e.preventDefault();
        key(e.key);
      });
      window.setInterval(step, 1000);
    }
  }

  return { render, step, key, show, state, attach, hitRock: () => { run = hitRock(run); render(); }, hitFlare: () => { run = hitFlare(run); render(); }, collectShard: () => { run = collectShard(run); render(); }, waveClear: () => { const r = waveClear(run); run = r.run; render(); return r; } };
}

const canvas = typeof document !== 'undefined' ? document.getElementById('game') : null;
if (canvas) {
  const game = createGame(canvas);
  game.attach();
}
