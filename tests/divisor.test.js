import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Solver } from '../web/js/core/solver.js';
import { divisorGame, divisors, twoPart } from '../web/js/games/divisor.js';
import { START } from '../web/js/problems/ts10-ha-noi-2022-c5.js';

const N = 60;

describe('Bớt đi một ước', () => {
  it('luật: trừ đi một ước dương của chính số đó, số 0 thì không bớt được', () => {
    assert.deepEqual(divisors(12).map((d) => 12 - d), [11, 10, 9, 8, 6, 0]);
    for (let n = 0; n <= 400; n++) assert.deepEqual(divisors(n), Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0));
    assert.deepEqual(divisorGame.moves([0, 0]), []);
    assert.deepEqual(divisorGame.play([12, 7], { i: 1, d: 7 }), [12, 0]);
    assert.equal(divisorGame.key([12, 7]), divisorGame.key([7, 12]));
  });

  it('phần chẵn là luỹ thừa cao nhất của 2 mà số đó chia hết', () => {
    for (let n = 1; n <= 3000; n++) {
      let p = 1;
      while (n % (2 * p) === 0) p *= 2;
      assert.equal(twoPart(n), p);
    }
    assert.equal(twoPart(0), 0);
  });

  it(`công thức trùng với tìm kiếm, với mọi cặp số từ 0 đến ${N}`, () => {
    const brute = new Solver(divisorGame, false);
    // Đi từ tổng nhỏ lên để lời gọi không lồng nhau quá sâu.
    for (let sum = 0; sum <= 2 * N; sum++)
      for (let a = Math.max(0, sum - N); a <= Math.min(N, sum); a++) assert.equal(divisorGame.oracle?.([a, sum - a]), brute.wins([a, sum - a]), `${a}, ${sum - a}`);
  });

  it(`công thức đúng tới ${START.max}: tính từng số một rồi ghép lại (định lí Sprague–Grundy)`, () => {
    /** @type {number[]} */
    const grundy = [];
    for (let n = 0; n <= START.max; n++) {
      const seen = new Set(divisors(n).map((d) => grundy[n - d]));
      let g = 0;
      while (seen.has(g)) g++;
      grundy.push(g);
      // Hai số có cùng giá trị Grundy đúng khi có cùng phần chẵn.
      assert.equal(g, n ? Math.log2(twoPart(n)) + 1 : 0, `n = ${n}`);
    }
  });
});

describe('Hà Nội 2022, Bài V: các khẳng định trong lời giải', () => {
  const solver = new Solver(divisorGame);

  it('hai cặp số của đề: trừ 2022 đi 1 là nước đúng, để lại hai số lẻ', () => {
    assert.deepEqual(START.exam, [[2022, 2023], [2022, 1981]]);
    for (const s of START.exam) assert.ok(solver.winningMoves(s).some((m) => m.i === 0 && m.d === 1));
  });

  it('hai số cùng lẻ: Bình đi kiểu gì, cách đáp của An cũng đưa về hai số lẻ hoặc hai số 0', () => {
    for (let a = 1; a <= 151; a += 2)
      for (let b = 1; b <= 151; b += 2)
        for (const m of divisorGame.moves([a, b])) {
          const s = divisorGame.play([a, b], m);
          const [even, odd] = [s[m.i], s[1 - m.i]];
          assert.ok(even % 2 === 0 && odd % 2 === 1);
          const after = divisorGame.play(s, even ? { i: m.i, d: 1 } : { i: 1 - m.i, d: odd });
          assert.ok(after.every((x) => x % 2 === 1) || after.every((x) => x === 0));
        }
  });

  it('phần chẵn sau khi trừ đi một ước: đúng như hai trường hợp trong lời giải', () => {
    for (let n = 1; n <= 1000; n++)
      for (const d of divisors(n)) {
        const [p, q, left] = [twoPart(n), twoPart(d), n - d];
        assert.ok(q <= p);
        assert.ok(q < p ? twoPart(left) === q : left === 0 || twoPart(left) > p, `${n} − ${d}`);
      }
  });

  it('hai phần chẵn khác nhau: trừ số có phần chẵn lớn hơn đi phần chẵn nhỏ hơn là nước đúng', () => {
    for (let a = 1; a <= 120; a++)
      for (let b = 1; b <= 120; b++) {
        const [p, q] = [twoPart(a), twoPart(b)];
        if (p <= q) continue;
        assert.equal(a % q, 0);
        assert.ok(a - q > 0 && twoPart(a - q) === q);
      }
  });

  it('các ví dụ số nhỏ: 1–1, 2–2, 2–6 thua; 1–2, 2–4 thắng', () => {
    const brute = new Solver(divisorGame, false);
    assert.deepEqual([[1, 1], [2, 2], [2, 6], [1, 2], [2, 4]].map((s) => brute.wins(s)), [false, false, false, true, true]);
  });
});
