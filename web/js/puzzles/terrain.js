/**
 * Bảng số "đi từng bậc": bảng n × n ghi số nguyên, hai ô chung cạnh hơn kém nhau không quá 1.
 * Câu hỏi: số lặp nhiều nhất phải lặp ít nhất mấy lần? Đáp số là n (chứng minh ở crossing).
 * Bảng là danh sách n × n số, đọc theo từng hàng; 0 là ô trống. Ở đây chỉ dùng các số từ 1 đến 2n − 1: hai ô xa nhau nhất
 * cách nhau 2n − 2 bước, nên cộng thêm cùng một số vào mọi ô thì bảng nào cũng đưa được về khoảng đó.
 * @typedef {number[]} Terrain
 */

/** Cỡ của bảng. @param {Terrain} g */
export const sideOf = (g) => Math.sqrt(g.length);

/** Số lớn nhất cần dùng cho bảng n × n. @param {number} n */
export const topOf = (n) => 2 * n - 1;

/** @typedef {'easy' | 'medium' | 'hard' | 'none'} Level */

/**
 * Bốn số cho sẵn ở bốn góc (trên trái, trên phải, dưới trái, dưới phải), số cách điền đúng luật, và số cách tốt nhất
 * trong đó, tức là không số nào lặp quá n lần. Hai số sau do máy vét cạn; tests/terrain.test.js đếm lại.
 * Bốn góc càng gần nhau thì càng nhiều cách điền, và càng khó.
 * @type {Record<number, Record<Level, { corners: number[], legal: number, best: number }>>}
 */
export const PUZZLES = {
  3: {
    easy: { corners: [1, 3, 2, 4], legal: 4, best: 2 },
    medium: { corners: [1, 3, 3, 4], legal: 5, best: 1 },
    hard: { corners: [2, 3, 3, 4], legal: 24, best: 1 },
    none: { corners: [], legal: 5347, best: 92 },
  },
  4: {
    easy: { corners: [1, 4, 4, 6], legal: 19, best: 3 },
    medium: { corners: [1, 3, 3, 5], legal: 325, best: 9 },
    hard: { corners: [2, 3, 3, 4], legal: 11099, best: 1 },
    none: { corners: [], legal: 3280709, best: 972 },
  },
  5: {
    easy: { corners: [1, 5, 4, 8], legal: 56, best: 12 },
    medium: { corners: [1, 4, 4, 6], legal: 73867, best: 108 },
    hard: { corners: [3, 4, 4, 5], legal: 18231464, best: 1 },
    none: { corners: [], legal: 8735224829, best: 19840 },
  },
};

/** Bảng lúc đầu của một câu đố. @param {number} n @param {Level} level @returns {Terrain} */
export function opening(n, level) {
  const g = Array(n * n).fill(0);
  PUZZLES[n][level].corners.forEach((x, k) => (g[[0, n - 1, n * n - n, n * n - 1][k]] = x));
  return g;
}

/** Số bước đi từ ô i tới ô j, mỗi bước sang một ô chung cạnh. @param {number} n @param {number} i @param {number} j */
const steps = (n, i, j) => Math.abs(Math.floor(i / n) - Math.floor(j / n)) + Math.abs((i % n) - (j % n));

/** Các cặp ô chung cạnh, ô trái hoặc ô trên đứng trước. @param {number} cols @param {number} [rows] @returns {[number, number][]} */
export const borders = (cols, rows = cols) =>
  Array.from({ length: cols * rows }, (_, i) => i).flatMap((i) => {
    /** @type {[number, number][]} */
    const out = [];
    if (i % cols < cols - 1) out.push([i, i + 1]);
    if (i + cols < cols * rows) out.push([i, i + cols]);
    return out;
  });

/** Các cặp ô phạm luật: chung cạnh mà hơn kém nhau quá 1. @param {Terrain} g @param {number} [cols] */
export const cliffs = (g, cols = sideOf(g)) => borders(cols, g.length / cols).filter(([i, j]) => g[i] && g[j] && Math.abs(g[i] - g[j]) > 1);

/** Số lần xuất hiện của từng số: phần tử x là số ô ghi x. @param {Terrain} g @param {number} top */
export const tally = (g, top) => Array.from({ length: top + 1 }, (_, x) => (x ? g.filter((y) => y === x).length : 0));

/**
 * Với bảng đã điền kín và đúng luật: một số chắc chắn có ở mọi hàng, hoặc có ở mọi cột, nên lặp ít nhất n lần.
 * Đó là số b nhỏ nhất trong các số lớn nhất của từng hàng. Đi dọc một hàng (hay cột), số chỉ đổi từng 1 đơn vị, nên hàng nào
 * có số ≤ b và số ≥ b thì có b. Nếu có hàng Q thiếu b thì cả hàng Q lớn hơn b; còn hàng P đạt giá trị b thì mọi số ≤ b.
 * Khi đó cột nào cũng đi từ ≤ b tới > b, nên cột nào cũng có b.
 * @param {Terrain} g @returns {{ x: number, rows: boolean }} rows: có ở mọi hàng; không thì có ở mọi cột
 */
