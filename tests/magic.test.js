import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { range } from '../web/js/games/pile.js';
import { START } from '../web/js/problems/ts10-tp-ho-chi-minh-2026-c5.js';
import { LINES, MIDDLE, allSquares, isMagic, lineSums, magicPuzzle, squareOf, top } from '../web/js/puzzles/magic.js';

/** @typedef {import('../web/js/puzzles/magic.js').Entry} Entry */
/** @typedef {import('../web/js/puzzles/magic.js').Square} Square */

const EXAM = [2, 7, 6, 9, 5, 1, 4, 3, 8];
const sum = (/** @type {number[]} */ xs) => xs.reduce((a, b) => a + b, 0);

/** Mọi bảng đúng, tìm thẳng theo lời đề: thử mọi hai hàng đầu có tổng n, không dùng ô giữa hay số lớn nhất. @param {number} n */
function slow(n) {
  const rows = range(1, n - 2).flatMap((a) => range(1, n - 1 - a).map((b) => [a, b, n - a - b])).filter((r) => new Set(r).size === 3);
  /** @type {Square[]} */
  const out = [];
  for (const r1 of rows)
    for (const r2 of rows) {
      const g = [...r1, ...r2, ...r1.map((x, c) => n - x - r2[c])];
      if (g.every((x) => x > 0) && new Set(g).size === 9 && LINES.every((l) => l.reduce((t, i) => t + g[i], 0) === n)) out.push(g);
    }
  return out;
}

describe('Ma phương 3×3', () => {
  it('luật: tám đường, tổng từng đường, bảng đúng', () => {
    assert.equal(LINES.length, 8);
    assert.deepEqual(range(0, 8).map((i) => LINES.filter((l) => l.includes(i)).length), [3, 2, 3, 2, 4, 2, 3, 2, 3]);
    assert.ok(isMagic(EXAM, 15));
    assert.ok(!isMagic(EXAM, 18));
    assert.ok(!isMagic(Array(9).fill(5), 15), 'các số phải khác nhau');
    assert.deepEqual(lineSums([1, 2, 0, 0, 0, 0, 0, 0, 0])[0], { sum: 3, full: false });
  });

  it('mọi bảng máy tìm ra trùng với cách thử thẳng, với mọi tổng chọn được trên trang', () => {
    for (let n = START.least; n <= START.most; n++) {
      const text = (/** @type {Square[]} */ xs) => xs.map(String).sort();
      const all = allSquares(n);
      assert.deepEqual(text(all), text(slow(n)), `n = ${n}`);
      assert.equal(magicPuzzle(n).possible, n >= 15 && n % 3 === 0, `n = ${n}`);
      if (all.length) assert.equal(Math.max(...all.flat()), top(n), 'các số trên trang vừa đủ dùng');
    }
  });

  it('làm theo máy thì ra bảng đúng, và không số nào bị tính là sai', () => {
    for (const n of [15, 18, 27]) {
      const p = magicPuzzle(n);
      /** @type {Entry[]} */
      const entries = [];
      for (let e = p.next(squareOf(entries)); e; e = p.next(squareOf(entries))) entries.push(e);
      assert.ok(isMagic(squareOf(entries), n));
      assert.equal(p.firstWrong(entries), -1);
    }
  });

  it('số sai đầu tiên: ô giữa khác 5 thì sai ngay; tổng không làm được thì không trách số nào', () => {
    const p = magicPuzzle(15);
    assert.equal(p.firstWrong([[MIDDLE, 4]]), 0);
    assert.equal(p.firstWrong([[MIDDLE, 5], [0, 2], [1, 1]]), 2);
    assert.equal(p.firstWrong([[0, 1]]), 0, 'số 1 không ở góc được');
    assert.equal(magicPuzzle(16).firstWrong([[0, 1], [1, 2]]), -1);
    assert.equal(magicPuzzle(16).next(Array(9).fill(0)), undefined);
  });
});

describe('Phổ thông Năng khiếu 2026, Câu 5: các khẳng định trong lời giải', () => {
  it('câu a và b: cộng k vào mọi ô của bảng câu a thì được tổng 15 + 3k', () => {
    for (const k of range(0, 40)) assert.ok(isMagic(EXAM.map((x) => x + k), 15 + 3 * k));
  });

  it('câu c: ô giữa là n/3, hai ô đối nhau có tổng 2n/3, bốn đường qua ô giữa đếm ô giữa 4 lần và ô khác 1 lần', () => {
    const through = LINES.filter((l) => l.includes(MIDDLE)).flat();
    assert.deepEqual(range(0, 8).map((i) => through.filter((x) => x === i).length), [1, 1, 1, 1, 4, 1, 1, 1, 1]);
    for (const n of [15, 18, 21, 24])
      for (const g of slow(n)) {
        assert.equal(g[MIDDLE], n / 3);
        assert.equal(sum(g), 3 * n);
        for (const i of range(0, 3)) assert.equal(g[i] + g[8 - i], (2 * n) / 3);
      }
    assert.equal(sum(range(1, 9)), 45);
  });

  it('tổng 15 có đúng 8 bảng, là một bảng được xoay hoặc lật', () => {
    const turn = (/** @type {Square} */ g) => [6, 3, 0, 7, 4, 1, 8, 5, 2].map((i) => g[i]);
    const flip = (/** @type {Square} */ g) => [2, 1, 0, 5, 4, 3, 8, 7, 6].map((i) => g[i]);
    const turns = [EXAM];
    for (let k = 1; k < 4; k++) turns.push(turn(turns[k - 1]));
    const eight = new Set([...turns, ...turns.map(flip)].map(String));
    assert.equal(eight.size, 8);
    assert.deepEqual(allSquares(15).map(String).sort(), [...eight].sort());
  });
});
