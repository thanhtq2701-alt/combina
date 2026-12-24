import { tr } from '../lib/i18n.js';

/** @template S, M @typedef {import('../core/game.js').Game<S, M>} Game */
/** @typedef {{ i: number, d: number }} DivisorMove Trừ số thứ i đi d, với d là một ước của nó. */

/** Các ước dương của n, tăng dần. Số 0 thì không có số nào trừ được. @param {number} n */
export const divisors = (n) => {
  const small = [];
  const large = [];
  for (let d = 1; d * d <= n; d++)
    if (n % d === 0) {
      small.push(d);
      if (d * d < n) large.unshift(n / d);
    }
  return [...small, ...large];
};

/** Luỹ thừa cao nhất của 2 mà n chia hết, ví dụ 12 cho 4, 7 cho 1. Số 0 cho 0. @param {number} n */
export const twoPart = (n) => n & -n;

/**
 * Bớt đi một ước: trên bảng có hai số tự nhiên, mỗi lượt trừ một số đi một ước dương của chính nó.
 * Ai không đi được (cả hai số đều là 0) thì thua. Trạng thái: hai số, giữ nguyên chỗ trên bảng.
 * @type {Game<number[], DivisorMove>}
 */
export const divisorGame = {
  moves: (s) => s.flatMap((n, i) => divisors(n).map((d) => ({ i, d }))),
  play: (s, m) => s.map((n, i) => (i === m.i ? n - m.d : n)),
  key: (s) => [...s].sort((a, b) => a - b).join(','),
  moveKey: (m) => `${m.i}:${m.d}`,
  describe: (m, s) => tr('trừ {a} đi {d} (còn {b})', { a: s[m.i], d: m.d, b: s[m.i] - m.d }),
  // Thua đúng khi hai số chia hết cho cùng một luỹ thừa cao nhất của 2, hoặc cùng bằng 0.
  oracle: ([a, b]) => twoPart(a) !== twoPart(b),
};
