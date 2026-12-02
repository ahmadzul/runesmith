// Boot and the one loop: input arrives through handlers, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer paints
// what is there. Screens: title, play, paused, victory, game over.
//
// ?seed=N fixes the letter draws. ?shot=title|battle|combo|victory (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_CAST, EVENT_CRIT, EVENT_DEFEAT, EVENT_HURT, EVENT_INVALID, EVENT_VICTORY, EVENT_WAVE_CLEAR } from './world.js';
import { createInput } from './input.js';
import { createRenderer, hitTest, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_VICTORY } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const status = document.getElementById('status');

const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio(shot === null);

let screen = SCREEN_TITLE;
let best = 0;
try {
  best = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
} catch {
  best = 0; // Storage can be unavailable (private mode); the game does not need it.
}

function saveBest() {
  if (world.state.score > best) {
    best = world.state.score;
    try {
      localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // A best score that cannot be stored is only a number on this screen.
    }
  }
}

function announce(message) {
  if (status) status.textContent = message;
}

function react(events) {
  if (events & EVENT_INVALID) audio.invalid();
  if (events & EVENT_CAST) audio.cast((events & EVENT_CRIT) !== 0);
  if (events & EVENT_WAVE_CLEAR) audio.waveClear();
  if (events & EVENT_HURT) audio.hurt();
  if (events & EVENT_VICTORY) {
    screen = SCREEN_VICTORY;
    saveBest();
    audio.end(true);
    announce(`Victory! Final score ${world.state.score}.`);
  }
  if (events & EVENT_DEFEAT) {
    screen = SCREEN_OVER;
    saveBest();
    audio.end(false);
    announce(`The forge falls on wave ${world.state.wave + 1}. Score ${world.state.score}.`);
  }
}

function startRun() {
  world.reset();
  screen = SCREEN_PLAY;
  announce('The run begins. Forge words to strike the Mire Slime.');
}

const handlers = {
  letter(letter) {
    if (screen !== SCREEN_PLAY) return;
    if (world.typeLetter(letter)) audio.pick();
  },
  backspace() {
    if (screen === SCREEN_PLAY) world.backspace();
  },
  clear() {
    if (screen === SCREEN_PLAY) world.clearSelection();
  },
  cast() {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_VICTORY) {
      startRun();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      return;
    }
    if (screen === SCREEN_PLAY) react(world.cast());
  },
  confirm() {
    handlers.cast();
  },
  pause() {
    if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
    else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
  },
  tap(x, y) {
    const hit = hitTest(x, y, screen);
    if (hit === null) return;
    if (hit.type === 'confirm') {
      handlers.cast();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (hit.type === 'tile') {
      world.toggleTile(hit.index);
      audio.pick();
    } else if (hit.type === 'forge') react(world.cast());
    else if (hit.type === 'clear') world.clearSelection();
    else if (hit.type === 'shuffle') world.shuffleRack();
  },
};

function view() {
  return { state: world.state, screen, best, word: world.currentWord() };
}

if (shot !== null) {
  screen = stageShot(world, shot);
  renderer.draw(view());
  renderer.draw(view());
  window.__shotReady = true;
} else {
  createInput(canvas, handlers);
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        react(world.step(STEP));
        accumulator -= STEP;
        if (screen !== SCREEN_PLAY) {
          accumulator = 0;
          break;
        }
      }
    } else {
      // Menus still breathe: the portraits bob and the prompt pulses off the world clock.
      world.state.time += elapsed;
    }
    renderer.draw(view());
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
