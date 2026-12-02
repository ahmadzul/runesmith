// Drawing only: the world's state and the current screen in, pixels out. Everything is
// canvas vector work (no images, no fonts to load), on a fixed 1280x720 stage the page
// scales to the window. This module also owns the layout the pointer is hit-tested
// against, so what a player sees and what a click hits can never drift apart.
import { COMBO, FIELD, FONT, HERO, PALETTE } from './config.js';
import { LETTER_VALUES } from './letters.js';
import { WAVES } from './monsters.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_VICTORY = 'victory';

/** The rack's tiles: 8 squares of 96px with 12px gaps, centred, at y 520. */
export const RACK_LAYOUT = { y: 520, size: 96, gap: 12, x0: (FIELD.width - (8 * 96 + 7 * 12)) / 2 };

/** The three buttons under the rack. */
export const BUTTONS = {
  clear: { x: 214, y: 636, width: 180, height: 48, label: 'CLEAR (Esc)' },
  forge: { x: 470, y: 632, width: 340, height: 56, label: 'FORGE WORD (Enter)' },
  shuffle: { x: 886, y: 636, width: 180, height: 48, label: 'SHUFFLE' },
};

/** What a pointer tap at (x, y) means on the play screen, or null for empty stage. */
export function hitTest(x, y, screen) {
  if (screen !== SCREEN_PLAY) return { type: 'confirm' };
  if (y >= RACK_LAYOUT.y && y <= RACK_LAYOUT.y + RACK_LAYOUT.size) {
    const index = Math.floor((x - RACK_LAYOUT.x0) / (RACK_LAYOUT.size + RACK_LAYOUT.gap));
    if (index >= 0 && index < 8) {
      const within = x - RACK_LAYOUT.x0 - index * (RACK_LAYOUT.size + RACK_LAYOUT.gap);
      if (within <= RACK_LAYOUT.size) return { type: 'tile', index };
    }
  }
  for (const [type, rect] of Object.entries(BUTTONS)) {
    if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) return { type };
  }
  return null;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function bar(ctx, x, y, width, height, share, fill, back) {
  ctx.fillStyle = back;
  roundRect(ctx, x, y, width, height, height / 2);
  ctx.fill();
  if (share > 0) {
    ctx.fillStyle = fill;
    roundRect(ctx, x, y, Math.max(height, width * Math.min(1, share)), height, height / 2);
    ctx.fill();
  }
}

