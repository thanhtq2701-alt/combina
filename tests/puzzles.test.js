import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { countingBound, emptyGrid, findRects, freeGrid, searchFree } from '../web/js/puzzles/rectangle.js';
import { stepsToFill, survey } from '../web/js/puzzles/spread.js';

describe('Tô ba màu, hình chữ nhật cùng màu', () => {
  it('lập luận đếm cho 12×12: 48 ô, ít nhất 72 cặp > 66 cặp hàng', () => {
    assert.deepEqual(countingBound(12, 12, 3), { T: 48, minPairs: 72, rowPairs: 66, forced: true });
  });
  it('11×11 cũng bị ép bởi lập luận đếm, 10×10 thì không', () => {
    assert.equal(countingBound(11, 11, 3).forced, true);
    assert.equal(countingBound(10, 10, 3).forced, false);
  });
  it('bảng vuông lớn nhất tránh được là 10×10: có cách tô cho mọi cỡ tới 10, còn từ 11 trở lên thì bị ép', () => {
    for (let n = 1; n <= 10; n++) {
      const g = freeGrid(n);
      assert.ok(g, `n=${n}`);
      assert.equal(g.length, n);
      assert.ok(g.every((row) => row.length === n && row.every((x) => x === 0 || x === 1 || x === 2)), `n=${n}: tô kín bằng ba màu`);
      assert.deepEqual(findRects(g), [], `n=${n}`);
    }
    for (let n = 11; n <= 60; n++) {
      assert.equal(freeGrid(n), null);
      assert.equal(countingBound(n, n, 3).forced, true, `n=${n}`);
    }
    assert.deepEqual(countingBound(11, 11, 3), { T: 41, minPairs: 57, rowPairs: 55, forced: true }, 'đúng các số trong lời giải');
  });
  it('tìm đủ hình chữ nhật: khớp với cách thử mọi cặp hàng, mọi cặp cột', () => {
    let seed = 4;
    const rand = () => (seed = (seed * 48271) % 2147483647);
    for (let round = 0; round < 50; round++) {
      const g = emptyGrid(6, 7).map((row) => row.map(() => (rand() % 4) - 1));
      let count = 0;
      for (let r1 = 0; r1 < 6; r1++)
        for (let r2 = r1 + 1; r2 < 6; r2++)
          for (let c1 = 0; c1 < 7; c1++)
            for (let c2 = c1 + 1; c2 < 7; c2++) if (g[r1][c1] >= 0 && [g[r1][c2], g[r2][c1], g[r2][c2]].every((x) => x === g[r1][c1])) count++;
      assert.equal(findRects(g).length, count);
    }
  });
  it('tìm đúng hình chữ nhật', () => {
    const g = [
      [0, 1, 0],
      [2, 2, 1],
      [0, 1, 0],
    ];
    assert.deepEqual(findRects(g), [{ r1: 0, r2: 2, c1: 0, c2: 2, color: 0 }]);
  });
  it('máy tìm được cách tô 6×6 ba màu không có hình chữ nhật cùng màu', () => {
    const { grid } = searchFree(6, 6, 3);
    assert.ok(grid);
    assert.deepEqual(findRects(grid), []);
  });
  it('vét hết: bảng 3×7 hai màu luôn có hình chữ nhật, 3×6 thì tránh được', () => {
    assert.deepEqual(searchFree(3, 7, 2, 10_000_000), { grid: null, exhausted: true });
    assert.ok(searchFree(3, 6, 2).grid);
  });
});

describe('Lan màu trên bảng', () => {
  it('bảng 3×3, hai ô ban đầu: k nhỏ nhất là 2 (vét cạn 36 cách)', () => {
    const s = survey(3, 3, 2);
    assert.equal(s.total, 36);
    assert.equal(s.best, 2);
    assert.ok([...s.histogram.keys()].every((k) => k >= 2));
  });
  it('chỉ ô giữa đã đủ 2 bước', () => {
    assert.equal(stepsToFill(3, 3, [{ r: 1, c: 1 }]), 2);
  });
});
