/**
 * Lan màu trên bảng: lúc đầu tô đỏ vài ô; mỗi bước tô đỏ mọi ô có chung cạnh với một ô đỏ.
 * Sau k bước, một ô đỏ khi và chỉ khi nó cách một ô ban đầu không quá k (khoảng cách |dr| + |dc|).
 * @typedef {{ r: number, c: number }} Pos
 */

/**
 * Bước mà mỗi ô được tô (0 với ô ban đầu).
 * @param {number} rows @param {number} cols @param {Pos[]} seeds @returns {number[][]}
 */
export function spreadSteps(rows, cols, seeds) {
  const d = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  let frontier = seeds.filter((p) => p.r >= 0 && p.r < rows && p.c >= 0 && p.c < cols);
  for (const p of frontier) d[p.r][p.c] = 0;
  for (let step = 1; frontier.length; step++) {
    /** @type {Pos[]} */
    const next = [];
    for (const { r, c } of frontier)
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const p = { r: r + dr, c: c + dc };
        if (p.r < 0 || p.r >= rows || p.c < 0 || p.c >= cols || d[p.r][p.c] <= step) continue;
        d[p.r][p.c] = step;
        next.push(p);
      }
    frontier = next;
  }
  return d;
}

/** Số bước để cả bảng đỏ. @param {number} rows @param {number} cols @param {Pos[]} seeds */
export const stepsToFill = (rows, cols, seeds) => Math.max(...spreadSteps(rows, cols, seeds).flat());

/** @param {number} n @param {number} k @param {number} [from] @returns {Generator<number[]>} */
function* combos(n, k, from = 0) {
  if (k === 0) {
    yield [];
    return;
  }
  for (let i = from; i <= n - k; i++) for (const rest of combos(n, k - 1, i + 1)) yield [i, ...rest];
}

/**
 * Vét cạn mọi cách chọn m ô ban đầu.
 * @param {number} rows @param {number} cols @param {number} m
 */
export function survey(rows, cols, m) {
  /** @type {Map<number, number>} */
  const histogram = new Map();
  let best = Infinity;
  /** @type {Pos[][]} */
  let bestExamples = [];
  let total = 0;
  for (const idx of combos(rows * cols, m)) {
    const seeds = idx.map((i) => ({ r: Math.floor(i / cols), c: i % cols }));
    const k = stepsToFill(rows, cols, seeds);
    total++;
    histogram.set(k, (histogram.get(k) ?? 0) + 1);
    if (k < best) {
      best = k;
      bestExamples = [];
    }
    if (k === best) bestExamples.push(seeds);
  }
  return { total, best, histogram, bestExamples };
}
