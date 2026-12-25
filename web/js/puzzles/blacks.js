import { range } from '../games/pile.js';

/**
 * Tô đen thật nhiều ô trên bảng n × n, sao cho ô đen nào cũng kề (chung cạnh) ít nhất ba ô trắng.
 * Bảng là một dãy n² số, theo từng hàng: 1 là đen, 0 là trắng.
 * @typedef {number[]} Grid
 */

/** Mỗi ô đen cần ít nhất chừng này ô trắng ở quanh. */
export const NEED = 3;

/** Các ô chung cạnh với ô i. @param {number} n @param {number} i */
export const around = (n, i) => {
  const [r, c] = [Math.floor(i / n), i % n];
  return [r > 0 && i - n, r < n - 1 && i + n, c > 0 && i - 1, c < n - 1 && i + 1].filter((x) => x !== false);
};

/** Số ô trắng kề ô i. @param {Grid} g @param {number} n @param {number} i */
export const whites = (g, n, i) => around(n, i).filter((j) => !g[j]).length;

/** Các ô đen phạm luật. @param {Grid} g @param {number} n */
export const broken = (g, n) => g.flatMap((x, i) => (x && whites(g, n, i) < NEED ? [i] : []));

/** Tô đen thêm ô i. @param {Grid} g @param {number} i */
export const withBlack = (g, i) => g.map((x, j) => (j === i ? 1 : x));

/** Các ô trắng tô đen được ngay mà không phạm luật. @param {Grid} g @param {number} n */
export const open = (g, n) => g.flatMap((x, i) => (!x && !broken(withBlack(g, i), n).length ? [i] : []));

/** @param {number} x */
const bits = (x) => {
  let k = 0;
  for (; x; x &= x - 1) k++;
  return k;
};

/**
 * Giữ mọi ô đen đang có của g (đúng luật), tô thêm cho được nhiều ô đen nhất. Máy đi từng hàng và nhớ hai hàng cuối,
 * vì một hàng có đúng luật hay không chỉ phụ thuộc hàng trên, chính nó và hàng dưới.
 * @param {Grid} g @param {number} n @returns {{ count: number, grid: Grid }}
 */
export function fullest(g, n) {
  const all = 1 << n;
  const must = range(0, n - 1).map((r) => range(0, n - 1).reduce((m, c) => m | (g[r * n + c] << c), 0));
  /** Hàng b nằm giữa hàng a và hàng d; ngoài bảng thì không có ô nào. @param {number} a @param {number} b @param {number} d @param {number} r */
  const fits = (a, b, d, r) => {
    for (let c = 0; c < n; c++) {
      if (!((b >> c) & 1)) continue;
      const white = (r > 0 && !((a >> c) & 1) ? 1 : 0) + (r < n - 1 && !((d >> c) & 1) ? 1 : 0) + (c > 0 && !((b >> (c - 1)) & 1) ? 1 : 0) + (c < n - 1 && !((b >> (c + 1)) & 1) ? 1 : 0);
      if (white < NEED) return false;
    }
    return true;
  };
  // Hàng nào phạm luật ngay cả khi hai hàng bên cạnh trắng hết thì bỏ từ đầu.
  const rows = range(0, n - 1).map((r) => range(0, all - 1).filter((b) => (b & must[r]) === must[r] && fits(0, b, 0, r)));
  /** @typedef {{ a: number, b: number, count: number, from: Step | null }} Step */
  /** @type {Step[]} */
  let steps = rows[0].map((b) => ({ a: 0, b, count: bits(b), from: null }));
  for (let r = 0; r < n; r++) {
    /** @type {Map<number, Step>} */
    const next = new Map();
    for (const from of steps)
      for (const d of r === n - 1 ? [0] : rows[r + 1]) {
        const count = from.count + bits(d);
        const key = from.b * all + d;
        if ((next.get(key)?.count ?? -1) < count && fits(from.a, from.b, d, r)) next.set(key, { a: from.b, b: d, count, from });
      }
    steps = [...next.values()];
  }
  const best = steps.reduce((x, y) => (y.count > x.count ? y : x));
  /** @type {number[]} */
  const picked = [];
  for (let at = best.from; at; at = at.from) picked.unshift(at.b);
  return { count: best.count, grid: picked.flatMap((b) => range(0, n - 1).map((c) => (b >> c) & 1)) };
}

/** Bảng chỉ có các ô đen này. @param {number[]} blacks @param {number} n @returns {Grid} */
export const gridOf = (blacks, n) => range(0, n * n - 1).map((i) => (blacks.includes(i) ? 1 : 0));

/**
 * Ô đen đầu tiên làm mất cách đạt mức nhiều nhất (vị trí trong order, đếm từ 0), −1 nếu không có.
 * Tô thêm ô thì mức đạt được không bao giờ tăng, nên tìm bằng cách chia đôi.
 * @param {number[]} order các ô đen, theo thứ tự tô @param {number} n
 */
export function firstWrong(order, n) {
  const top = fullest(gridOf([], n), n).count;
  const good = (/** @type {number} */ k) => fullest(gridOf(order.slice(0, k), n), n).count === top;
  if (good(order.length)) return -1;
  let [lo, hi] = [0, order.length];
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (good(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}
