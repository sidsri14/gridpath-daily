// Mulberry32 deterministic PRNG
export function createPrng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashDateString(dateStr) {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash << 5) - hash + dateStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export const COLORS = [
  { id: 1, name: "Orange", hex: "#FF4500", emoji: "🟧" },
  { id: 2, name: "Blue", hex: "#0079D3", emoji: "🟦" },
  { id: 3, name: "Green", hex: "#46D160", emoji: "🟩" },
  { id: 4, name: "Yellow", hex: "#FFB000", emoji: "🟨" },
  { id: 5, name: "Purple", hex: "#7193FF", emoji: "🟪" }
];

export function generateDailyPuzzle(dateStr = new Date().toISOString().slice(0, 10), size = 5) {
  const seed = hashDateString(dateStr);
  const prng = createPrng(seed);

  const templates = [
    {
      pairs: [
        { colorId: 1, start: [0, 0], end: [4, 0] },
        { colorId: 2, start: [0, 1], end: [4, 1] },
        { colorId: 3, start: [0, 2], end: [4, 2] },
        { colorId: 4, start: [0, 3], end: [2, 3] },
        { colorId: 5, start: [0, 4], end: [4, 4] }
      ]
    },
    {
      pairs: [
        { colorId: 1, start: [0, 0], end: [0, 4] },
        { colorId: 2, start: [1, 1], end: [3, 1] },
        { colorId: 3, start: [1, 2], end: [3, 2] },
        { colorId: 4, start: [1, 3], end: [4, 3] },
        { colorId: 5, start: [4, 0], end: [4, 4] }
      ]
    },
    {
      pairs: [
        { colorId: 1, start: [0, 0], end: [3, 3] },
        { colorId: 2, start: [0, 4], end: [3, 1] },
        { colorId: 3, start: [1, 0], end: [4, 3] },
        { colorId: 4, start: [2, 0], end: [4, 2] },
        { colorId: 5, start: [0, 2], end: [4, 4] }
      ]
    },
    {
      pairs: [
        { colorId: 1, start: [0, 1], end: [3, 4] },
        { colorId: 2, start: [0, 2], end: [2, 0] },
        { colorId: 3, start: [1, 2], end: [4, 1] },
        { colorId: 4, start: [1, 4], end: [4, 4] },
        { colorId: 5, start: [3, 0], end: [4, 3] }
      ]
    }
  ];

  const templateIndex = Math.floor(prng() * templates.length);
  const selected = templates[templateIndex];

  return {
    date: dateStr,
    size,
    pairs: selected.pairs,
    colors: COLORS.slice(0, selected.pairs.length)
  };
}
