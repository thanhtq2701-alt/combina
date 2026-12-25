import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { range } from '../web/js/games/pile.js';
import { START } from '../web/js/problems/ts10-ha-noi-2024-c4.js';
import { around, broken, firstWrong, fullest, gridOf, open, whites } from '../web/js/puzzles/blacks.js';

/** @typedef {import('../web/js/puzzles/blacks.js').Grid} Grid */

const sum = (/** @type {number[]} */ xs) => xs.reduce((a, b) => a + b, 0);
const empty = (/** @type {number} */ n) => gridOf([], n);
/** Mọi cách tô bảng n × n. @param {number} n */
const all = (n) => range(0, 2 ** (n * n) - 1).map((k) => range(0, n * n - 1).map((i) => (k >> i) & 1));
/** Tô xen kẽ, bốn góc trắng (n lẻ). @param {number} n */
const chess = (n) => range(0, n * n - 1).map((i) => (Math.floor(i / n) + (i % n)) % 2);

describe('Ô đen cần ba ô trắng', () => {
  it('luật: ô kề là ô chung cạnh, góc 2 ô, cạnh 3 ô, giữa 4 ô', () => {
    assert.deepEqual([0, 1, 4].map((i) => around(3, i).length), [2, 3, 4]);
    for (const i of range(0, 24)) for (const j of range(0, 24)) assert.equal(around(5, i).includes(j), Math.abs(Math.floor(i / 5) - Math.floor(j / 5)) + Math.abs((i % 5) - (j % 5)) === 1);
    assert.equal(whites(gridOf([1, 3], 3), 3, 4), 2);
    assert.deepEqual(broken(gridOf([0, 4], 3), 3), [0]);
    assert.deepEqual(open(gridOf([4], 3), 3), []);
  });

  it('mức nhiều nhất trùng với cách thử hết mọi cách tô ở bảng 2×2, 3×3, 4×4', () => {
    for (const n of [2, 3, 4]) assert.equal(fullest(empty(n), n).count, Math.max(...all(n).filter((g) => !broken(g, n).length).map(sum)));
  });

  it('giữ các ô đen đang có: trùng với thử hết ở bảng 3×3', () => {
    const legal = all(3).filter((g) => !broken(g, 3).length);
    for (const g of legal) {
      const most = Math.max(...legal.filter((x) => x.every((v, i) => v >= g[i])).map(sum));
      assert.equal(fullest(g, 3).count, most);
    }
  });

  it('bảng máy tìm ra đúng luật, giữ các ô đang có, và đủ số ô đen', () => {
    for (const n of START.sizes)
      for (const blacks of [[], [n + 1], [n * 2 - 2]]) {
        const { count, grid } = fullest(gridOf(blacks, n), n);
        assert.deepEqual(broken(grid, n), []);
        assert.equal(sum(grid), count);
        for (const i of blacks) assert.equal(grid[i], 1);
      }
  });

  it('ô sai đầu tiên: tô ô giữa bảng 5×5 là hỏng ngay, làm theo máy thì không sai', () => {
    assert.equal(firstWrong([12], 5), 0);
    assert.equal(firstWrong([1, 3, 12, 21], 5), 2);
    const { grid } = fullest(empty(5), 5);
    assert.equal(firstWrong(grid.flatMap((x, i) => (x ? [i] : [])), 5), -1);
  });
});

describe('Chuyên KHTN 2024, Câu IV: các khẳng định trong lời giải', () => {
  it('n lẻ: nhiều nhất (n² − 1)/2, và tô xen kẽ với góc trắng đạt đúng mức đó', () => {
    for (const n of [3, 5, 7]) {
      assert.equal(fullest(empty(n), n).count, (n * n - 1) / 2);
      assert.deepEqual(broken(chess(n), n), []);
      assert.equal(sum(chess(n)), (n * n - 1) / 2);
    }
    assert.deepEqual([4, 6].map((n) => fullest(empty(n), n).count), [6, 16]);
  });

  it('mọi cách tô đúng luật của bảng 4×4: góc trắng, cạnh không có hai ô đen liền nhau, khối 2×2 có nhiều nhất 2 ô đen', () => {
    for (const g of all(4).filter((x) => !broken(x, 4).length)) {
      assert.equal(g[0] + g[3] + g[12] + g[15], 0);
      for (const [i, step] of [[0, 1], [12, 1], [0, 4], [3, 4]]) for (const k of [0, 1, 2]) assert.ok(!(g[i + k * step] && g[i + (k + 1) * step]));
      g.forEach((x, i) => assert.ok(!x || around(4, i).filter((j) => g[j]).length <= 1));
      for (const i of range(0, 15)) if (i % 4 < 3 && i < 12) assert.ok(g[i] + g[i + 1] + g[i + 4] + g[i + 5] <= 2);
    }
  });

  it('các con số với n = 2023', () => {
    assert.equal((2023 ** 2 - 1) / 2, 2046264);
    assert.equal(1011 * 1011, 1022121);
    assert.equal(2 * 1022121, 2044242);
    assert.equal(2044242 + 2 * 1011, 2046264);
  });
});
