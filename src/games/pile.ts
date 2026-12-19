import type { Game } from '../core/game';

/**
 * Một đống sỏi, mỗi lượt bốc s viên với s thuộc tập S cố định.
 * Luật thường: đến lượt mà không bốc được thì thua (nên ai bốc viên cuối thì thắng).
 * misere: ai bốc viên cuối thì thua; nếu còn sỏi mà không bốc được (ít hơn min S) thì cũng thua.
 */
export interface PileRule {
  S: number[];
  misere: boolean;
}

export const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export function normalizeRule(r: PileRule): PileRule {
  const S = [...new Set(r.S)].filter((s) => Number.isInteger(s) && s > 0).sort((a, b) => a - b);
  if (S.length === 0) throw new Error('Tập nước đi S phải có ít nhất một số nguyên dương');
  return { S, misere: r.misere };
}

/** Bảng thắng/thua: t[n] = true nếu người đến lượt với n viên có cách chắc thắng. */
export function pileTable(rule: PileRule, N: number): boolean[] {
  const t: boolean[] = [];
  for (let n = 0; n <= N; n++) {
    const ms = rule.S.filter((s) => s <= n);
    if (ms.length === 0) t.push(rule.misere && n === 0);
    else t.push(ms.some((s) => !t[n - s]));
  }
  return t;
}

export interface Period {
  /** Từ n = pre trở đi, t[n] = t[n + p] với mọi n. */
  pre: number;
  p: number;
  /** Độ dài đoạn đã kiểm trực tiếp (= max S). */
  window: number;
}

/**
 * Tìm chu kì kèm chứng minh. Thế ở n chỉ phụ thuộc vào các thế n − s (s thuộc S).
 * Nếu t[n] = t[n + p] trên một đoạn liên tiếp dài max S bắt đầu từ pre,
 * thì quy nạp cho t[n] = t[n + p] với mọi n ≥ pre.
 */
export function findPeriod(rule: PileRule, limit = 4000): Period | null {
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

export function makePileGame(rule0: PileRule): Game<number, number> & { rule: PileRule; table(n: number): boolean[] } {
  const rule = normalizeRule(rule0);
  let cache: boolean[] = [];
  const table = (n: number) => {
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
    describe: (s) => `bốc ${s} viên`,
    terminalWin: (n) => rule.misere && n === 0,
    oracle: (n) => table(n)[n],
  };
}
