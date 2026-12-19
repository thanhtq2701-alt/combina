/**
 * Lan màu trên bảng: lúc đầu tô đỏ vài ô; mỗi bước tô đỏ mọi ô có chung cạnh với một ô đỏ.
 * Sau k bước, ô (r, c) đỏ khi và chỉ khi nó cách một ô ban đầu không quá k (khoảng cách |dr| + |dc|).
 */
export interface Pos {
  r: number;
  c: number;
}

/** Bước mà mỗi ô được tô (0 với ô ban đầu). */
export function spreadSteps(rows: number, cols: number, seeds: Pos[]): number[][] {
  const d = Array.from({ length: rows }, () => Array<number>(cols).fill(Infinity));
  let frontier = seeds.filter((s) => s.r >= 0 && s.r < rows && s.c >= 0 && s.c < cols);
  frontier.forEach((s) => (d[s.r][s.c] = 0));
  for (let step = 1; frontier.length; step++) {
    const next: Pos[] = [];
    for (const { r, c } of frontier)
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const p = { r: r + dr, c: c + dc };
        if (p.r < 0 || p.r >= rows || p.c < 0 || p.c >= cols || d[p.r][p.c] <= step) continue;
        d[p.r][p.c] = step;
        next.push(p);
      }
    frontier = next;
  }
  return d;
}

/** Số bước để cả bảng đỏ. */
export function stepsToFill(rows: number, cols: number, seeds: Pos[]): number {
  return Math.max(...spreadSteps(rows, cols, seeds).flat());
}

function* combos(n: number, k: number, from = 0): Generator<number[]> {
  if (k === 0) {
    yield [];
    return;
  }
  for (let i = from; i <= n - k; i++) for (const rest of combos(n, k - 1, i + 1)) yield [i, ...rest];
}

export interface SpreadSurvey {
  total: number;
  best: number;
  /** Số cách chọn ô ban đầu ứng với mỗi giá trị k. */
  histogram: Map<number, number>;
  bestExamples: Pos[][];
}

/** Vét cạn mọi cách chọn m ô ban đầu. */
export function survey(rows: number, cols: number, m: number): SpreadSurvey {
  const histogram = new Map<number, number>();
  let best = Infinity;
  let bestExamples: Pos[][] = [];
  let total = 0;
  for (const idx of combos(rows * cols, m)) {
    const seeds = idx.map((i) => ({ r: Math.floor(i / cols), c: i % cols }));
    const k = stepsToFill(rows, cols, seeds);
    total++;
    histogram.set(k, (histogram.get(k) ?? 0) + 1);
    if (k < best) {
      best = k;
      bestExamples = [];
    }
    if (k === best) bestExamples.push(seeds);
  }
  return { total, best, histogram, bestExamples };
}
