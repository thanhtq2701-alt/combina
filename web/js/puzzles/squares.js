/**
 * Tô màu các số 1, 2, 3, … sao cho hai số cùng màu không hơn kém nhau một số chính phương.
 * Một cách tô là mảng màu: phần tử thứ i là màu của số i + 1, −1 là chưa tô.
 * @typedef {number[]} Colouring
 */

/** Các số chính phương nhỏ hơn n. @param {number} n */
export const squaresBelow = (n) => Array.from({ length: n }, (_, i) => (i + 1) ** 2).filter((q) => q < n);

/** Các cặp số cùng màu hơn kém nhau một số chính phương, xếp theo số lớn hơn. @param {Colouring} c @returns {[number, number][]} */
export const clashes = (c) => c.flatMap((x, i) => (x < 0 ? [] : squaresBelow(i + 1).filter((q) => c[i - q] === x).map((q) => /** @type {[number, number]} */ ([i + 1 - q, i + 1]))));

/** Số n lớn nhất mà các số từ 1 đến n đều đã tô và chưa có cặp nào hỏng. @param {Colouring} c */
export function reach(c) {
  const blank = c.findIndex((x) => x < 0);
  const filled = blank < 0 ? c.length : blank;
  const bad = clashes(c.slice(0, filled))[0];
  return bad ? bad[1] - 1 : filled;
}

/** Các màu còn dùng được cho số n, xét mọi số đã tô ở cả hai phía. @param {Colouring} c @param {number} n @param {number} k */
export const allowed = (c, n, k) =>
  Array.from({ length: k }, (_, x) => x).filter((x) => !squaresBelow(Math.max(n, c.length)).some((q) => c[n - 1 - q] === x || c[n - 1 + q] === x));

/** Tô số kế tiếp bằng màu x thì chưa hỏng. @param {Colouring} c @param {number} x */
function fits(c, x) {
  for (let r = 1; r * r <= c.length; r++) if (c[c.length - r * r] === x) return false;
  return true;
}

/**
 * Tô tiếp từ một đoạn đầu cho xa nhất có thể, thử hết mọi cách. Chỉ dùng với 2 hoặc 3 màu, vì khi đó cách nào cũng sớm hết đường.
 * @param {Colouring} start đoạn đầu đã tô đúng @param {number} k số màu @returns {Colouring}
 */
export function longest(start, k) {
  let best = start;
  const c = start.slice();
  /** @param {number} used số màu đã dùng; các màu chưa dùng như nhau, nên chỉ thử một màu trong số đó */
  const go = (used) => {
    if (c.length > best.length) best = c.slice();
    for (let x = 0; x < Math.min(k, used + 1); x++) {
      if (!fits(c, x)) continue;
      c.push(x);
      go(Math.max(used, x + 1));
      c.pop();
    }
  };
  go(Math.max(-1, ...c) + 1);
  return best;
}

/**
 * Số tô sai đường đầu tiên: trước khi tô nó còn đi được tới before, tô xong thì chỉ còn tới được after.
 * @param {Colouring} c @param {number} k @returns {{ at: number, before: number, after: number } | null}
 */
export function firstWrong(c, k) {
  const good = c.slice(0, reach(c));
  let before = longest([], k).length;
  for (let at = 1; at <= good.length; at++) {
    const after = longest(good.slice(0, at), k).length;
    if (after < before) return { at, before, after };
    before = after;
  }
  return null;
}
