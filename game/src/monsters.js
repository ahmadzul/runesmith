// The six waves: one monster each, tougher and quicker to strike as the forge heats up.
// `kind` names the portrait the renderer draws; the rest is the fight in numbers.

export const WAVES = [
  { kind: 'slime', name: 'Mire Slime', hp: 40, damage: 6, attackPeriod: 16, taunt: 'It gurgles at your runes.' },
  { kind: 'imp', name: 'Cinder Imp', hp: 65, damage: 8, attackPeriod: 15, taunt: 'It juggles sparks, daring you to spell.' },
  { kind: 'bat', name: 'Gloom Bat', hp: 90, damage: 10, attackPeriod: 14, taunt: 'It shrieks every word you start.' },
  { kind: 'golem', name: 'Stone Golem', hp: 130, damage: 12, attackPeriod: 14, taunt: 'Words will have to chip stone.' },
  { kind: 'wraith', name: 'Night Wraith', hp: 170, damage: 14, attackPeriod: 13, taunt: 'It has forgotten every word but one.' },
  { kind: 'dragon', name: 'Ember Dragon', hp: 260, damage: 16, attackPeriod: 12, taunt: 'The last forge-guard. Spell well, smith.' },
];

/** How many waves stand between the player and victory. */
export const WAVE_COUNT = WAVES.length;
