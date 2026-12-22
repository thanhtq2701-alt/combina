import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { combine, finals, firstNumbers, frac, invariant, merge, orders, plusInverse, text } from '../web/js/puzzles/merge.js';

/** @param {number} seed */
const lcg = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

describe('Thay hai số bằng ab/(a + b + 1) (Thái Nguyên 2026, Bài 6)', () => {
  it('xét hết mọi thứ tự với các số 1 đến N: số cuối cùng luôn là 1/N', () => {
    for (let N = 2; N <= 8; N++) assert.deepEqual(finals(firstNumbers(N)), [`1/${N}`], `N=${N}`);
  });

  it('đẳng thức 1 + 1/c = (1 + 1/a)(1 + 1/b) đúng với các phân số', () => {
    for (let i = 1n; i <= 12n; i++)
      for (let j = 1n; j <= 12n; j++) {
        const a = frac(i, 7n);
        const b = frac(j, 5n);
        const p = plusInverse(a);
        const q = plusInverse(b);
        assert.deepEqual(plusInverse(combine(a, b)), frac(p.n * q.n, p.d * q.d));
      }
  });

  it('đúng số của đề: 1 đến 2025, thay theo hai thứ tự khác nhau, số cuối là 1/2025', () => {
    assert.equal(text(invariant(firstNumbers(2025))), '2026');
    // Thứ tự 1: gộp dần từ trái sang phải. Thứ tự 2: gộp từng đôi thành cây.
    assert.equal(text(firstNumbers(2025).reduce((x, y) => combine(x, y))), '1/2025');
    let s = firstNumbers(2025);
    while (s.length > 1) s = s.flatMap((x, i) => (i % 2 ? [] : i + 1 < s.length ? [combine(x, s[i + 1])] : [x]));
    assert.equal(text(s[0]), '1/2025');
  });

  it('tích 1 + 1/x không đổi trong các ván ngẫu nhiên', () => {
    const rand = lcg(17);
    for (let t = 0; t < 40; t++) {
      let s = firstNumbers(8);
      while (s.length > 1) {
        const i = Math.floor(rand() * s.length);
        const j = (i + 1 + Math.floor(rand() * (s.length - 1))) % s.length;
        s = merge(s, i, j);
        assert.equal(text(invariant(s)), '9');
      }
    }
  });

  it('số thứ tự khớp với đếm trực tiếp', () => {
    const count = (/** @type {number} */ m) => {
      let c = 0;
      const go = (/** @type {number} */ k) => {
        if (k === 1) c++;
        else for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) go(k - 1);
      };
      go(m);
      return c;
    };
    for (let m = 1; m <= 6; m++) assert.equal(orders(m), count(m), `m=${m}`);
  });
});
