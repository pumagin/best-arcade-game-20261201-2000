// rng.js — a tiny seeded random-number generator (mulberry32) so a
// screenshot run can replay the exact same night with ?seed=, while a
// normal game seeds itself from the clock and Math.random.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickRng(query) {
  const seedParam = query.get('seed');
  const seed = seedParam === null
    ? (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0
    : (parseInt(seedParam, 10) >>> 0) || 1;
  return makeRng(seed);
}
