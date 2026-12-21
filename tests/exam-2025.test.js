import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Solver } from '../web/js/core/solver.js';
import { nearEnd, split } from '../web/js/games/split.js';
import { lampGrid, press, solveLamps, sums } from '../web/js/puzzles/lamps.js';
import { afterTurn, pathToAllTails } from '../web/js/puzzles/coins.js';

/** Mọi cách viết n thành tổng các số nguyên dương, giảm dần. @param {number} n @param {number} [max] @returns {number[][]} */
const partitions = (n, max = n) =>
  n === 0 ? [[]] : Array.from({ length: Math.min(n, max) }, (_, i) => i + 1).flatMap((k) => partitions(n - k, k).map((p) => [k, ...p]));

describe('Tách số (Ninh Bình 2025, Bài 5)', () => {
  it('công thức chẵn lẻ khớp vét cạn trên mọi bảng có tổng tới 16', () => {
    const brute = new Solver(split, false);
    for (let n = 1; n <= 16; n++) for (const p of partitions(n)) assert.equal(split.oracle?.(p), brute.wins(p), p.join('+'));
  });

  it('một số n: người đi sau thắng đúng khi n lẻ và n ≥ 5; n = 6, 7, 2025 như đề', () => {
    for (let n = 3; n <= 60; n++) assert.equal(split.oracle?.([n]), !(n % 2 === 1 && n >= 5), `n=${n}`);
    assert.equal(split.oracle?.([6]), true);
    assert.equal(split.oracle?.([7]), false);
    assert.equal(split.oracle?.([2025]), false);
  });

  it('mỗi nước đổi số lượng số chẵn đúng 1; cách đi trong lời giải không đưa đối thủ vào thế sắp hết', () => {
    const evens = (/** @type {number[]} */ s) => s.filter((x) => x % 2 === 0).length;
    for (let n = 3; n <= 16; n++)
      for (const p of partitions(n)) {
        for (const m of split.moves(p)) assert.equal(Math.abs(evens(split.play(p, m)) - evens(p)), 1);
        if (evens(p) % 2 === 0 || p[0] <= 2 || nearEnd(p)) continue;
        const v = p.includes(2) ? 2 : /** @type {number} */ (p.find((x) => x % 2 === 0));
        const q = split.play(p, { value: v, a: 1 });
        assert.ok(!nearEnd(q) && q[0] > 2, p.join('+'));
      }
  });
});

describe('Bảng đèn 4×4 (Huế 2026, Câu 6)', () => {
  const run = (/** @type {number[]} */ from, /** @type {number[]} */ x) =>
    x.reduce((g, k, i) => Array.from({ length: k }).reduce((/** @type {number[]} */ a) => press(a, Math.floor(i / 4), i % 4), g), from);

  it('câu a: bấm bốn ô của một cột là cả bảng vàng, và không thể ít hơn 4 lần', () => {
    for (let c = 0; c < 4; c++) assert.deepEqual([0, 1, 2, 3].reduce((g, r) => press(g, r, c), lampGrid()), lampGrid(1));
    const x = solveLamps(lampGrid(), lampGrid(1));
    assert.ok(x);
    assert.equal(x.reduce((a, b) => a + b, 0), 4);
    // Vét cạn riêng: mọi bộ tối đa 3 lần bấm đều không ra bảng vàng.
    let layer = new Set([lampGrid().join('')]);
    for (let k = 1; k <= 3; k++) {
      const next = new Set();
      for (const s of layer) for (let i = 0; i < 16; i++) next.add(press([...s].map(Number), Math.floor(i / 4), i % 4).join(''));
      assert.ok(!next.has(lampGrid(1).join('')), `${k} lần`);
      layer = next;
    }
  });

  it('câu b: không được, và mỗi lần bấm làm số dư mọi hàng, mọi cột cùng tăng 1', () => {
    const corner = lampGrid();
    corner[0] = 1;
    assert.equal(solveLamps(lampGrid(), corner), null);
    for (let i = 0; i < 16; i++) {
      const s = sums(press(lampGrid(), Math.floor(i / 4), i % 4));
      assert.deepEqual([...s.rows, ...s.cols], Array(8).fill(1));
    }
  });

  it('máy giải đúng từ các bảng ngẫu nhiên tới được', () => {
    let seed = 5;
    for (let t = 0; t < 25; t++) {
      let g = lampGrid();
      for (let k = 0; k < 12; k++) {
        seed = (seed * 48271) % 2147483647;
        g = press(g, seed % 4, (seed >> 4) % 4);
      }
      const x = solveLamps(g, lampGrid(1));
      assert.ok(x);
      assert.deepEqual(run(g, x), lampGrid(1));
    }
  });
});

describe('Lật đồng xu (Lai Châu 2025, Câu 5b)', () => {
  it('không bao giờ sấp hết đúng khi n lẻ và m chẵn (xét hết, n tới 16)', () => {
    for (let n = 1; n <= 16; n++)
      for (let m = 1; m <= n; m++) {
        const path = pathToAllTails(n, m);
        assert.equal(path === null, n % 2 === 1 && m % 2 === 0, `n=${n} m=${m}`);
        if (path) {
          assert.equal(path[0], 0);
          assert.equal(path.at(-1), n);
          for (let i = 1; i < path.length; i++) assert.ok(afterTurn(n, m, path[i - 1]).includes(path[i]));
        }
      }
  });

  it('đúng số của đề: 2025 đồng, lật 10 mỗi lượt thì không được', () => {
    assert.equal(pathToAllTails(2025, 10), null);
  });
});
