import { tr } from '../lib/i18n.js';

/** @template S, M @typedef {import('../core/game.js').Game<S, M>} Game */

/**
 * Bốc kẹo: mỗi lượt bốc 1 đến k viên, nhưng không được bốc đúng số mà đối thủ vừa bốc. Không đi được thì thua,
 * kể cả khi còn kẹo (còn 1 viên mà đối thủ vừa bốc 1).
 * @typedef {{ n: number, last: number }} CandyState n: số viên còn lại; last: số vừa bốc, 0 là chưa ai bốc
 */

/**
 * Bảng thắng/thua: t[n][last] = true nếu người đến lượt có cách chắc thắng.
 * @param {number} k @param {number} N @returns {boolean[][]}
 */
export function candyTable(k, N) {
  /** @type {boolean[][]} */
  const t = [];
  for (let n = 0; n <= N; n++) {
    // Các nước đưa đối thủ vào thế thua; cấm số last thì chỉ mất đúng nước đó.
    const good = Array.from({ length: Math.min(k, n) }, (_, i) => i + 1).filter((m) => !t[n - m][m]);
    t.push(Array.from({ length: k + 1 }, (_, last) => good.some((m) => m !== last)));
  }
  return t;
}

/**
 * Chu kì của một cột (một số vừa bốc cố định): từ n = pre trở đi, t[n][last] = t[n + p][last].
 * full, from: cả bảng, với mọi số vừa bốc, lặp với chu kì full kể từ n = from. Đó là chỗ của chứng minh, vì thế ở n chỉ phụ thuộc
 * vào k hàng ngay trước: k hàng liên tiếp trùng nhau thì mọi hàng sau cũng trùng. Cột có thể lặp sớm hơn và với chu kì ngắn hơn.
 * @typedef {{ pre: number, p: number, full: number, from: number, window: number }} CandyPeriod
 */

/** @param {number} k @param {number} last @param {number} [limit] @returns {CandyPeriod | null} */
export function candyPeriod(k, last, limit = 600) {
  const t = candyTable(k, limit);
  const rows = t.map((row) => row.map(Number).join(''));
  for (let full = 1; full + k <= limit; full++) {
    let run = 0;
    for (let n = 0; n + full <= limit; n++) {
      run = rows[n] === rows[n + full] ? run + 1 : 0;
      if (run < k) continue;
      const from = n - k + 1;
      const same = (/** @type {number} */ i, /** @type {number} */ p) => t[i][last] === t[i + p][last];
      // Ước nhỏ nhất của full mà cột vẫn lặp trong trọn một chu kì đã chứng minh.
      let p = 1;
      while (full % p || !Array.from({ length: full }, (_, i) => from + i).every((i) => same(i, p))) p++;
      let pre = from;
      while (pre && same(pre - 1, p)) pre--;
      return { pre, p, full, from, window: k };
    }
  }
  return null;
}

/** @param {number} k @returns {Game<CandyState, number> & { k: number }} */
export function makeCandyGame(k) {
  /** @type {boolean[][]} */
  let cache = [];
  return {
    k,
    moves: ({ n, last }) => Array.from({ length: Math.min(k, n) }, (_, i) => i + 1).filter((m) => m !== last),
    play: ({ n }, m) => ({ n: n - m, last: m }),
    key: ({ n, last }) => `${n}/${last}`,
    moveKey: String,
    describe: (m) => tr('bốc {n} viên', { n: m }),
    oracle: ({ n, last }) => {
      if (cache.length <= n) cache = candyTable(k, Math.max(n, 2 * cache.length, 64));
      return cache[n][last];
    },
  };
}