export function crossing(g) {
  const n = sideOf(g);
  const rows = Array.from({ length: n }, (_, r) => g.slice(r * n, r * n + n));
  const x = Math.min(...rows.map((row) => Math.max(...row)));
  return { x, rows: rows.every((row) => row.includes(x)) };
}

/**
 * Điền nốt các ô trống sao cho đúng luật và không số nào lặp quá cap lần; null là không có cách nào.
 * Mỗi ô giữ một khoảng số còn điền được: cách một ô đã điền d bước thì hơn kém số ở đó không quá d.
 * Lần nào cũng điền ô có khoảng hẹp nhất, thử số ít lặp nhất trước, và bỏ ngay khi một đoạn số không đủ chỗ cho các ô phải nằm trong đó.
 * @param {Terrain} g @param {number} [cap] @param {() => number} [rand] @returns {Terrain | null}
 */
export function finish(g, cap = sideOf(g), rand = Math.random) {
  const n = sideOf(g);
  const top = topOf(n);

  /** Điền x vào ô i: khoảng của mọi ô hẹp lại theo. @param {[number, number][]} spans @param {number} i @param {number} x @returns {[number, number][]} */
  const put = (spans, i, x) => spans.map(([lo, hi], j) => [Math.max(lo, x - steps(n, i, j)), Math.min(hi, x + steps(n, i, j))]);

  /** @param {[number, number][]} spans */
  const hopeless = (spans) => {
    if (spans.some(([lo, hi]) => lo > hi)) return true;
    for (let a = 1; a <= top; a++)
      for (let b = a; b <= top; b++) if (spans.filter(([lo, hi]) => lo >= a && hi <= b).length > cap * (b - a + 1)) return true;
    return false;
  };

  /** @param {[number, number][]} spans @returns {Terrain | null} */
  const search = (spans) => {
    if (hopeless(spans)) return null;
    let at = -1;
    spans.forEach(([lo, hi], i) => {
      if (hi > lo && (at < 0 || hi - lo < spans[at][1] - spans[at][0])) at = i;
    });
    if (at < 0) return spans.map(([lo]) => lo);
    const used = tally(spans.map(([lo, hi]) => (lo === hi ? lo : 0)), top);
    const [lo, hi] = spans[at];
    const tries = Array.from({ length: hi - lo + 1 }, (_, k) => ({ x: lo + k, cost: used[lo + k] + rand() })).sort((a, b) => a.cost - b.cost);
    for (const { x } of tries) {
      const done = search(put(spans, at, x));
      if (done) return done;
    }
    return null;
  };

  /** @type {[number, number][]} */
  let spans = g.map(() => [1, top]);
  g.forEach((x, i) => {
    if (x) spans = put(spans, i, x);
  });
  return search(spans);
}

/**
 * Số điền sai đường đầu tiên: trước nó vẫn còn cách điền nốt để không số nào lặp quá n lần, có nó thì hết cách.
 * @param {Terrain} start bảng lúc đầu @param {[number, number][]} entries các ô đã điền theo thứ tự: [ô, số]
 * @returns {number} vị trí trong entries, -1 là chưa sai
 */
export function firstWrong(start, entries) {
  const g = [...start];
  let way = finish(g);
  return entries.findIndex(([at, x]) => {
    g[at] = x;
    if (way?.[at] !== x) way = finish(g);
    return !way;
  });
}

/**
 * Bảng n × n ngẫu nhiên đúng luật, trông như bản đồ đồi núi: cộng vài làn sóng, chia cho độ dốc lớn nhất rồi làm tròn.
 * Hai ô chung cạnh trước khi làm tròn hơn kém nhau chưa tới 1, nên làm tròn xong hơn kém nhau không quá 1.
 * @param {number} n @param {() => number} [rand] @returns {Terrain}
 */
export function hills(n, rand = Math.random) {
  const waves = Array.from({ length: 4 }, () => {
    const turn = rand() * 2 * Math.PI;
    const pace = (Math.PI * (0.8 + 1.6 * rand())) / n;
    return { x: pace * Math.cos(turn), y: pace * Math.sin(turn), from: rand() * 2 * Math.PI, tall: 1 / pace };
  });
  const heights = Array.from({ length: n * n }, (_, i) => waves.reduce((sum, w) => sum + w.tall * Math.sin(w.x * (i % n) + w.y * Math.floor(i / n) + w.from), 0));
  const steepest = Math.max(...borders(n).map(([i, j]) => Math.abs(heights[i] - heights[j])));
  const g = heights.map((x) => Math.round((0.98 * x) / steepest));
  const low = Math.min(...g);
  return g.map((x) => x - low + 1);
}
