import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Solver } from '../web/js/core/solver.js';
import { notebooks, toAllOdd } from '../web/js/games/notebooks.js';
import { START } from '../web/js/problems/ts10-hue-2026-c5.js';

/** Mọi cách xếp piles chồng, mỗi chồng từ 1 đến max quyển, giảm dần. @param {number} piles @param {number} max @returns {number[][]} */
const all = (piles, max) => (piles ? Array.from({ length: max }, (_, i) => max - i).flatMap((v) => all(piles - 1, v).map((rest) => [v, ...rest])) : [[]]);

/** Các nước theo đúng lời đề, không gộp chồng bằng nhau: chồng nào bỏ, chồng nào tách, tách ra sao. @param {number[]} s */
function byTheRules(s) {
  const out = new Set();
  /** @param {number} i @param {number[]} remove @param {[number, number][]} split */
  const go = (i, remove, split) => {
    if (i === s.length) {
      const k = remove.length;
      if (k < 1 || k > s.length / 2 || split.length !== k) return;
      out.add(notebooks.moveKey({ remove, split: [...split].sort((x, y) => y[0] - x[0] || x[1] - y[1]) }));
      return;
    }
    go(i + 1, remove, split);
    go(i + 1, [...remove, s[i]], split);
    for (let a = 1; a < s[i]; a++) go(i + 1, remove, [...split, [s[i], Math.min(a, s[i] - a)]]);
  };
  go(0, [], []);
  return [...out].sort();
}

const allOdd = (/** @type {number[]} */ s) => s.every((x) => x % 2 === 1);

describe('Các chồng vở', () => {
  it('luật: đủ mọi nước theo lời đề, không nước nào lặp lại', () => {
    for (const s of [...all(2, 8), ...all(4, 5), ...all(6, 3)]) {
      const keys = notebooks.moves(s).map(notebooks.moveKey);
      assert.deepEqual([...keys].sort(), byTheRules(s), s.join(','));
    }
  });

  it('sau mỗi nước vẫn đủ số chồng, tổng số vở giảm đi, và chỉ hết nước khi chồng nào cũng còn 1 quyển', () => {
    for (const s of [...all(2, 9), ...all(4, 6), ...all(6, 4)]) {
      const ms = notebooks.moves(s);
      assert.equal(ms.length === 0, s.every((x) => x === 1), s.join(','));
      for (const m of ms) {
        const t = notebooks.play(s, m);
        assert.equal(t.length, s.length);
        assert.ok(t.every((x) => x >= 1));
        assert.ok(t.reduce((a, b) => a + b) < s.reduce((a, b) => a + b));
      }
    }
  });

  it('công thức trùng với tìm kiếm: 2 chồng tới 12 quyển, 4 chồng tới 7, 6 chồng tới 5', () => {
    const brute = new Solver(notebooks, false);
    for (const s of [...all(2, 12), ...all(4, 7), ...all(6, 5)]) assert.equal(notebooks.oracle?.(s), brute.wins(s), s.join(','));
  });
});

describe('Huế 2026, Câu 5: các khẳng định trong lời giải', () => {
  const brute = new Solver(notebooks, false);
  const small = [...all(2, 9), ...all(4, 7), ...all(6, 5)];

  it('mọi chồng đều lẻ: đi kiểu gì cũng để lại ít nhất một chồng chẵn', () => {
    for (const s of small.filter(allOdd)) for (const m of notebooks.moves(s)) assert.ok(!allOdd(notebooks.play(s, m)));
  });

  it('có chồng chẵn: cách của lời giải đúng luật và để lại toàn chồng lẻ', () => {
    for (const s of small.filter((x) => !allOdd(x))) {
      const m = toAllOdd(s);
      const e = s.filter((x) => x % 2 === 0).length;
      assert.equal(m.split.length, Math.ceil(e / 2));
      assert.ok(notebooks.moves(s).some((x) => notebooks.moveKey(x) === notebooks.moveKey(m)), `${s} → ${notebooks.moveKey(m)}`);
      assert.ok(allOdd(notebooks.play(s, m)));
    }
  });

  it('ý a: hai chồng 5 quyển, An chỉ có hai cách tách, và Bình thắng đúng như lời giải kể', () => {
    assert.deepEqual(START.exam, [5, 5]);
    assert.equal(brute.wins([5, 5]), false);
    assert.deepEqual(notebooks.moves([5, 5]).map((m) => notebooks.play([5, 5], m)), [[4, 1], [3, 2]]);
    assert.deepEqual(notebooks.play([4, 1], { remove: [1], split: [[4, 1]] }), [3, 1]);
    assert.deepEqual(notebooks.play([3, 2], { remove: [3], split: [[2, 1]] }), [1, 1]);
    assert.deepEqual(notebooks.moves([3, 1]).map((m) => notebooks.play([3, 1], m)), [[2, 1]]);
    assert.deepEqual(notebooks.play([2, 1], { remove: [1], split: [[2, 1]] }), [1, 1]);
    assert.deepEqual(notebooks.moves([1, 1]), []);
  });

  it('các ví dụ hai chồng nhỏ: 1–1, 1–3, 3–3 thua; 1–2 thắng', () => {
    assert.deepEqual([[1, 1], [3, 1], [3, 3], [2, 1]].map((s) => brute.wins(s)), [false, false, false, true]);
  });
});
