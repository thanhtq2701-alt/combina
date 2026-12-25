import { range } from '../games/pile.js';

/**
 * Đặt quân cờ lên bàn n × n: ô trống là hợp lệ khi số quân cùng hàng cộng số quân cùng cột với nó là số chẵn.
 * Một ván là dãy các ô đã đặt, theo thứ tự; ô (hàng r, cột c) có số r · n + c, đếm từ 0.
 *
 * Có hai kiểu câu đố, và cả hai đều quy về chuyện lấp kín vài khối vuông không chung hàng, không chung cột:
 * - n lẻ: làm sao để hết ô hợp lệ sớm nhất. Lúc sớm nhất, quân nằm kín đúng hai khối k × k và (n − k) × (n − k), k = (n − 1)/2.
 * - n chẵn: đặt kín các ô trắng của bàn cờ vua. Ô trắng ở các hàng lẻ là một khối, ở các hàng chẵn là một khối.
 */

/** Số quân ở từng hàng và từng cột. @param {number[]} cells @param {number} n */
export function counts(cells, n) {
  const [rows, cols] = [Array(n).fill(0), Array(n).fill(0)];
  for (const i of cells) {
    rows[Math.floor(i / n)]++;
    cols[i % n]++;
  }
  return { rows, cols };
}

/** Ô trắng của bàn cờ vua, góc trên bên trái là ô trắng. @param {number} n @param {number} i */
export const isWhite = (n, i) => (Math.floor(i / n) + (i % n)) % 2 === 0;

/** Các ô hợp lệ. @param {number[]} cells @param {number} n */
export function legal(cells, n) {
  const { rows, cols } = counts(cells, n);
  const used = new Set(cells);
  return range(0, n * n - 1).filter((i) => !used.has(i) && (rows[Math.floor(i / n)] + cols[i % n]) % 2 === 0);
}

/** fillable(k)[m] = 1 khi khối k × k đang có các quân m (ghi bằng bit) còn lấp kín được. @type {Map<number, Uint8Array>} */
const tables = new Map();

/** @param {number} k */
export function fillable(k) {
  const known = tables.get(k);
  if (known) return known;
  const size = k * k;
  const ok = new Uint8Array(2 ** size);
  const [row, col] = [range(0, k - 1).map((r) => ((1 << k) - 1) << (r * k)), range(0, k - 1).map((c) => range(0, k - 1).reduce((m, r) => m | (1 << (r * k + c)), 0))];
  /** @param {number} x */
  const odd = (x) => {
    let p = 0;
    for (; x; x &= x - 1) p ^= 1;
    return p;
  };
  ok[ok.length - 1] = 1;
  for (let m = ok.length - 2; m >= 0; m--) {
    const [rows, cols] = [row.map((x) => odd(m & x)), col.map((x) => odd(m & x))];
    for (let i = 0; i < size && !ok[m]; i++) if (!((m >> i) & 1) && rows[Math.floor(i / k)] === cols[i % k] && ok[m | (1 << i)]) ok[m] = 1;
  }
  tables.set(k, ok);
  return ok;
}

/** Mọi cách chọn k trong các số 0, 1, …, n − 1. @param {number} n @param {number} k @returns {number[][]} */
const choose = (n, k) => (k === 0 ? [[]] : range(k - 1, n - 1).flatMap((last) => choose(last, k - 1).map((rest) => [...rest, last])));

/**
 * Câu đố trên bàn n × n (n lẻ: kẹt sớm nhất; n chẵn: kín ô trắng).
 * @param {number} n
 */
export function piecePuzzle(n) {
  const early = n % 2 === 1;
  const half = Math.floor(n / 2);
  const goal = early ? half * half + (n - half) ** 2 : (n * n) / 2;
  const all = range(0, n - 1);
  /** Mọi cách chia các hàng (hoặc cột) thành hai nhóm: nhóm và chỗ của từng hàng trong nhóm. */
  const splits = (early ? choose(n, half) : [all.filter((x) => x % 2)]).map((some) => {
    const rest = all.filter((x) => !some.includes(x));
    return all.map((x) => (some.includes(x) ? { side: 0, at: some.indexOf(x) } : { side: 1, at: rest.indexOf(x) }));
  });
  const sizes = [half, n - half];

  /** Từ các quân đã đặt, còn đạt được đích không? @param {number[]} cells */
  const alive = (cells) =>
    splits.some((rows) =>
      splits.some((cols) => {
        const masks = [0, 0];
        for (const i of cells) {
          const [r, c] = [rows[Math.floor(i / n)], cols[i % n]];
          if (r.side !== c.side) return false;
          masks[r.side] |= 1 << (r.at * sizes[r.side] + c.at);
        }
        return sizes.every((k, side) => fillable(k)[masks[side]]);
      }),
    );

  /** Các ô đặt được: ô hợp lệ, và với n chẵn thì chỉ ô trắng. @param {number[]} cells */
  const moves = (cells) => legal(cells, n).filter((i) => early || isWhite(n, i));

  return {
    early,
    /** Số quân ở đích. */
    goal,
    alive,
    moves,
    /** Một ô vẫn giữ được đường tới đích, hoặc undefined. @param {number[]} cells */
    next: (cells) => moves(cells).find((i) => alive([...cells, i])),
    /** Quân đầu tiên làm mất đường tới đích (đếm từ 0), −1 nếu không có. @param {number[]} cells */
    firstWrong: (cells) => cells.findIndex((_, k) => !alive(cells.slice(0, k + 1))),
  };
}

/** Lấp kín khối gồm các hàng rows và các cột cols (số hàng bằng số cột) theo từng đường chéo vòng. @param {number} n @param {number[]} rows @param {number[]} cols */
export const byDiagonals = (n, rows, cols) => rows.flatMap((_, t) => rows.map((r, i) => r * n + cols[(i + t) % cols.length]));
