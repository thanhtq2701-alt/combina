import { describe, expect, it } from 'vitest';
import { Solver } from '../src/core/solver';
import { analyze, verdictVsMachine, type Ply } from '../src/core/review';
import { findPeriod, makePileGame, pileTable, range } from '../src/games/pile';
import { nim } from '../src/games/nim';
import { chomp, chompStart } from '../src/games/chomp';
import type { Player } from '../src/core/game';

describe('Một đống', () => {
  it('luật thường, bốc 1..k: thua đúng khi n chia hết cho k + 1 (vét cạn)', () => {
    for (let k = 1; k <= 8; k++) {
      const g = makePileGame({ S: range(1, k), misere: false });
      const brute = new Solver(g, false);
      for (let n = 0; n <= 80; n++) expect(brute.wins(n), `k=${k} n=${n}`).toBe(n % (k + 1) !== 0);
    }
  });

  it('ai bốc viên cuối thì thua, bốc 1..k: thua đúng khi n chia k + 1 dư 1 (vét cạn)', () => {
    for (let k = 1; k <= 8; k++) {
      const g = makePileGame({ S: range(1, k), misere: true });
      const brute = new Solver(g, false);
      for (let n = 0; n <= 80; n++) expect(brute.wins(n), `k=${k} n=${n}`).toBe(n % (k + 1) !== 1);
    }
  });

  it('bảng lặp trùng với tìm kiếm cho các tập S ngẫu nhiên, cả hai luật', () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    for (let trial = 0; trial < 200; trial++) {
      const S = range(1, 9).filter(() => rand() < 0.4);
      if (!S.length) continue;
      for (const misere of [false, true]) {
        const g = makePileGame({ S, misere });
        const brute = new Solver(g, false);
        const t = pileTable(g.rule, 120);
        for (let n = 0; n <= 120; n++) expect(t[n], `S=${S} misere=${misere} n=${n}`).toBe(brute.wins(n));
      }
    }
  });

  it('chu kì tìm được đúng trên một đoạn dài', () => {
    let seed = 99;
    const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    const holds = (t: boolean[], from: number, to: number, q: number) => {
      for (let n = from; n <= to; n++) if (t[n] !== t[n + q]) return false;
      return true;
    };
    for (let trial = 0; trial < 80; trial++) {
      const S = range(1, 12).filter(() => rand() < 0.3);
      if (!S.length) continue;
      for (const misere of [false, true]) {
        const rule = { S, misere };
        const per = findPeriod(rule)!;
        expect(per, `S=${S}`).not.toBeNull();
        const t = pileTable(rule, 6000);
        expect(holds(t, per.pre, 6000 - per.p, per.p), `S=${S}`).toBe(true);
        // không lặp sớm hơn pre
        if (per.pre > 0) expect(holds(t, per.pre - 1, 6000 - per.p, per.p)).toBe(false);
        // chu kì nhỏ nhất: không có q < p nào đúng trên cả đoạn dài
        for (let q = 1; q < per.p; q++) expect(holds(t, 3000, 5000, q), `S=${S} q=${q}`).toBe(false);
      }
    }
  });

  it('bốc 4, 5 hoặc 7: chu kì 11, thua đúng khi n chia 11 dư 0, 1, 2, 3', () => {
    const rule = { S: [4, 5, 7], misere: false };
    expect(findPeriod(rule)).toMatchObject({ pre: 0, p: 11 });
    const t = pileTable(rule, 3000);
    for (let n = 0; n <= 3000; n++) expect(t[n]).toBe(n % 11 > 3);
  });

  it('2012 viên, bốc 1..30: người đi trước thắng, nước đúng duy nhất là bốc 28', () => {
    const g = makePileGame({ S: range(1, 30), misere: false });
    const s = new Solver(g);
    expect(s.wins(2012)).toBe(true);
    expect(s.winningMoves(2012)).toEqual([28]);
    expect(findPeriod(g.rule)).toMatchObject({ pre: 0, p: 31 });
  });
});

describe('Nim', () => {
  it('công thức XOR khớp vét cạn', () => {
    const brute = new Solver(nim, false);
    for (let a = 0; a <= 5; a++)
      for (let b = 0; b <= 5; b++)
        for (let c = 0; c <= 5; c++) expect(brute.wins([a, b, c])).toBe(nim.oracle!([a, b, c]));
  });
});

describe('Chomp', () => {
  it('người đi trước thắng trên mọi bảng trừ 1×1 (vét cạn đến 6×6)', () => {
    const s = new Solver(chomp);
    for (let m = 1; m <= 6; m++)
      for (let n = 1; n <= 6; n++) expect(s.wins(chompStart(m, n)), `${m}x${n}`).toBe(m * n > 1);
  });
  it('bảng vuông: nước đúng gồm ăn ô (2, 2)', () => {
    const s = new Solver(chomp);
    for (let n = 2; n <= 6; n++)
      expect(s.winningMoves(chompStart(n, n)).map((m) => chomp.moveKey(m))).toContain('1,1');
  });
});

describe('Xem lại ván', () => {
  const g = makePileGame({ S: [1, 2, 3], misere: false });
  const solver = new Solver(g);
  const playOut = (start: number, first: Player, moves: number[]) => {
    const plies: Ply<number, number>[] = [];
    let n = start;
    moves.forEach((m, i) => {
      plies.push({ before: n, move: m, player: (i % 2 === 0 ? first : 1 - first) as Player });
      n -= m;
    });
    return analyze(g, solver, start, first, plies);
  };

  it('thua mà không đi sai: thế đầu là thế thua, máy đi đúng hết, không chúc mừng', () => {
    // n = 8, người (0) đi trước ở thế thua; máy (1) luôn đưa về bội của 4
    const a = playOut(8, 0, [1, 3, 2, 2]);
    expect(a.winner).toBe(1);
    expect(a.perfectWinner).toBe(1);
    expect(verdictVsMachine(a, 0)).toEqual({ kind: 'thua-khong-sai', humanMistake: -1, machineMistake: -1 });
  });

  it('chỉ ra nước sai đầu tiên của người chơi và nước sai của máy đã cho cơ hội', () => {
    // n = 8, người đi trước (thế thua). Máy sai ở nước 2 (bốc 1, để lại 6). Người sai ở nước 3 (bốc 1, để lại 5).
    const a = playOut(8, 0, [1, 1, 1, 1, 3, 1]);
    expect(a.plies.map((p) => p.mark)).toEqual(['tu-do', 'sai', 'sai', 'dung', 'tu-do', 'dung']);
    expect(verdictVsMachine(a, 0)).toEqual({ kind: 'thua-co-sai', humanMistake: 2, machineMistake: 1 });
    expect(a.plies[2].better).toEqual([2]);
  });

  it('hai người: nước sai đầu tiên của từng người', () => {
    const a = playOut(10, 0, [1, 2, 3, 1, 3]);
    // 10 → 9 (người 1 sai: nên bốc 2) → 7 (người 2 sai: nên bốc 1) → 4 → 3 → 0
    expect(a.firstMistake).toEqual([0, 1]);
    expect(a.winner).toBe(0);
  });

  it('thắng', () => {
    const a = playOut(5, 0, [1, 2, 2]);
    expect(verdictVsMachine(a, 0).kind).toBe('thang');
  });
});
