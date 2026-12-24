import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { difference, lastNumbers, oddCount } from '../web/js/puzzles/difference.js';
import { START } from '../web/js/problems/hsg9-lang-son-2026-c5.js';

const upTo = (/** @type {number} */ N) => Array.from({ length: N }, (_, i) => i + 1);
const sum = (/** @type {number[]} */ s) => s.reduce((a, b) => a + b, 0);

/** Thử từng cặp, không ghi nhớ gì: chậm nhưng dễ tin, để đối chiếu. @param {number[]} s @returns {Set<number>} */
function slowly(s) {
  if (s.length === 1) return new Set(s);
  const out = new Set();
  s.forEach((a, i) => s.slice(i + 1).forEach((b, d) => slowly([...s.filter((_, k) => k !== i && k !== i + 1 + d), difference(a, b)]).forEach((x) => out.add(x))));
  return out;
}

describe('Thay hai số bằng |a − b| (Lạng Sơn 2026, Câu 5)', () => {
  it('bộ xét hết khớp với cách thử từng cặp', () => {
    for (const s of [...[1, 2, 3, 4, 5, 6].map(upTo), [0, 0], [3, 3, 1], [5, 0, 5, 2], [7, 7, 7, 1, 4]])
      assert.deepEqual(lastNumbers(s), [...slowly(s)].sort((a, b) => a - b), s.join(' '));
  });

  it('n lẻ thì số cuối cùng luôn lẻ, n chẵn thì luôn chẵn (xét hết với 2n ≤ 12)', () => {
    for (let n = 1; n <= 6; n++) assert.ok(lastNumbers(upTo(2 * n)).every((x) => x % 2 === n % 2), `n=${n}`);
  });

  it('các số cuối cùng nêu trong lời giải', () => {
    assert.equal(START, 6);
    assert.deepEqual(lastNumbers(upTo(6)), [1, 3, 5]);
    assert.deepEqual(lastNumbers(upTo(10)), [1, 3, 5, 7, 9]);
  });

  it('mỗi bước: tổng giảm đúng hai lần số nhỏ hơn, số các số lẻ giữ nguyên hoặc giảm 2', () => {
    for (let a = 0; a <= 30; a++)
      for (let b = 0; b <= 30; b++) {
        const c = difference(a, b);
        assert.equal(sum([a, b]) - c, 2 * Math.min(a, b));
        assert.equal(oddCount([a, b]) - oddCount([c]), a % 2 && b % 2 ? 2 : 0);
      }
  });

  it('tổng lúc đầu là n(2n + 1), lẻ đúng khi n lẻ', () => {
    for (let n = 1; n <= 200; n++) {
      assert.equal(sum(upTo(2 * n)), n * (2 * n + 1));
      assert.equal(sum(upTo(2 * n)) % 2, n % 2);
    }
  });

  it('bảng quá lớn thì báo lỗi, không trả lời sai', () => assert.throws(() => lastNumbers(upTo(20))));
});
