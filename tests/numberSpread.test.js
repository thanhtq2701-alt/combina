import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { START } from '../web/js/problems/hsg9-gia-lai-2026-c5.js';
import { columnTops, goodStarts, hardGrid, provenStart, reddens, redSteps, shuffled, untouchable } from '../web/js/puzzles/numberSpread.js';

/** @param {number} seed */
const lcg = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

/** Mọi cách xếp lại một danh sách. @param {number[]} xs @returns {Generator<number[]>} */
function* orders(xs) {
  if (!xs.length) yield [];
  for (let i = 0; i < xs.length; i++) for (const rest of orders(xs.toSpliced(i, 1))) yield [xs[i], ...rest];
}

describe('Lan màu trên bảng số', () => {
  it('luật đúng như đề: số nhỏ làm đỏ số lớn cùng hàng, số lớn làm đỏ số nhỏ cùng cột', () => {
    const g = [1, 2, 3, 4];
    assert.deepEqual([reddens(g, 0, 1), reddens(g, 1, 0)], [true, false], 'cùng hàng');
    assert.deepEqual([reddens(g, 2, 0), reddens(g, 0, 2)], [true, false], 'cùng cột');
    assert.deepEqual([reddens(g, 0, 3), reddens(g, 3, 0), reddens(g, 1, 1)], [false, false, false], 'khác hàng khác cột, và chính nó');
  });

  it('bảng đầu tiên, và các bảng khó: đúng một ô một mình lan được khắp bảng', () => {
    assert.deepEqual([...START].sort((a, b) => a - b), Array.from({ length: 16 }, (_, i) => i + 1));
    assert.deepEqual(goodStarts(START), [provenStart(START)]);
    const rand = lcg(7);
    for (const n of [3, 4, 5, 6])
      for (let i = 0; i < 12; i++) {
        const g = hardGrid(n, rand);
        assert.deepEqual([...g].sort((a, b) => a - b), Array.from({ length: n * n }, (_, x) => x + 1), 'mỗi số đúng một lần');
        assert.deepEqual(goodStarts(g), [provenStart(g)]);
      }
  });

  it('mọi bảng 3×3: ô của lời giải lan khắp bảng trong nhiều nhất 3 bước', () => {
    // Đổi chỗ hàng hoặc cột không đổi gì, nên chỉ cần xét các bảng có số 1 ở góc: 8! bảng, thay cho cả 9!.
    let grids = 0;
    for (const rest of orders([2, 3, 4, 5, 6, 7, 8, 9])) {
      const g = [1, ...rest];
      const m = provenStart(g);
      assert.ok(Math.max(...redSteps(g, [m])) <= 3, g.join());
      const good = goodStarts(g);
      assert.equal(good.length === 1, untouchable(g, m), 'đúng một ô khi và chỉ khi không ô nào làm đỏ được m');
      grids++;
    }
    assert.equal(grids, 40320);
  });

  it('bảng lớn hơn cũng vậy, và nếu trong hàng của m có số nhỏ hơn thì bắt đầu từ số đó cũng được', () => {
    const rand = lcg(11);
    for (const n of [4, 5, 6, 8, 12, 25])
      for (let i = 0; i < (n > 8 ? 4 : 60); i++) {
        const g = shuffled(n, rand);
        const m = provenStart(g);
        assert.ok(columnTops(g).every((t) => g[t] >= g[m]));
        assert.ok(Math.max(...redSteps(g, [m])) <= 3);
        const smaller = g.flatMap((x, a) => (Math.floor(a / n) === Math.floor(m / n) && x < g[m] ? [a] : []));
        assert.equal(smaller.length === 0, untouchable(g, m));
        for (const a of smaller) assert.ok(!redSteps(g, [a]).includes(Infinity));
      }
  });

  it('nếu k ô tô trước là k ô bất kì: có bảng mà tô trước mọi ô trừ một vẫn chưa đủ', () => {
    for (const n of [2, 3, 5, 9]) {
      // Cột đầu ghi n, 1, 2, …, n − 1 từ trên xuống; các số còn lại ghi vào các ô còn lại.
      const g = Array.from({ length: n * n }, (_, i) => (i % n ? n + i - Math.floor(i / n) : i ? i / n : n));
      assert.equal(new Set(g).size, n * n);
      assert.equal(Math.max(...g), n * n);
      assert.ok(untouchable(g, 0));
      assert.equal(redSteps(g, g.map((_, i) => i).slice(1))[0], Infinity);
    }
  });
});
