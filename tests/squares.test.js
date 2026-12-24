import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import problem, { START } from '../web/js/problems/thpt-lam-dong-2026-c5.js';
import { allowed, clashes, firstWrong, longest, reach, squaresBelow } from '../web/js/puzzles/squares.js';

const isSquare = (/** @type {number} */ d) => [1, 4, 9, 16, 25].includes(d);

/** Mọi cách tô tốt các số từ 1 đến n, viết riêng để đối chiếu với bộ tìm của trang. @param {number} n @param {number} k */
function good(n, k) {
  /** @type {number[][]} */
  let all = [[]];
  for (let m = 1; m <= n; m++) all = all.flatMap((c) => Array.from({ length: k }, (_, x) => [...c, x])).filter((c) => c.every((x, i) => i === m - 1 || x !== c[m - 1] || !isSquare(m - 1 - i)));
  return all;
}

describe('Tô màu các số, tránh hiệu chính phương (Lâm Đồng 2026, Câu 5)', () => {
  it('đáp số: 2 màu là 5, 3 màu là 29; số nhỏ hơn thì vẫn tô được bằng đúng k màu', () => {
    for (const [k, answer] of [[2, 5], [3, 29]]) {
      assert.equal(good(answer, k).length, 0, `k=${k}`);
      assert.equal(longest([], k).length, answer - 1);
      for (let n = k; n < answer; n++) assert.ok(good(n, k).some((c) => new Set(c).size === k), `k=${k}, n=${n}`);
    }
    assert.equal(START.k, 3);
  });

  it('có đúng 7 cách tô tới 28, không kể đổi tên màu', () => assert.equal(good(28, 3).length, 7 * 6));

  it('ba nhóm số trong lời giải đúng là một cách tô tốt, ở cả hai ngôn ngữ', () => {
    for (const [text, names] of /** @type {[string, string[]][]} */ ([[problem.solution, ['đỏ', 'vàng', 'xanh']], [problem.en.solution, ['red', 'yellow', 'blue']]])) {
      const groups = names.map((name) => (text.match(new RegExp(`- ${name}: ([\\d, ]+)`))?.[1] ?? '').split(', ').map(Number));
      assert.deepEqual(groups.flat().sort((a, b) => a - b), Array.from({ length: 28 }, (_, i) => i + 1));
      for (const g of groups) for (const a of g) for (const b of g) assert.ok(!isSquare(b - a), `${a} và ${b}`);
    }
  });

  it('các bước chứng minh 29: 9 + 16 = 25 ép bốn cặp cùng màu ở mọi cách tô tới 28 có đủ chỗ', () => {
    // Với x = 1, 2, 3 thì x + 25 ≤ 28, nên ba cặp đầu phải cùng màu trong mọi cách tô tới 28.
    for (const c of good(28, 3)) for (const x of [1, 2, 3]) assert.equal(c[x + 9 - 1], c[x + 16 - 1]);
    // Bốn cặp cùng màu cộng với các hiệu 1, 4, 9 giữa các số từ 10 đến 20 đã đủ mâu thuẫn.
    let left = 0;
    for (let code = 0; code < 3 ** 4; code++) {
      const at = new Map([0, 1, 2, 3].flatMap((i) => [10 + i, 17 + i].map((n) => /** @type {[number, number]} */ ([n, Math.floor(code / 3 ** i) % 3]))));
      const nums = [...at.keys()];
      if (nums.every((a) => nums.every((b) => !isSquare(b - a) || at.get(a) !== at.get(b)))) left++;
    }
    assert.equal(left, 0);
  });

  it('cặp hỏng, đoạn đã tô và màu còn dùng được', () => {
    assert.deepEqual(squaresBelow(26), [1, 4, 9, 16, 25]);
    assert.deepEqual(clashes([0, 1, 0, 1, 0]), [[1, 5]]);
    assert.equal(reach([0, 1, 0, 1, 0, -1]), 4);
    assert.equal(reach([0, 1, -1, 1]), 2);
    assert.equal(reach([-1, 1]), 0);
    assert.deepEqual(allowed([0, 1, 0, 1, -1], 5, 3), [2]);
    assert.deepEqual(allowed([-1, 1, -1], 1, 3), [0, 2]);
  });

  it('số sai đường đầu tiên: khớp với việc đếm các cách tô tới 28', () => {
    const full = good(28, 3);
    const alive = (/** @type {number[]} */ c) => full.some((f) => c.every((x, i) => f[i] === x));
    for (const c of good(9, 3)) {
      const first = c.findIndex((_, i) => !alive(c.slice(0, i + 1))) + 1;
      assert.equal(firstWrong(c, 3)?.at ?? 0, first, c.join(''));
    }
    assert.deepEqual(firstWrong([0, 1, 0, 1, 2], 3), { at: 3, before: 28, after: 27 });
    assert.equal(firstWrong(full[0], 3), null);
  });
});
