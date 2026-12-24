/**
 * Tô bảng bằng nhiều màu và tìm hình chữ nhật có bốn góc cùng màu. -1 là ô chưa tô.
 * @typedef {number[][]} Grid
 * @typedef {{ r1: number, r2: number, c1: number, c2: number, color: number }} Rect
 */

/** @param {number} rows @param {number} cols @returns {Grid} */
export const emptyGrid = (rows, cols) => Array.from({ length: rows }, () => Array(cols).fill(-1));

/**
 * Mọi hình chữ nhật có bốn góc cùng màu (mỗi hình một lần).
 * @param {Grid} g @param {number} [max] @returns {Rect[]}
 */
export function findRects(g, max = Infinity) {
  /** @type {Rect[]} */
  const out = [];
  const cols = g[0]?.length ?? 0;
  for (let r1 = 0; r1 < g.length; r1++)
    for (let r2 = r1 + 1; r2 < g.length; r2++) {
      /** @type {Map<number, number[]>} */
      const byColor = new Map();
      for (let c = 0; c < cols; c++) {
        const x = g[r1][c];
        if (x >= 0 && x === g[r2][c]) byColor.set(x, [...(byColor.get(x) ?? []), c]);
      }
      for (const [color, cs] of byColor)
        for (let i = 0; i < cs.length; i++)
          for (let j = i + 1; j < cs.length; j++) {
            out.push({ r1, r2, c1: cs[i], c2: cs[j], color });
            if (out.length >= max) return out;
          }
    }
  return out;
}

/** Diện tích, tính theo số bước giữa các góc. @param {Rect} r */
const area = (r) => (r.r2 - r.r1) * (r.c2 - r.c1);

/** Hình to đứng trước: dễ thấy bốn góc hơn hẳn hình bốn ô sát nhau. @param {Rect[]} rects */
export const largestFirst = (rects) => [...rects].sort((a, b) => area(b) - area(a));

/** @param {number} x */
const pairs = (x) => (x * (x - 1)) / 2;

/**
 * Lập luận đếm: một màu có ít nhất T = ⌈mn/k⌉ ô. Nếu cột j có a_j ô màu đó thì có C(a_j, 2) cặp,
 * mỗi cặp ứng với một cặp hàng. Tổng nhỏ nhất khi các a_j chia đều. Nếu tổng vượt C(m, 2),
 * hai cột có chung một cặp hàng, tức là có hình chữ nhật bốn góc cùng màu.
 * @param {number} rows @param {number} cols @param {number} colors
 */
export function countingBound(rows, cols, colors) {
  const T = Math.ceil((rows * cols) / colors);
  const q = Math.floor(T / cols);
  const r = T % cols;
  const minPairs = r * pairs(q + 1) + (cols - r) * pairs(q);
  const rowPairs = pairs(rows);
  return { T, minPairs, rowPairs, forced: minPairs > rowPairs };
}

/**
 * Một cách tô bảng 10×10 bằng ba màu mà không có hình chữ nhật nào bốn góc cùng màu.
 * Tìm bằng luyện kim mô phỏng, chạy một lần ngoài trang; tests/puzzles.test.js kiểm lại.
 * Lập luận đếm ép được từ 11×11 trở lên, nên 10 là cỡ bảng vuông lớn nhất còn tránh được.
 */
const FREE_10 = ['2201001102', '2102120110', '0210101220', '0121010022', '1221122000', '1100221021', '0002211212', '2011202011', '2020110201', '1012012120'];

/**
 * Cách tô tránh cho bảng n×n ba màu (góc trên trái của bảng 10×10 có sẵn), hoặc null nếu n > 10: khi đó không có cách nào.
 * @param {number} n @returns {Grid | null}
 */
export const freeGrid = (n) => (n > FREE_10.length ? null : FREE_10.slice(0, n).map((row) => [...row].slice(0, n).map(Number)));

/**
 * Tìm một cách tô không có hình chữ nhật cùng màu bằng quay lui, có giới hạn số bước.
 * Không tìm thấy trong giới hạn KHÔNG phải là chứng minh không tồn tại (exhausted = false).
 * @param {number} rows @param {number} cols @param {number} colors @param {number} [budget]
 * @returns {{ grid: Grid | null, exhausted: boolean }}
 */
export function searchFree(rows, cols, colors, budget = 200_000) {
  const g = emptyGrid(rows, cols);
  let steps = 0;
  let outOfBudget = false;
  /** @param {number} r @param {number} c @param {number} x */
  const ok = (r, c, x) => {
    for (let r2 = 0; r2 < r; r2++) {
      if (g[r2][c] !== x) continue;
      for (let c2 = 0; c2 < cols; c2++) if (c2 !== c && g[r][c2] === x && g[r2][c2] === x) return false;
    }
    return true;
  };
  /** @param {number} i @returns {boolean} */
  const go = (i) => {
    if (i === rows * cols) return true;
    if (++steps > budget) {
      outOfBudget = true;
      return false;
    }
    const r = Math.floor(i / cols);
    const c = i % cols;
    for (let k = 0; k < colors; k++) {
      const x = (r + c + k) % colors;
      if (!ok(r, c, x)) continue;
      g[r][c] = x;
      if (go(i + 1)) return true;
      if (outOfBudget) return false;
      g[r][c] = -1;
    }
    return false;
  };
  const found = go(0);
  return { grid: found ? g : null, exhausted: !found && !outOfBudget };
}
