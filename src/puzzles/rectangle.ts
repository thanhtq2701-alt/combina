/** Tô bảng bằng nhiều màu và tìm hình chữ nhật có bốn góc cùng màu. -1 là ô chưa tô. */
export type Grid = number[][];

export interface Rect {
  r1: number;
  r2: number;
  c1: number;
  c2: number;
  color: number;
}

export const emptyGrid = (rows: number, cols: number): Grid =>
  Array.from({ length: rows }, () => Array<number>(cols).fill(-1));

/** Mọi hình chữ nhật có bốn góc cùng màu (mỗi hình một lần). */
export function findRects(g: Grid, max = Infinity): Rect[] {
  const out: Rect[] = [];
  const cols = g[0]?.length ?? 0;
  for (let r1 = 0; r1 < g.length; r1++)
    for (let r2 = r1 + 1; r2 < g.length; r2++) {
      const byColor = new Map<number, number[]>();
      for (let c = 0; c < cols; c++) {
        const x = g[r1][c];
        if (x >= 0 && x === g[r2][c]) byColor.set(x, [...(byColor.get(x) ?? []), c]);
      }
      for (const [color, cs] of byColor)
        for (let i = 0; i < cs.length; i++)
          for (let j = i + 1; j < cs.length; j++) {
            out.push({ r1, r2, c1: cs[i], c2: cs[j], color });
            if (out.length >= max) return out;
          }
    }
  return out;
}

const pairs = (x: number) => (x * (x - 1)) / 2;

export interface CountingBound {
  /** Có một màu chiếm ít nhất T ô. */
  T: number;
  /** Số cặp ô cùng màu đó, cùng cột, ít nhất là minPairs. */
  minPairs: number;
  /** Số cặp hàng. */
  rowPairs: number;
  /** minPairs > rowPairs thì chắc chắn có hình chữ nhật. */
  forced: boolean;
}

/**
 * Lập luận đếm: một màu có ít nhất T = ⌈mn/k⌉ ô. Nếu cột j có a_j ô màu đó thì có C(a_j, 2) cặp,
 * mỗi cặp ứng với một cặp hàng. Tổng nhỏ nhất khi các a_j chia đều. Nếu tổng vượt C(m, 2),
 * hai cột có cùng một cặp hàng, tức là có hình chữ nhật bốn góc cùng màu.
 */
export function countingBound(rows: number, cols: number, colors: number): CountingBound {
  const T = Math.ceil((rows * cols) / colors);
  const q = Math.floor(T / cols);
  const r = T % cols;
  const minPairs = r * pairs(q + 1) + (cols - r) * pairs(q);
  const rowPairs = pairs(rows);
  return { T, minPairs, rowPairs, forced: minPairs > rowPairs };
}

/**
 * Tìm một cách tô không có hình chữ nhật cùng màu bằng quay lui, có giới hạn số bước.
 * Không tìm thấy trong giới hạn KHÔNG phải là chứng minh không tồn tại.
 */
export function searchFree(
  rows: number,
  cols: number,
  colors: number,
  budget = 200_000,
): { grid: Grid | null; exhausted: boolean } {
  const g = emptyGrid(rows, cols);
  let steps = 0;
  let outOfBudget = false;
  const ok = (r: number, c: number, x: number) => {
    for (let r2 = 0; r2 < r; r2++) {
      if (g[r2][c] !== x) continue;
      for (let c2 = 0; c2 < cols; c2++) if (c2 !== c && g[r][c2] === x && g[r2][c2] === x) return false;
    }
    return true;
  };
  const go = (i: number): boolean => {
    if (i === rows * cols) return true;
    if (++steps > budget) {
      outOfBudget = true;
      return false;
    }
    const r = Math.floor(i / cols);
    const c = i % cols;
    const start = (r + c) % colors;
    for (let k = 0; k < colors; k++) {
      const x = (start + k) % colors;
      if (!ok(r, c, x)) continue;
      g[r][c] = x;
      if (go(i + 1)) return true;
      if (outOfBudget) return false;
      g[r][c] = -1;
    }
    return false;
  };
  const found = go(0);
  return { grid: found ? g : null, exhausted: !found && !outOfBudget };
}
