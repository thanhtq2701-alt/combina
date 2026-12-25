import { range } from '../games/pile.js';

/**
 * Ma phương 3 × 3: chín số nguyên dương khác nhau, mọi hàng, cột và đường chéo cùng có tổng n.
 * Bảng là một dãy 9 số, theo từng hàng; 0 là ô trống.
 * @typedef {number[]} Square
 */

/** Tám đường: ba hàng, ba cột, hai đường chéo. */
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

/** Ô giữa bảng. */
export const MIDDLE = 4;

/** Tổng hiện có của từng đường, và đường đó đã đủ ba số chưa. @param {Square} g */
export const lineSums = (g) => LINES.map((line) => ({ sum: line.reduce((t, i) => t + g[i], 0), full: line.every((i) => g[i] > 0) }));

/** Bảng đã kín, các số khác nhau và cả tám đường có tổng n. @param {Square} g @param {number} n */
export const isMagic = (g, n) => g.every((x) => x > 0) && new Set(g).size === 9 && lineSums(g).every((l) => l.sum === n);

/**
 * Số lớn nhất có thể có mặt trong bảng: hai ô đối nhau qua ô giữa có tổng 2n/3, nên số nào cũng nhỏ hơn 2n/3.
 * @param {number} n
 */
export const top = (n) => Math.ceil((2 * n) / 3) - 1;

/**
 * Mọi bảng đúng với tổng n. Ô giữa phải là n/3; biết thêm hai góc trên thì suy ra được các ô còn lại.
 * @param {number} n @returns {Square[]}
 */
export function allSquares(n) {
  if (n % 3) return [];
  const mid = n / 3;
  const values = range(1, top(n));
  return values.flatMap((a) =>
    values
      .map((c) => {
        const b = n - a - c;
        const [g, i] = [2 * mid - c, 2 * mid - a];
        const d = n - a - g;
        return [a, b, c, d, mid, 2 * mid - d, g, 2 * mid - b, i];
      })
      .filter((x) => isMagic(x, n)),
  );
}

/** Một lần điền: ô i nhận số x. @typedef {[number, number]} Entry */

/** Bảng sau các lần điền. @param {Entry[]} entries @returns {Square} */
export const squareOf = (entries) => entries.reduce((g, [i, x]) => g.map((y, j) => (j === i ? x : y)), /** @type {Square} */ (Array(9).fill(0)));

/** @param {number} n */
export function magicPuzzle(n) {
  const all = allSquares(n);
  /** Một bảng đúng chứa mọi số đang có, hoặc undefined. @param {Square} g */
  const finish = (g) => all.find((full) => g.every((x, i) => !x || x === full[i]));
  return {
    /** Với tổng n này có bảng nào không. */
    possible: all.length > 0,
    finish,
    /** Một ô trống và số điền vào đó mà vẫn còn đường tới đích, hoặc undefined. @param {Square} g @returns {Entry | undefined} */
    next: (g) => {
      const full = finish(g);
      const i = g.indexOf(0);
      return full && i >= 0 ? [i, full[i]] : undefined;
    },
    /** Số đầu tiên làm mất đường tới đích (đếm từ 0); −1 nếu không có, kể cả khi n này vốn không có bảng nào. @param {Entry[]} entries */
    firstWrong: (entries) => (all.length ? entries.findIndex((_, k) => !finish(squareOf(entries.slice(0, k + 1)))) : -1),
  };
}
