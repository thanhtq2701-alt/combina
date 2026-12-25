import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { range } from '../web/js/games/pile.js';
import { ALL, CENTRE, FIGURE_1, FIGURE_2, PAIRS, firstWaste, isBlack, pairCounts, picture, press, reach, shortest } from '../web/js/puzzles/hexagons.js';

const CELLS = range(0, CENTRE);

/** Tâm các ô, tính lại từ hình vẽ: ô 0 ở trên cùng, theo chiều kim đồng hồ, hai tâm kề nhau cách nhau 1. */
const at = CELLS.map((i) => (i === CENTRE ? [0, 0] : [Math.sin((i * Math.PI) / 3), Math.cos((i * Math.PI) / 3)]));

/** Loang từng lần bấm một từ hình x: số lần bấm ít nhất tới từng hình. @param {number} x */
function spread(x) {
  const far = new Map([[x, 0]]);
  for (const y of far.keys()) for (const i of CELLS) if (!far.has(y ^ reach(i))) far.set(y ^ reach(i), (far.get(y) ?? 0) + 1);
  return far;
}

describe('Bảy lục giác', () => {
  it('luật: bấm một ô thì ô đó và đúng các ô chung cạnh đổi màu', () => {
    for (const i of CELLS)
      for (const j of CELLS) {
        const far = Math.hypot(at[i][0] - at[j][0], at[i][1] - at[j][1]);
        assert.equal(isBlack(reach(i), j), far < 1.01, `bấm ${i}, ô ${j}`);
      }
    for (const [i, j] of PAIRS) assert.ok(Math.hypot(at[i][0] + at[j][0], at[i][1] + at[j][1]) < 1e-9, 'đối nhau qua ô giữa');
  });

  it('cách ít lần bấm nhất trùng với cách loang từng lần bấm, và bấm theo thì tới đích', () => {
    for (const from of [FIGURE_1, FIGURE_2, 0, 77]) {
      const far = spread(from);
      for (const to of range(0, ALL)) {
        const way = shortest(from, to);
        assert.equal(way?.length, far.get(to), `${from} → ${to}`);
        if (way) assert.equal(press(from, way), to);
      }
    }
  });

  it('lần bấm thừa đầu tiên', () => {
    const way = shortest(FIGURE_1, 0) ?? [];
    assert.equal(way.length, 4, 'đích lúc mở trang');
    assert.equal(firstWaste(FIGURE_1, 0, way), -1);
    assert.equal(firstWaste(FIGURE_1, 0, [way[0], way[0], ...way]), 1);
    assert.equal(firstWaste(FIGURE_1, FIGURE_2, [0, 0, 0]), -1, 'đích không tới được thì không trách lần nào');
  });
});

describe('Chuyên Đại học Sư phạm Hà Nội 2023, Bài 4: các khẳng định trong lời giải', () => {
  it('hai hình của đề và số ô đen ở ba cặp', () => {
    assert.equal(FIGURE_1, picture(0, 4, 2), 'trên, dưới trái, dưới phải');
    assert.equal(FIGURE_2, picture(5, 3), 'trên trái, dưới');
    assert.deepEqual(pairCounts(FIGURE_1), [1, 1, 1]);
    assert.deepEqual(pairCounts(FIGURE_2), [1, 0, 1]);
  });

  it('từ mọi hình: bấm ô xung quanh thì cả ba cặp đổi chẵn lẻ, bấm ô giữa thì không cặp nào đổi', () => {
    for (const x of range(0, ALL))
      for (const i of CELLS) {
        const [a, b] = [pairCounts(x), pairCounts(press(x, [i]))];
        assert.deepEqual(a.map((k, p) => Math.abs(k - b[p]) % 2), i === CENTRE ? [0, 0, 0] : [1, 1, 1]);
      }
  });

  it('Hình 2 không tới được; tới được đúng 32 hình có ba cặp cùng chẵn hoặc cùng lẻ, nhiều nhất 4 lần bấm', () => {
    const far = spread(FIGURE_1);
    assert.ok(!far.has(FIGURE_2));
    const alike = range(0, ALL).filter((x) => new Set(pairCounts(x).map((k) => k % 2)).size === 1);
    assert.equal(alike.length, 32);
    assert.deepEqual([...far.keys()].sort((a, b) => a - b), alike);
    assert.equal(Math.max(...far.values()), 4);
  });
});
