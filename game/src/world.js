// The RUNESMITH world: the whole fight as data and rules, with no drawing and no input
// in it. The hero holds a rack of letter runes; forging a word spends those runes to
// damage the wave's monster; the monster strikes back on its own timer; quick successive
// words build a combo; six waves win the game, an empty health bar loses it.
import { COMBO, CRIT, HERO, MIN_WORD, RACK_SIZE, SCORE } from './config.js';
import { countVowels, drawLetter } from './letters.js';
import { WAVES } from './monsters.js';
import { baseDamage, canForm, critChance, findFormableWord, isWord } from './words.js';

export const EVENT_CAST = 1;
export const EVENT_CRIT = 2;
export const EVENT_HURT = 4;
export const EVENT_WAVE_CLEAR = 8;
export const EVENT_VICTORY = 16;
export const EVENT_DEFEAT = 32;
export const EVENT_INVALID = 64;

/** A floating combat note (damage dealt, a strike taken) the renderer animates and fades. */
function floater(text, x, y, color, big) {
  return { text, x, y, color, big, age: 0, life: 1.15 };
}

export function createWorld(random) {
  const state = {
    hp: HERO.maxHp,
    score: 0,
    wordsCast: 0,
    bestWord: '',
    wave: 0,
    rack: [],
    selected: [],
    monster: null,
    attackIn: 0,
    combo: 0,
    comboIn: 0,
    time: 0,
    shake: 0,
    flash: 0,
    message: '',
    messageAge: 99,
    floaters: [],
    over: false,
    won: false,
  };

  /** A fresh rack that always holds at least two vowels and at least one formable word. */
  function dealRack() {
    for (let attempt = 0; attempt < 60; attempt += 1) {
      const rack = Array.from({ length: RACK_SIZE }, () => drawLetter(random));
      if (countVowels(rack) < 2) continue;
      if (findFormableWord(rack) === null) continue;
      return rack;
    }
    // Sixty failures is effectively impossible; fall back to a rack with a known word in it.
    return ['S', 'T', 'O', 'N', 'E', 'A', 'R', 'L'];
  }

  function startWave(index) {
    const spec = WAVES[index];
    state.wave = index;
    state.monster = { ...spec, maxHp: spec.hp };
    state.attackIn = spec.attackPeriod;
    state.selected = [];
    state.message = spec.taunt;
    state.messageAge = 0;
  }

  function reset() {
    state.hp = HERO.maxHp;
    state.score = 0;
    state.wordsCast = 0;
    state.bestWord = '';
    state.combo = 0;
    state.comboIn = 0;
    state.time = 0;
    state.shake = 0;
    state.flash = 0;
    state.floaters = [];
    state.over = false;
    state.won = false;
    state.rack = dealRack();
    startWave(0);
  }

  /** The word the selected runes currently spell, in selection order. */
  function currentWord() {
    return state.selected.map((index) => state.rack[index]).join('');
  }

  /** Add a rack tile to the word (or take it back out if it is already in). */
  function toggleTile(index) {
    if (state.over) return;
    const at = state.selected.indexOf(index);
    if (at === -1) state.selected.push(index);
    else state.selected.splice(at, 1);
  }

  /** Select the first unused tile showing `letter` (the keyboard path); false if none. */
  function typeLetter(letter) {
    if (state.over) return false;
    const index = state.rack.findIndex((tile, i) => tile === letter && !state.selected.includes(i));
    if (index === -1) return false;
    state.selected.push(index);
    return true;
  }

  function backspace() {
    state.selected.pop();
  }

  function clearSelection() {
    state.selected = [];
  }

  /** Trade the whole rack for a fresh one; the monster's timer keeps running. */
  function shuffleRack() {
    if (state.over) return;
    state.rack = dealRack();
    state.selected = [];
    state.message = 'Fresh runes. The monster does not wait.';
    state.messageAge = 0;
  }

  function comboMultiplier() {
    if (state.combo === 0) return 1;
    return Math.min(COMBO.maxMultiplier, 1 + state.combo * COMBO.perStack);
  }

  /**
   * Forge the selected word. Returns event flags: an invalid word shakes and costs
   * nothing but time; a valid one damages the monster, replaces the spent runes,
   * feeds the combo, and may clear the wave or win the game.
   */
  function cast() {
    if (state.over) return 0;
    const word = currentWord();
    if (word.length < MIN_WORD || !isWord(word) || !canForm(state.rack, word)) {
      state.shake = 0.35;
      state.message = word.length < MIN_WORD ? 'Too short: forge at least three letters.' : `"${word}" is not a word the forge knows.`;
      state.messageAge = 0;
      return EVENT_INVALID;
    }
    const crit = random() < critChance(word);
    const damage = Math.round(baseDamage(word) * comboMultiplier() * (crit ? CRIT.multiplier : 1));
    const monster = state.monster;
    monster.hp = Math.max(0, monster.hp - damage);
    state.score += damage;
    state.wordsCast += 1;
    if (word.length > state.bestWord.length) state.bestWord = word;
    state.combo += 1;
    state.comboIn = COMBO.window;
    state.floaters.push(floater(crit ? `CRIT ${damage}!` : `${damage}`, 800, 250, crit ? '#ffb02e' : '#f5eeda', crit));
    if (crit) state.flash = 0.3;
    // The spent runes are replaced; the rack is re-dealt if it has become a dead end.
    const spent = new Set(state.selected);
    state.rack = state.rack.map((tile, i) => (spent.has(i) ? drawLetter(random) : tile));
    state.selected = [];
    if (findFormableWord(state.rack) === null) state.rack = dealRack();
    state.message = crit ? `${word} — a critical forging!` : `${word} strikes for ${damage}.`;
    state.messageAge = 0;
    let events = EVENT_CAST | (crit ? EVENT_CRIT : 0);
    if (monster.hp <= 0) {
      state.score += SCORE.waveClear;
      if (state.wave + 1 >= WAVES.length) {
        state.score += SCORE.victory + state.hp * SCORE.hpBonusPerPoint;
        state.over = true;
        state.won = true;
        events |= EVENT_VICTORY;
      } else {
        state.hp = Math.min(HERO.maxHp, state.hp + HERO.waveClearHeal);
        startWave(state.wave + 1);
        events |= EVENT_WAVE_CLEAR;
      }
    }
    return events;
  }

  /**
   * Advance the fight by dt seconds: the monster's strike timer, the combo decay,
   * and the cosmetic timers (floaters, shake, flash, message age).
   */
  function step(dt) {
    state.time += dt;
    state.shake = Math.max(0, state.shake - dt);
    state.flash = Math.max(0, state.flash - dt);
    state.messageAge += dt;
    for (const f of state.floaters) f.age += dt;
    state.floaters = state.floaters.filter((f) => f.age < f.life);
    if (state.over) return 0;
    if (state.comboIn > 0) {
      state.comboIn -= dt;
      if (state.comboIn <= 0) state.combo = 0;
    }
    state.attackIn -= dt;
    if (state.attackIn > 0) return 0;
    const monster = state.monster;
    state.attackIn = monster.attackPeriod;
    state.hp = Math.max(0, state.hp - monster.damage);
    state.combo = 0;
    state.comboIn = 0;
    state.floaters.push(floater(`-${monster.damage} HP`, 330, 250, '#ff6b5e', false));
    state.shake = Math.max(state.shake, 0.3);
    state.message = `${monster.name} strikes for ${monster.damage}! Your combo breaks.`;
    state.messageAge = 0;
    if (state.hp <= 0) {
      state.over = true;
      state.won = false;
      return EVENT_HURT | EVENT_DEFEAT;
    }
    return EVENT_HURT;
  }

  reset();
  return { state, reset, currentWord, toggleTile, typeLetter, backspace, clearSelection, shuffleRack, cast, step, comboMultiplier };
}
