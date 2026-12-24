import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import problem, { START } from '../web/js/problems/thpt-can-tho-2025-c5.js';
import { allStrips, clash, countStrips, missing, tail } from '../web/js/puzzles/strips.js';

/** Mọi hàng đen trắng dài n, lọc bằng chuỗi chữ; viết riêng để đối chiếu với trang. @param {number} n */
const brute = (n) => Array.from({ length: 2 ** n }, (_, x) => x.toString(2).padStart(n, '0')).filter((w) => !/11|000/.test(w));

describe('Tô 21 ô đen trắng (Cần Thơ 2025, Câu 5)', () => {
  it('đáp số 616 = 265 + 200 + 151, vét cạn đủ 2^21 hàng', () => {
    assert.equal(brute(21).length, 616);
    assert.deepEqual(countStrips(21), { byTail: [265, 200, 151], total: 616 });
  });

  it('công thức nhanh và danh sách hàng khớp vét cạn', () => {
    for (let n = 1; n <= 14; n++) {
      const words = brute(n);
      assert.deepEqual(allStrips(n).map((r) => r.join('')).sort(), words, `n=${n}`);
      assert.deepEqual(countStrips(n).byTail, [/1$/, /(^|1)0$/, /(^|1)00$/].map((end) => words.filter((w) => end.test(w)).length), `n=${n}`);
      assert.equal(countStrips(n).total, words.length);
    }
  });

  it('dãy f(1) đến f(21) trong lời giải đúng ở cả hai ngôn ngữ', () => {
    const f = Array.from({ length: 21 }, (_, i) => countStrips(i + 1).byTail[0]);
    for (let n = 4; n <= 21; n++) assert.equal(f[n - 1], f[n - 3] + f[n - 4]);
    for (const text of [problem.solution, problem.en.solution]) assert.ok(text.includes(`\n${f.join(', ')}.\n`));
  });

  it('hàng 5 ô lúc mở trang có 3 + 2 + 2 = 7 cách', () => {
    assert.equal(START.n, 5);
    assert.deepEqual(countStrips(START.n), { byTail: [3, 2, 2], total: 7 });
  });

  it('chỗ phạm luật, đuôi trắng và hàng còn thiếu', () => {
    assert.deepEqual(clash([0, 1, 1, -1]), [1, 2]);
    assert.deepEqual(clash([1, 0, 0, 0]), [1, 2, 3]);
    assert.equal(clash([0, 0, -1, 0, 1]), null);
    assert.deepEqual([[0, 1], [1, 0], [0, 0]].map(tail), [0, 1, 2]);
    const all = allStrips(5);
    for (const [i, r] of all.entries()) assert.deepEqual(missing(all.filter((_, j) => j !== i), 5), r);
    assert.equal(missing(all, 5), null);
  });
});
