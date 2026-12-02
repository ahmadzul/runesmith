// RUNESMITH tuning: every number and colour the game runs on, in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the player's screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The hero: hit points at the start, and the heal granted for clearing a wave. */
export const HERO = { maxHp: 100, waveClearHeal: 12 };

/** How many letter runes the player holds at once. */
export const RACK_SIZE = 8;

/** The shortest word that can be forged. */
export const MIN_WORD = 3;

/**
 * Combo: casting another word within `window` seconds of the last cast grows the stack by
 * one; each stack adds `perStack` to the damage multiplier, up to `maxMultiplier`.
 */
export const COMBO = { window: 6, perStack: 0.15, maxMultiplier: 2.2 };

/** Critical hits: chance by word length (short, five or six letters, seven or more), and the multiplier. */
export const CRIT = { chanceShort: 0.05, chanceMid: 0.18, chanceLong: 0.35, multiplier: 2 };

/** Extra damage per letter past the third, before multipliers: length is power. */
export const LENGTH_BONUS = 4;

/** Score: damage dealt counts in full; a wave clear and a victory add these. */
export const SCORE = { waveClear: 50, victory: 250, hpBonusPerPoint: 2 };

export const PALETTE = {
  backdrop: '#0d0a1a',
  skyTop: '#1c1440',
  skyBottom: '#0d0a1a',
  moon: '#f5eeda',
  pillar: '#241c4e',
  pillarEdge: '#3a2d75',
  ground: '#171029',
  groundEdge: '#2e2360',
  panel: '#1d1740',
  panelEdge: '#4a3a96',
  text: '#f2ecff',
  muted: '#a79fd1',
  gold: '#f2c94c',
  rune: '#2c2160',
  runeEdge: '#6f5bd6',
  runePicked: '#57449e',
  runePickedEdge: '#ffd94d',
  letter: '#f5eeda',
  good: '#7be495',
  bad: '#ff6b5e',
  crit: '#ffb02e',
  heroHp: '#7be495',
  monsterHp: '#ff6b5e',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'runesmith.best';
