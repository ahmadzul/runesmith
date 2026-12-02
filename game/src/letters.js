// The rune bag: which letters exist, how often each is drawn, and what each is worth.
// Frequencies follow ordinary English, so racks feel like the language sounds; the values
// pay more for the letters that are hard to place, which is what makes a long or awkward
// word worth forging.

/** Draw weight per letter (roughly English frequency, vowels generous so racks stay playable). */
export const LETTER_WEIGHTS = {
  A: 82, B: 15, C: 28, D: 43, E: 120, F: 22, G: 20, H: 59, I: 70, J: 2, K: 8, L: 40,
  M: 26, N: 67, O: 75, P: 19, Q: 1, R: 60, S: 63, T: 91, U: 28, V: 10, W: 21, X: 2,
  Y: 20, Z: 1,
};

/** Damage value per letter: common letters are cheap, rare letters hit hard. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

export const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/** The bag as one flat array of letters, each repeated by its weight, built once. */
const BAG = (() => {
  const letters = [];
  for (const [letter, weight] of Object.entries(LETTER_WEIGHTS)) {
    for (let i = 0; i < weight; i += 1) letters.push(letter);
  }
  return letters;
})();

/** One letter drawn from the bag on the given random stream. */
export function drawLetter(random) {
  return BAG[Math.floor(random() * BAG.length)];
}

/** How many of a rack's letters are vowels. */
export function countVowels(rack) {
  return rack.reduce((sum, letter) => sum + (VOWELS.has(letter) ? 1 : 0), 0);
}
