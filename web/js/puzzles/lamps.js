/**
 * Bảng đèn 4×4, mỗi đèn xoay vòng ba màu 0 → 1 → 2 → 0. Bấm một ô: đèn ở ô đó và mọi đèn cùng hàng,
 * cùng cột với nó đổi màu một lần. Bảng là 16 số, đọc theo từng hàng.
 */
export const SIZE = 4;
const IDX = [0, 1, 2, 3];

/** @param {number} [color] @returns {number[]} */
export const lampGrid = (color = 0) => Array(SIZE * SIZE).fill(color);

/** @param {number[]} g @param {number} r @param {number} c */
export const press = (g, r, c) => g.map((x, i) => (Math.floor(i / SIZE) === r || i % SIZE === c ? (x + 1) % 3 : x));

/** Tổng từng hàng và từng cột, chia 3 lấy dư. @param {number[]} g */
export const sums = (g) => ({
  rows: IDX.map((r) => IDX.reduce((t, c) => t + g[r * SIZE + c], 0) % 3),
  cols: IDX.map((c) => IDX.reduce((t, r) => t + g[r * SIZE + c], 0) % 3),
});

/**
 * Cách bấm ít lần nhất để đi từ bảng from tới bảng to: số lần bấm mỗi ô (0, 1, 2), hoặc null nếu không được.
 * Gọi R, C là tổng số lần bấm theo hàng và cột (mod 3): ô (r, c) đổi R[r] + C[c] − x lần, nên x suy ra từ R và C.
 * Thử hết 3⁸ bộ (R, C) là xét hết mọi cách.
 * @param {number[]} from @param {number[]} to @returns {number[] | null}
 */
export function solveLamps(from, to) {
  const need = to.map((t, i) => (t - from[i] + 3) % 3);
  const { rows, cols } = sums(need);
  if ([...rows, ...cols].some((x) => x !== rows[0])) return null;
  /** @type {number[] | null} */
  let best = null;
  let bestSum = Infinity;
  for (let code = 0; code < 3 ** 8; code++) {
    const d = Array.from({ length: 8 }, (_, k) => Math.floor(code / 3 ** k) % 3);
    const x = need.map((b, i) => (d[Math.floor(i / SIZE)] + d[SIZE + (i % SIZE)] - b + 3) % 3);
    const total = x.reduce((a, b) => a + b, 0);
    if (total >= bestSum) continue;
    const s = sums(x);
    if (IDX.every((k) => s.rows[k] === d[k] && s.cols[k] === d[SIZE + k])) {
      best = x;
      bestSum = total;
    }
  }
  return best;
}