function text(ctx, value, x, y, size, color, align = 'center', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

/** Deterministic starfield: star i sits where a fixed hash of i puts it. */
function star(ctx, i) {
  const x = ((i * 379) % 1240) + 20;
  const y = ((i * 173) % 300) + 16;
  const r = (i % 3) * 0.7 + 0.8;
  ctx.fillStyle = 'rgba(245,238,218,0.5)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function backdrop(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (let i = 0; i < 46; i += 1) star(ctx, i);
  // The moon, with a soft halo.
  ctx.fillStyle = 'rgba(245,238,218,0.10)';
  ctx.beginPath();
  ctx.arc(1110, 110, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(1110, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.skyTop;
  ctx.beginPath();
  ctx.arc(1092, 96, 40, 0, Math.PI * 2);
  ctx.fill();
  // Two ruined pillars framing the arena, and the forge floor.
  for (const x of [36, 1176]) {
    ctx.fillStyle = PALETTE.pillar;
    ctx.fillRect(x, 150, 68, 470);
    ctx.fillStyle = PALETTE.pillarEdge;
    ctx.fillRect(x, 150, 68, 10);
    ctx.fillRect(x - 8, 130, 84, 22);
  }
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, 620, FIELD.width, 100);
  ctx.fillStyle = PALETTE.groundEdge;
  ctx.fillRect(0, 620, FIELD.width, 4);
  void time;
}

/** The smith: a hooded figure at an anvil, hammer raised — drawn, not loaded. */
function drawHero(ctx, x, y, hurt) {
  ctx.save();
  ctx.translate(x, y);
  // Anvil.
  ctx.fillStyle = '#3d3654';
  ctx.fillRect(-58, 74, 116, 18);
  ctx.fillRect(-16, 92, 32, 30);
  ctx.fillRect(-40, 120, 80, 10);
  // Cloak and hood.
  ctx.fillStyle = hurt > 0 ? '#7a3b4e' : '#4a3a96';
  ctx.beginPath();
  ctx.moveTo(-52, 78);
  ctx.quadraticCurveTo(-58, -30, 0, -62);
  ctx.quadraticCurveTo(58, -30, 52, 78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, -26, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2160';
  ctx.beginPath();
  ctx.arc(0, -34, 24, Math.PI, Math.PI * 2);
  ctx.fill();
  // Raised hammer arm.
  ctx.strokeStyle = '#f0c8a0';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(30, 6);
  ctx.lineTo(66, -34);
  ctx.stroke();
  ctx.fillStyle = '#8b93a3';
  ctx.fillRect(52, -58, 44, 16);
  ctx.fillStyle = '#6b4f2a';
  ctx.fillRect(62, -44, 8, 26);
  ctx.restore();
}

const MONSTER_COLORS = {
  slime: '#58c96b', imp: '#e2703a', bat: '#8a6fd6', golem: '#9aa3ad', wraith: '#5e6fb8', dragon: '#d64541',
};

/** One monster portrait per kind, all canvas shapes in a 260px box at (x, y). */
function drawMonster(ctx, kind, x, y, time) {
  const bob = Math.sin(time * 2) * 6;
  ctx.save();
  ctx.translate(x, y + bob);
  const c = MONSTER_COLORS[kind];
  ctx.fillStyle = c;
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  if (kind === 'slime') {
    ctx.beginPath();
    ctx.moveTo(-95, 95);
    ctx.quadraticCurveTo(-100, -30, -40, -58);
    ctx.quadraticCurveTo(0, -105, 45, -58);
    ctx.quadraticCurveTo(100, -25, 95, 95);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(-34, -30, 20, 30, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'imp') {
    ctx.beginPath();
    ctx.arc(0, 20, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-52, -18); ctx.lineTo(-78, -74); ctx.lineTo(-24, -48); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(52, -18); ctx.lineTo(78, -74); ctx.lineTo(24, -48); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(58, 55);
    ctx.quadraticCurveTo(110, 70, 96, 10);
    ctx.strokeStyle = c;
    ctx.lineWidth = 9;
    ctx.stroke();
  } else if (kind === 'bat') {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 18, -6);
      ctx.quadraticCurveTo(side * 105, -66, side * 128, 4);
      ctx.quadraticCurveTo(side * 92, 14, side * 84, 44);
      ctx.quadraticCurveTo(side * 52, 18, side * 22, 40);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(0, 14, 36, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-24, -24); ctx.lineTo(-16, -58); ctx.lineTo(-4, -28); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(24, -24); ctx.lineTo(16, -58); ctx.lineTo(4, -28); ctx.closePath(); ctx.fill();
  } else if (kind === 'golem') {
    roundRect(ctx, -62, -78, 124, 84, 16); ctx.fill();
    roundRect(ctx, -84, 2, 168, 92, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-60, 30); ctx.lineTo(-18, 52); ctx.lineTo(-34, 82); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, -70); ctx.lineTo(8, -34); ctx.stroke();
  } else if (kind === 'wraith') {
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.quadraticCurveTo(74, -88, 70, 6);
    ctx.quadraticCurveTo(68, 60, 44, 96);
    ctx.quadraticCurveTo(24, 66, 8, 98);
    ctx.quadraticCurveTo(-10, 64, -30, 98);
    ctx.quadraticCurveTo(-52, 58, -68, 8);
    ctx.quadraticCurveTo(-74, -86, 0, -96);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.ellipse(0, -38, 27, 33, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // dragon
    ctx.beginPath();
    ctx.moveTo(-30, 30);
    ctx.quadraticCurveTo(-120, -60, -58, -84);
    ctx.quadraticCurveTo(-16, -44, 6, -8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(6, 38, 66, 54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(48, -34, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(30, -62); ctx.lineTo(22, -100); ctx.lineTo(50, -72); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(66, -66); ctx.lineTo(70, -104); ctx.lineTo(84, -64); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(80, -22);
    ctx.lineTo(112, -14);
    ctx.lineTo(80, -4);
    ctx.closePath();
    ctx.fillStyle = '#f5eeda';
    ctx.fill();
    ctx.fillStyle = 'rgba(255,140,40,0.75)';
    ctx.beginPath();
    ctx.moveTo(112, -14);
    ctx.quadraticCurveTo(150, -6, 118, 12);
    ctx.quadraticCurveTo(138, 0, 112, -2);
    ctx.closePath();
    ctx.fill();
  }
  // Eyes and a mouth, shared by every portrait.
  ctx.fillStyle = '#14101f';
  if (kind === 'wraith') {
    ctx.beginPath(); ctx.arc(-10, -42, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(10, -42, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -18, 6, 10, 0, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'dragon') {
    ctx.beginPath(); ctx.arc(56, -40, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    const eyeY = kind === 'golem' ? -40 : kind === 'slime' ? -18 : -2;
    ctx.fillStyle = kind === 'golem' ? '#ffd94d' : '#14101f';
    ctx.beginPath(); ctx.arc(-20, eyeY, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(20, eyeY, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#14101f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, eyeY + 22, 16, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function panel(ctx, x, y, width, height) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, width, height, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, width, height, 14);
  ctx.stroke();
}

function drawHud(ctx, state, best) {
  text(ctx, `WAVE ${state.wave + 1} / ${WAVES.length}`, 130, 36, 24, PALETTE.muted, 'left');
  text(ctx, `SCORE ${state.score}`, 640, 36, 28, PALETTE.text);
  text(ctx, `BEST ${Math.max(best, state.score)}`, 1150, 36, 24, PALETTE.muted, 'right');
}

function drawFighter(ctx, state) {
  // Hero side.
  drawHero(ctx, 225, 300, state.flash);
  text(ctx, 'THE RUNESMITH', 225, 452, 22, PALETTE.text);
  bar(ctx, 105, 470, 240, 18, state.hp / HERO.maxHp, PALETTE.heroHp, '#33294d');
  text(ctx, `${state.hp} HP`, 225, 479, 15, '#14101f');
  // Monster side.
  const monster = state.monster;
  drawMonster(ctx, monster.kind, 1010, 300, state.time);
  text(ctx, monster.name.toUpperCase(), 1010, 452, 24, PALETTE.text);
  bar(ctx, 880, 470, 260, 18, monster.hp / monster.maxHp, PALETTE.monsterHp, '#33294d');
  text(ctx, `${monster.hp} / ${monster.maxHp}`, 1010, 479, 15, '#14101f');
  const urgency = state.attackIn <= 4 ? PALETTE.bad : PALETTE.muted;
  text(ctx, `strikes in ${Math.ceil(state.attackIn)}s — ${monster.damage} dmg`, 1010, 500, 19, urgency);
}

function drawWordAndRack(ctx, state, word) {
  // The word being forged, letter by letter over the anvil line.
  if (word.length > 0) {
    text(ctx, word.split('').join(' '), 640, 452, 44, PALETTE.gold);
  } else {
    text(ctx, 'click runes or type letters…', 640, 452, 21, PALETTE.muted);
  }
  // The combo lives under the word it feeds on: multiplier plus its shrinking window.
  if (state.combo > 0) {
    const multiplier = Math.min(COMBO.maxMultiplier, 1 + state.combo * COMBO.perStack);
    text(ctx, `COMBO x${multiplier.toFixed(2)}`, 640, 490, 22, PALETTE.crit);
    bar(ctx, 520, 502, 240, 6, state.comboIn / COMBO.window, PALETTE.crit, '#33294d');
  }
  state.rack.forEach((letter, index) => {
    const picked = state.selected.includes(index);
    const order = state.selected.indexOf(index);
    const x = RACK_LAYOUT.x0 + index * (RACK_LAYOUT.size + RACK_LAYOUT.gap);
    const y = RACK_LAYOUT.y - (picked ? 8 : 0);
    ctx.fillStyle = picked ? PALETTE.runePicked : PALETTE.rune;
    roundRect(ctx, x, y, RACK_LAYOUT.size, RACK_LAYOUT.size, 14);
    ctx.fill();
    ctx.strokeStyle = picked ? PALETTE.runePickedEdge : PALETTE.runeEdge;
    ctx.lineWidth = picked ? 4 : 2;
    roundRect(ctx, x, y, RACK_LAYOUT.size, RACK_LAYOUT.size, 14);
    ctx.stroke();
    text(ctx, letter, x + RACK_LAYOUT.size / 2, y + 44, 44, PALETTE.letter);
    text(ctx, `${LETTER_VALUES[letter]}`, x + RACK_LAYOUT.size - 16, y + RACK_LAYOUT.size - 16, 17, PALETTE.muted);
    if (picked) text(ctx, `${order + 1}`, x + 16, y + 16, 15, PALETTE.gold);
  });
  for (const [key, rect] of Object.entries(BUTTONS)) {
    const hot = key === 'forge';
    ctx.fillStyle = hot ? '#8a6d1f' : PALETTE.panel;
    roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 12);
    ctx.fill();
    ctx.strokeStyle = hot ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 12);
    ctx.stroke();
    text(ctx, rect.label, rect.x + rect.width / 2, rect.y + rect.height / 2 + 1, hot ? 24 : 19, hot ? '#ffe9a8' : PALETTE.text);
  }
}

function drawFloaters(ctx, state) {
  for (const f of state.floaters) {
    const share = 1 - f.age / f.life;
    ctx.globalAlpha = Math.max(0, share);
    text(ctx, f.text, f.x, f.y - f.age * 56, f.big ? 46 : 30, f.color);
    ctx.globalAlpha = 1;
  }
}

function drawPlay(ctx, state, best, word) {
  drawFighter(ctx, state);
  drawWordAndRack(ctx, state, word);
  drawFloaters(ctx, state);
  if (state.message && state.messageAge < 5) {
    text(ctx, state.message, 640, 82, 22, PALETTE.text);
  }
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,176,46,${(state.flash * 0.55).toFixed(3)})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
}

function drawTitle(ctx, state, best) {
  text(ctx, 'R U N E S M I T H', 640, 128, 84, PALETTE.gold);
  text(ctx, 'Forge words. Slay monsters.', 640, 192, 30, PALETTE.text);
  drawMonster(ctx, 'dragon', 1130, 130, state.time);
  drawHero(ctx, 150, 140, 0);
  panel(ctx, 290, 238, 700, 300);
  text(ctx, 'HOW TO PLAY', 640, 272, 26, PALETTE.gold);
  const lines = [
    'Your runes are letters. Click them — or type — to stack a word of 3+ letters.',
    'ENTER forges it: letter values plus length become damage.',
    'Long words can CRIT for double damage. Rare letters (Q Z X J) hit hardest.',
    'Forge quickly, back to back, to build a COMBO — up to x2.2 damage.',
    'Every monster strikes on its own timer, and a strike breaks your combo.',
    'Drop all 6 waves to win. If your HP reaches 0, the run ends.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 316 + i * 34, 20, PALETTE.text));
  if (best > 0) text(ctx, `BEST SCORE ${best}`, 640, 566, 22, PALETTE.muted);
  const pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'CLICK OR PRESS ENTER TO BEGIN', 640, 606, 28, PALETTE.good);
  ctx.globalAlpha = 1;
  void state;
}

function drawEnd(ctx, state, best, victory) {
  panel(ctx, 340, 170, 600, 380);
  text(ctx, victory ? 'THE FORGE PREVAILS!' : 'THE FORGE FALLS', 640, 232, 42, victory ? PALETTE.gold : PALETTE.bad);
  const rows = victory
    ? [
        ['Waves cleared', `${WAVES.length} / ${WAVES.length}`],
        ['Words forged', `${state.wordsCast}`],
        ['Longest word', state.bestWord || '—'],
        ['HP remaining', `${state.hp}`],
        ['FINAL SCORE', `${state.score}`],
        ['Best score', `${Math.max(best, state.score)}`],
      ]
    : [
        ['Fell on wave', `${state.wave + 1} / ${WAVES.length}`],
        ['Words forged', `${state.wordsCast}`],
        ['Longest word', state.bestWord || '—'],
        ['FINAL SCORE', `${state.score}`],
        ['Best score', `${Math.max(best, state.score)}`],
      ];
  rows.forEach(([label, value], i) => {
    const y = 300 + i * 38;
    text(ctx, label, 420, y, 22, PALETTE.muted, 'left', 400);
    text(ctx, value, 860, y, 22, PALETTE.text, 'right');
  });
  text(ctx, 'CLICK OR PRESS ENTER TO PLAY AGAIN', 640, 592, 24, PALETTE.good);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    /** view: { state, screen, best, word } — word is the selection's current spelling. */
    draw(view) {
      const { state, screen, best, word } = view;
      ctx.save();
      if (state.shake > 0) {
        const mag = state.shake * 14;
        ctx.translate(Math.sin(state.time * 90) * mag, Math.cos(state.time * 77) * mag * 0.6);
      }
      backdrop(ctx, state.time);
      if (screen === SCREEN_TITLE) {
        drawTitle(ctx, state, best);
      } else if (screen === SCREEN_VICTORY) {
        drawEnd(ctx, state, best, true);
      } else if (screen === SCREEN_OVER) {
        drawEnd(ctx, state, best, false);
      } else {
        drawHud(ctx, state, best);
        drawPlay(ctx, state, best, word);
        if (screen === SCREEN_PAUSED) {
          ctx.fillStyle = 'rgba(9,6,24,0.72)';
          ctx.fillRect(0, 0, FIELD.width, FIELD.height);
          text(ctx, 'PAUSED', 640, 330, 54, PALETTE.text);
          text(ctx, 'Press P or click to continue', 640, 386, 24, PALETTE.muted);
        }
      }
      ctx.restore();
    },
  };
}
