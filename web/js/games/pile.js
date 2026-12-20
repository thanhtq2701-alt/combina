import { tr } from '../lib/i18n.js';

/** @template S, M @typedef {import('../core/game.js').Game<S, M>} Game */

/**
 * Một đống sỏi, mỗi lượt bốc s viên với s thuộc tập S cố định.
 * Luật thường: đến lượt mà không bốc được thì thua (nên ai bốc viên cuối thì thắng).
 * misere: ai bốc viên cuối thì thua; còn sỏi mà không bốc được (ít hơn min S) thì cũng thua.
 * @typedef {{ S: number[], misere: boolean }} PileRule
 */

/** @param {number} a @param {number} b */
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

/** @param {PileRule} r @returns {PileRule} */
export function normalizeRule(r) {
  const S = [...new Set(r.S)].filter((s) => Number.isInteger(s) && s > 0).sort((a, b) => a - b);
  if (S.length === 0) throw new Error('Tập nước đi S phải có ít nhất một số nguyên dương'); // không dịch: lỗi cho lập trình viên
  return { S, misere: r.misere };
}

/**
 * Bảng thắng/thua: t[n] = true nếu người đến lượt với n viên có cách chắc thắng.
 * @param {PileRule} rule @param {number} N @returns {boolean[]}
 */
export function pileTable(rule, N) {
  /** @type {boolean[]} */
  const t = [];
  for (let n = 0; n <= N; n++) {
    const ms = rule.S.filter((s) => s <= n);
    t.push(ms.length === 0 ? rule.misere && n === 0 : ms.some((s) => !t[n - s]));
  }
  return t;
}

/**
 * Từ n = pre trở đi, t[n] = t[n + p] với mọi n. window = độ dài đoạn đã kiểm trực tiếp (= max S).
 * @typedef {{ pre: number, p: number, window: number }} Period
 */

/**
 * Tìm chu kì kèm chứng minh. Thế ở n chỉ phụ thuộc vào các thế n − s (s thuộc S).
 * Nếu t[n] = t[n + p] trên một đoạn liên tiếp dài max S bắt đầu từ pre,
 * thì quy nạp cho t[n] = t[n + p] với mọi n ≥ pre.
 * @param {PileRule} rule @param {number} [limit] @returns {Period | null}
 */
export function findPeriod(rule, limit = 4000) {
  const w = rule.S[rule.S.length - 1];
  const t = pileTable(rule, limit);
  for (let p = 1; p + w <= limit; p++) {
    let run = 0;
    for (let n = 0; n + p <= limit; n++) {
      run = t[n] === t[n + p] ? run + 1 : 0;
      if (run === w) return { pre: n - w + 1, p, window: w };
    }
  }
  return null;
}

/**
 * @param {PileRule} rule0
 * @returns {Game<number, number> & { rule: PileRule, table: (n: number) => boolean[] }}
 */
export function makePileGame(rule0) {
  const rule = normalizeRule(rule0);
  /** @type {boolean[]} */
  let cache = [];
  /** @param {number} n */
  const table = (n) => {
    if (cache.length <= n) cache = pileTable(rule, Math.max(n, 2 * cache.length, 64));
    return cache;
  };
  return {
    rule,
    table,
    moves: (n) => rule.S.filter((s) => s <= n),
    play: (n, s) => n - s,
    key: (n) => String(n),
    moveKey: (s) => String(s),
    describe: (s) => tr('bốc {n} viên', { n: s }),
    terminalWin: (n) => rule.misere && n === 0,
    oracle: (n) => table(n)[n],
  };
}
