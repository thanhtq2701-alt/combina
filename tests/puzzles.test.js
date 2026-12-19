import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { countingBound, findRects, searchFree } from '../web/js/puzzles/rectangle.js';
import { stepsToFill, survey } from '../web/js/puzzles/spread.js';

describe('Tô ba màu, hình chữ nhật cùng màu', () => {
  it('lập luận đếm cho 12×12: 48 ô, ít nhất 72 cặp > 66 cặp hàng', () => {
    assert.deepEqual(countingBound(12, 12, 3), { T: 48, minPairs: 72, rowPairs: 66, forced: true });
  });
  it('11×11 cũng bị ép bởi lập luận đếm, 10×10 thì không', () => {
    assert.equal(countingBound(11, 11, 3).forced, true);
    assert.equal(countingBound(10, 10, 3).forced, false);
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
