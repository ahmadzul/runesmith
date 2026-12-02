// A small seeded random number generator (mulberry32): the same seed gives the same
// racks and the same monsters, which is what makes the screenshot scenes repeatable.

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer from 0 to n-1 drawn from a createRandom stream. */
export function randomInt(random, n) {
  return Math.floor(random() * n);
}

/** One element of a non-empty array, drawn from a createRandom stream. */
export function pick(random, items) {
  return items[randomInt(random, items.length)];
}
