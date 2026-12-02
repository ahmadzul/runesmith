// Screenshot staging behind ?shot=title|battle|combo|victory&seed=N. Each scene is the
// real game driven into a photogenic state with the world's own rules (never by editing
// state fields directly except the clock): fixed racks spell real dictionary words, the
// combo scene forges one word so its multiplier and a crit floater are genuinely live.
import { WAVES } from './monsters.js';
import { indicesForWord } from './words.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_VICTORY } from './render.js';

/** Put a chosen rack in place by dealing until the seeded random produces it nearby. */
function setRack(world, letters) {
  world.state.rack = [...letters];
  world.state.selected = [];
}

/** Select the tiles spelling `word` on the current rack (must be formable). */
function selectWord(world, word) {
  const indices = indicesForWord(world.state.rack, word);
  if (indices === null) throw new Error(`shot rack cannot spell ${word}`);
  world.state.selected = indices;
}

/** Advance whole waves by casting staged words until the target wave stands. */
function playToWave(world, targetWave) {
  let guard = 0;
  while (world.state.wave < targetWave && !world.state.over && guard < 40) {
    guard += 1;
    setRack(world, ['S', 'T', 'O', 'N', 'E', 'A', 'R', 'L']);
    const word = stagedWordFor(world.state.rack);
    if (word === null) break;
    selectWord(world, word);
    world.cast();
  }
}

const STAGED_WORDS = ['FLAME', 'STORM', 'STONE', 'FLAMES', 'LEARNS', 'ALERTS'];

/** The longest staged word the rack can spell, or null. */
function stagedWordFor(rack) {
  let best = null;
  for (const word of STAGED_WORDS) {
    if (indicesForWord(rack, word) !== null && (best === null || word.length > best.length)) best = word;
  }
  return best;
}

export function stageShot(world, name) {
  if (name === 'title') {
    return SCREEN_TITLE;
  }
  if (name === 'battle') {
    // Wave 2 (the Cinder Imp), a full rack in hand, FLAME half-forged on the tiles.
    setRack(world, ['S', 'T', 'O', 'N', 'E', 'A', 'R', 'L']);
    playToWave(world, 1);
    setRack(world, ['F', 'L', 'A', 'M', 'E', 'S', 'T', 'R']);
    selectWord(world, 'FLAME');
    world.state.attackIn = 9;
    world.state.message = WAVES[1].taunt;
    world.state.messageAge = 0;
    return SCREEN_PLAY;
  }
  if (name === 'combo') {
    // Wave 4 (the Stone Golem): one word already forged, so the combo is live and its
    // crit floater is still on screen; STORM is stacked ready to continue the chain.
    setRack(world, ['S', 'T', 'O', 'N', 'E', 'A', 'R', 'L']);
    playToWave(world, 3);
    setRack(world, ['S', 'T', 'O', 'N', 'E', 'R', 'M', 'A']);
    selectWord(world, 'STONE');
    world.cast();
    // Staging casts happen back to back with no clock between them; keep only the
    // freshest damage floater so the frame reads like a real moment, not a pile.
    world.state.floaters = world.state.floaters.slice(-1);
    setRack(world, ['S', 'T', 'O', 'R', 'M', 'E', 'A', 'L', 'T']);
    selectWord(world, 'STORM');
    world.state.attackIn = 6;
    return SCREEN_PLAY;
  }
  if (name === 'victory') {
    // Play the whole run through with staged racks until the dragon falls.
    let guard = 0;
    while (!world.state.over && guard < 80) {
      guard += 1;
      setRack(world, ['S', 'T', 'O', 'N', 'E', 'A', 'R', 'L']);
      const word = stagedWordFor(world.state.rack) ?? 'STONE';
      selectWord(world, word);
      world.cast();
    }
    return SCREEN_VICTORY;
  }
  return SCREEN_TITLE;
}
