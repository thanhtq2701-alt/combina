import { range } from '../games/pile.js';

/**
 * Hộp bi: n hộp rỗng, mỗi lần chọn 4 hộp rồi bỏ vào lần lượt 1, 2, 3, 3 viên.
 * Đích: số bi ở n hộp là n số tự nhiên liên tiếp (thứ tự nào cũng được), với ít lần nhất.
 */

/** Số bi bỏ vào bốn hộp được chọn. */
export const GIVE = [1, 2, 3, 3];

/** Số bi ở từng hộp. @typedef {number[]} Boxes */
/** Bốn hộp khác nhau, đếm từ 0: hộp nhận 1 viên, hộp nhận 2 viên, rồi hai hộp nhận 3 viên. @typedef {number[]} Turn */

/** @param {Boxes} boxes @param {Turn} turn @returns {Boxes} */
export const add = (boxes, turn) => boxes.map((x, i) => x + (GIVE[turn.indexOf(i)] ?? 0));

/** Số bi xếp từ ít đến nhiều. @param {Boxes} boxes */
export const sorted = (boxes) => boxes.slice().sort((a, b) => a - b);

/** Số bi ở các hộp có là các số liên tiếp không? @param {Boxes} boxes */
export const inRow = (boxes) => sorted(boxes).every((x, i, all) => x === all[0] + i);

/** Tổng của n số tự nhiên liên tiếp, bắt đầu từ a. @param {number} n @param {number} a */
export const rowSum = (n, a) => n * a + (n * (n - 1)) / 2;

/** Mọi cách chọn hộp; hai hộp cùng nhận 3 viên thì không kể thứ tự. @param {number} n @returns {Turn[]} */
export const allTurns = (n) => {
  const all = range(0, n - 1);
  return all.flatMap((a) => all.filter((b) => b !== a).flatMap((b) => all.filter((c) => c !== a && c !== b).flatMap((c) => all.filter((d) => d > c && d !== a && d !== b).map((d) => [a, b, c, d]))));
};

/**
 * Bài toán với n hộp. Máy đi lùi từ đích: lấy ra 1, 2, 3, 3 viên khỏi bốn hộp, cho tới khi mọi hộp đều rỗng.
 * Đổi chỗ các hộp không đổi gì, nên chỉ cần nhớ số bi xếp từ ít đến nhiều.
 * @param {number} n
 */
export function marblePuzzle(n) {
  const turns = allTurns(n);
  const start = /** @type {Boxes} */ (Array(n).fill(0));
  const key = (/** @type {Boxes} */ x) => sorted(x).join();

  /** ways[j]: các thế còn đúng j lần nữa là tới đích, và có thể gặp sau t − j lần đầu tiên. @param {number} t */
  const backward = (t) => {
    const a = (9 * t - rowSum(n, 0)) / n;
    if (a < 0 || !Number.isInteger(a)) return null;
    const ways = [new Set([key(range(a, a + n - 1))])];
    for (let j = 1; j <= t; j++) {
      /** @type {Set<string>} */
      const level = new Set();
      for (const id of ways[j - 1]) {
        const x = id.split(',').map(Number);
        for (const turn of turns) {
          const y = x.slice();
          for (let k = 0; k < 4; k++) y[turn[k]] -= GIVE[k];
          // Sau t − j lần đầu tiên, mỗi hộp có nhiều nhất 3(t − j) viên.
          if (y.every((v) => v >= 0 && v <= 3 * (t - j))) level.add(key(y));
        }
      }
      ways.push(level);
    }
    return ways[t].size ? ways : null;
  };

  let least = 1;
  let ways = backward(least);
  while (!ways) ways = backward(++least);
  const found = ways;

  /** Đã thêm bi t lần và đang ở thế boxes: còn kịp xong trong số lần ít nhất không? @param {Boxes} boxes @param {number} t */
  const alive = (boxes, t) => found[least - t]?.has(key(boxes)) ?? false;

  return {
    start,
    /** Số lần ít nhất. */
    least,
    alive,
    /** Một lần thêm bi vẫn giữ được cách nhanh nhất, hoặc undefined. @param {Boxes} boxes @param {number} t */
    next: (boxes, t) => turns.find((turn) => alive(add(boxes, turn), t + 1)),
    /** Lần thêm bi đầu tiên làm mất cách nhanh nhất (đếm từ 0), −1 nếu không có. @param {Turn[]} done */
    firstWrong: (done) => {
      let x = start;
      return done.findIndex((turn, i) => !alive((x = add(x, turn)), i + 1));
    },
  };
}
