/**
 * Đổi dấu: bảng số nguyên khác 0. Mỗi bước chọn một hàng hoặc một cột có tổng âm rồi đổi dấu mọi số trong đó.
 * @typedef {{ kind: 'row' | 'col', i: number }} Line
 */

/** @param {number[][]} g */
export const lineSums = (g) => ({
  rows: g.map((row) => row.reduce((a, b) => a + b, 0)),
  cols: g[0].map((_, c) => g.reduce((t, row) => t + row[c], 0)),
});

/** Tổng cả bảng. @param {number[][]} g */
export const total = (g) => g.flat().reduce((a, b) => a + b, 0);

/** Tổng các giá trị tuyệt đối: tổng cả bảng không bao giờ vượt quá số này. @param {number[][]} g */
export const ceiling = (g) => g.flat().reduce((a, b) => a + Math.abs(b), 0);

/** Các hàng, cột đang có tổng âm. @param {number[][]} g @returns {Line[]} */
export function negatives(g) {
  const { rows, cols } = lineSums(g);
  return [
    ...rows.flatMap((v, i) => (v < 0 ? [{ kind: /** @type {const} */ ('row'), i }] : [])),
    ...cols.flatMap((v, i) => (v < 0 ? [{ kind: /** @type {const} */ ('col'), i }] : [])),
  ];
}

/** @param {number[][]} g @param {Line} line */
export const flipLine = (g, line) => g.map((row, r) => row.map((x, c) => ((line.kind === 'row' ? r : c) === line.i ? -x : x)));

/**
 * Xét hết mọi thứ tự đi từ bảng g: số bước ít nhất, nhiều nhất tới khi dừng, và một bước đầu của cách ngắn nhất.
 * Bảng chỉ phụ thuộc vào việc hàng, cột nào bị đổi dấu một số lẻ lần, nên bảng n×n có nhiều nhất 2²ⁿ thế.
 * Tổng cả bảng tăng sau mỗi bước nên không thế nào lặp lại, và phép đệ quy dưới đây luôn dừng.
 * @param {number[][]} g @returns {{ min: number, max: number, first: Line | null }}
 */
export function explore(g) {
  const n = g.length;
  const m = g[0].length;
  const all = Array.from({ length: 2 ** Math.max(n, m) }, (_, i) => i);
  const sign = (/** @type {number} */ mask, /** @type {number} */ i) => ((mask >> i) & 1 ? -1 : 1);
  // rowSum[cot][i]: tổng hàng i khi các cột trong mặt nạ cot đã đổi dấu; colSum tương tự.
  const rowSum = all.slice(0, 2 ** m).map((c) => g.map((row) => row.reduce((t, x, j) => t + x * sign(c, j), 0)));
  const colSum = all.slice(0, 2 ** n).map((r) => g[0].map((_, j) => g.reduce((t, row, i) => t + row[j] * sign(r, i), 0)));
  /** @type {Map<number, { min: number, max: number, first: Line | null }>} */
  const memo = new Map();
  /** @param {number} r @param {number} c @returns {{ min: number, max: number, first: Line | null }} */
  const go = (r, c) => {
    const key = r * 2 ** m + c;
    const seen = memo.get(key);
    if (seen) return seen;
    /** @type {{ min: number, max: number, first: Line | null }} */
    const best = { min: Infinity, max: 0, first: null };
    const take = (/** @type {Line} */ line, /** @type {{ min: number, max: number }} */ next) => {
      if (next.min + 1 < best.min) {
        best.min = next.min + 1;
        best.first = line;
      }
      best.max = Math.max(best.max, next.max + 1);
    };
    for (let i = 0; i < n; i++) if (rowSum[c][i] * sign(r, i) < 0) take({ kind: 'row', i }, go(r ^ (1 << i), c));
    for (let j = 0; j < m; j++) if (colSum[r][j] * sign(c, j) < 0) take({ kind: 'col', i: j }, go(r, c ^ (1 << j)));
    if (!best.first) best.min = 0;
    memo.set(key, best);
    return best;
  };
  return go(0, 0);
}

/**
 * Bảng n×n ngẫu nhiên các số từ −9 đến 9, khác 0, có ít nhất một hàng hoặc cột tổng âm.
 * @param {number} n @param {() => number} [rand] @returns {number[][]}
 */
export function randomGrid(n, rand = Math.random) {
  for (;;) {
    const g = Array.from({ length: n }, () => Array.from({ length: n }, () => (1 + Math.floor(rand() * 9)) * (rand() < 0.5 ? -1 : 1)));
    if (negatives(g).length) return g;
  }
}
