import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ceiling, explore, flipLine, lineSums, negatives, randomGrid, total } from '../web/js/puzzles/signs.js';
import { FIRST_GRID } from '../web/js/ui/signView.js';

/** @param {number} seed */
const lcg = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

describe('Đổi dấu (Tuyên Quang 2026, Câu 5)', () => {
  it('bảng 8×8: mỗi bước tổng tăng đúng 2t ≥ 2, giá trị tuyệt đối giữ nguyên, số bước không quá (A − S₀)/2', () => {
    const rand = lcg(3);
    for (let trial = 0; trial < 300; trial++) {
      let g = randomGrid(8, rand);
      const A = ceiling(g);
      const limit = (A - total(g)) / 2;
      let steps = 0;
      for (let neg = negatives(g); neg.length; neg = negatives(g)) {
        const line = neg[Math.floor(rand() * neg.length)];
        const t = -lineSums(g)[line.kind === 'row' ? 'rows' : 'cols'][line.i];
        const next = flipLine(g, line);
        assert.ok(t >= 1);
        assert.equal(total(next), total(g) + 2 * t);
        assert.equal(ceiling(next), A);
        g = next;
        assert.ok(++steps <= limit);
      }
      const s = lineSums(g);
      assert.ok([...s.rows, ...s.cols].every((x) => x >= 0));
    }
  });

  it('số bước ít nhất và nhiều nhất khớp với cách đi thử từng nước trực tiếp trên bảng', () => {
    /** @param {number[][]} g @returns {[number, number]} */
    const brute = (g) => {
      const next = negatives(g).map((l) => brute(flipLine(g, l)));
      return next.length ? [1 + Math.min(...next.map((x) => x[0])), 1 + Math.max(...next.map((x) => x[1]))] : [0, 0];
    };
    const rand = lcg(8);
    for (let trial = 0; trial < 120; trial++) {
      const g = randomGrid(3, rand);
      const e = explore(g);
      assert.deepEqual([e.min, e.max], brute(g), JSON.stringify(g));
    }
  });

  it('đi theo bước máy chỉ thì dừng đúng sau số bước ít nhất', () => {
    const rand = lcg(21);
    for (let trial = 0; trial < 20; trial++) {
      let g = randomGrid(5, rand);
      for (let left = explore(g).min; left > 0; left--) {
        const { min, first } = explore(g);
        assert.equal(min, left);
        assert.ok(first);
        g = flipLine(g, first);
      }
      assert.equal(negatives(g).length, 0);
    }
  });

  it('bảng đầu tiên trên trang: 3 bước hoặc tới 19 bước', () => {
    const { min, max } = explore(FIRST_GRID);
    assert.deepEqual([min, max], [3, 19]);
  });

  it('đổi dấu một hàng có thể làm số hàng, cột tổng âm tăng lên (như lưu ý trong lời giải)', () => {
    const rand = lcg(5);
    let found = false;
    for (let i = 0; i < 500 && !found; i++) {
      const g = randomGrid(4, rand);
      found = negatives(g).some((l) => negatives(flipLine(g, l)).length > negatives(g).length);
    }
    assert.ok(found);
  });
});
