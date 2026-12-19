import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Solver } from '../web/js/core/solver.js';
import { findPeriod, makePileGame, pileTable, range } from '../web/js/games/pile.js';
import { nim } from '../web/js/games/nim.js';
import { chomp, chompStart } from '../web/js/games/chomp.js';

/** Sinh số giả ngẫu nhiên cố định để test lặp lại được. @param {number} seed */
const lcg = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

describe('Một đống', () => {
  it('luật thường, bốc 1..k: thua đúng khi n chia hết cho k + 1 (vét cạn)', () => {
    for (let k = 1; k <= 8; k++) {
      const brute = new Solver(makePileGame({ S: range(1, k), misere: false }), false);
      for (let n = 0; n <= 80; n++) assert.equal(brute.wins(n), n % (k + 1) !== 0, `k=${k} n=${n}`);
    }
  });

  it('ai bốc viên cuối thì thua, bốc 1..k: thua đúng khi n chia k + 1 dư 1 (vét cạn)', () => {
    for (let k = 1; k <= 8; k++) {
      const brute = new Solver(makePileGame({ S: range(1, k), misere: true }), false);
      for (let n = 0; n <= 80; n++) assert.equal(brute.wins(n), n % (k + 1) !== 1, `k=${k} n=${n}`);
    }
  });

  it('bảng thắng/thua trùng với tìm kiếm cho tập S ngẫu nhiên, cả hai luật', () => {
    const rand = lcg(7);
    for (let trial = 0; trial < 200; trial++) {
      const S = range(1, 9).filter(() => rand() < 0.4);
      if (!S.length) continue;
      for (const misere of [false, true]) {
        const g = makePileGame({ S, misere });
        const brute = new Solver(g, false);
        const t = pileTable(g.rule, 120);
        for (let n = 0; n <= 120; n++) assert.equal(t[n], brute.wins(n), `S=${S} misere=${misere} n=${n}`);
      }
    }
  });

  it('chu kì tìm được là đúng, bắt đầu sớm nhất và nhỏ nhất', () => {
    const rand = lcg(99);
    /** @param {boolean[]} t @param {number} from @param {number} to @param {number} q */
    const holds = (t, from, to, q) => {
      for (let n = from; n <= to; n++) if (t[n] !== t[n + q]) return false;
      return true;
    };
    for (let trial = 0; trial < 80; trial++) {
      const S = range(1, 12).filter(() => rand() < 0.3);
      if (!S.length) continue;
      for (const misere of [false, true]) {
        const rule = { S, misere };
        const per = findPeriod(rule);
        assert.ok(per, `S=${S}`);
        const t = pileTable(rule, 6000);
        assert.ok(holds(t, per.pre, 6000 - per.p, per.p), `S=${S}`);
        if (per.pre > 0) assert.ok(!holds(t, per.pre - 1, 6000 - per.p, per.p));
        for (let q = 1; q < per.p; q++) assert.ok(!holds(t, 3000, 5000, q), `S=${S} q=${q}`);
      }
    }
  });

  it('bốc 4, 5 hoặc 7: chu kì 11, thua đúng khi n chia 11 dư 0, 1, 2, 3', () => {
    const rule = { S: [4, 5, 7], misere: false };
    assert.deepEqual(findPeriod(rule), { pre: 0, p: 11, window: 7 });
    const t = pileTable(rule, 3000);
    for (let n = 0; n <= 3000; n++) assert.equal(t[n], n % 11 > 3, `n=${n}`);
  });

  it('2012 viên, bốc 1..30: người đi trước thắng, nước đúng duy nhất là bốc 28', () => {
    const g = makePileGame({ S: range(1, 30), misere: false });
    const s = new Solver(g);
    assert.equal(s.wins(2012), true);
    assert.deepEqual(s.winningMoves(2012), [28]);
    assert.deepEqual(findPeriod(g.rule), { pre: 0, p: 31, window: 30 });
  });
});

describe('Nim', () => {
  it('công thức XOR khớp vét cạn', () => {
    const brute = new Solver(nim, false);
    for (let a = 0; a <= 5; a++)
      for (let b = 0; b <= 5; b++)
        for (let c = 0; c <= 5; c++) assert.equal(brute.wins([a, b, c]), nim.oracle?.([a, b, c]), `${a},${b},${c}`);
  });
});

describe('Chomp', () => {
  it('người đi trước thắng trên mọi bảng trừ 1×1 (vét cạn đến 6×6)', () => {
    const s = new Solver(chomp);
    for (let m = 1; m <= 6; m++)
      for (let n = 1; n <= 6; n++) assert.equal(s.wins(chompStart(m, n)), m * n > 1, `${m}x${n}`);
  });
  it('bảng vuông: ăn ô hàng 2 cột 2 là một nước đúng', () => {
    const s = new Solver(chomp);
    for (let n = 2; n <= 6; n++) assert.ok(s.winningMoves(chompStart(n, n)).some((m) => m.r === 1 && m.c === 1));
  });
});
