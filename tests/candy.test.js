import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Solver } from '../web/js/core/solver.js';
import { candyPeriod, candyTable, makeCandyGame } from '../web/js/games/candy.js';
import { START } from '../web/js/problems/ts10-ha-noi-2021-c5.js';

const start = (/** @type {number} */ n) => ({ n, last: 0 });

describe('Bốc kẹo, không lặp số vừa bốc', () => {
  it('luật: không được bốc số vừa bốc, hết nước thì thua dù còn kẹo', () => {
    const g = makeCandyGame(5);
    assert.deepEqual(g.moves({ n: 9, last: 3 }), [1, 2, 4, 5]);
    assert.deepEqual(g.moves({ n: 2, last: 0 }), [1, 2]);
    assert.deepEqual(g.moves({ n: 1, last: 1 }), []);
    assert.equal(new Solver(g, false).wins({ n: 1, last: 1 }), false);
    assert.deepEqual(g.play({ n: 9, last: 3 }, 5), { n: 4, last: 5 });
  });

  it('bảng thắng/thua trùng với tìm kiếm, với mọi k từ 1 đến 8 và mọi số vừa bốc', () => {
    for (let k = 1; k <= 8; k++) {
      const g = makeCandyGame(k);
      const brute = new Solver(g, false);
      const t = candyTable(k, 90);
      for (let n = 0; n <= 90; n++)
        for (let last = 0; last <= k; last++) {
          assert.equal(t[n][last], brute.wins({ n, last }), `k=${k} n=${n} last=${last}`);
          assert.equal(g.oracle?.({ n, last }), t[n][last]);
        }
    }
  });

  it('chu kì của từng cột là đúng, nhỏ nhất và bắt đầu sớm nhất; đoạn dùng để chứng minh đúng là trùng nhau', () => {
    for (let k = 2; k <= 8; k++) {
      const t = candyTable(k, 3000);
      for (let last = 0; last <= k; last++) {
        const per = candyPeriod(k, last);
        assert.ok(per, `k=${k} last=${last}`);
        const holds = (/** @type {number} */ from, /** @type {number} */ p) => {
          for (let n = from; n + p <= 3000; n++) if (t[n][last] !== t[n + p][last]) return false;
          return true;
        };
        assert.ok(holds(per.pre, per.p), `k=${k} last=${last}`);
        if (per.pre) assert.ok(!holds(per.pre - 1, per.p));
        for (let q = 1; q < per.p; q++) assert.ok(!holds(1500, q), `k=${k} last=${last} q=${q}`);
        assert.equal(per.full % per.p, 0);
        assert.equal(per.window, k);
        for (let i = 0; i < per.window; i++) assert.deepEqual(t[per.from + i], t[per.from + i + per.full]);
      }
    }
  });
});

describe('Hà Nội 2021, Bài V: các khẳng định trong lời giải', () => {
  const solver = new Solver(makeCandyGame(5), false);
  /** Bốn loại thế thua trong lời giải. @param {number} n @param {number} last */
  const lost = (n, last) => n % 13 === 0 || n % 13 === 7 || (n % 13 === 3 && last === 3) || (n % 13 === 5 && last === 5);

  it('n = 7: người đi sau thắng; n = 22: người đi trước thắng, mở đầu bằng 1, 2 hoặc 3 viên', () => {
    assert.equal(solver.wins(start(7)), false);
    assert.deepEqual(solver.winningMoves(start(22)), [1, 2, 3]);
    assert.deepEqual([START.k, START.n], [5, 22]);
  });

  it('cách đáp viết trong lời giải luôn hợp lệ và luôn để lại một thế thua', () => {
    /** Loại thế, rồi số đối thủ bốc: số mình bốc. @type {[(n: number, last: number) => boolean, Record<number, number>][]} */
    const replies = [
      [(n) => n % 13 === 0, { 1: 5, 2: 4, 3: 5, 4: 2, 5: 1 }],
      [(n) => n % 13 === 7, { 1: 3, 2: 5, 3: 4, 4: 3, 5: 2 }],
      [(n, last) => n % 13 === 3 && last === 3, { 1: 2, 2: 1, 4: 5, 5: 4 }],
      [(n, last) => n % 13 === 5 && last === 5, { 1: 4, 2: 3, 3: 2, 4: 1 }],
    ];
    const g = makeCandyGame(5);
    for (let n = 0; n <= 300; n++)
      for (let last = 0; last <= 5; last++)
        for (const [is, table] of replies)
          if (is(n, last))
            for (const x of g.moves({ n, last })) {
              const y = table[x];
              assert.ok(y && y !== x && y <= n - x && lost(n - x - y, y), `n=${n} last=${last} x=${x}`);
            }
  });

  it('người đi trước thua đúng khi n chia 13 dư 0 hoặc 7, và nước mở đầu trong lời giải là nước đúng', () => {
    /** Theo số dư: nước mở đầu. @type {Record<number, number>} */
    const open = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 3, 8: 1, 9: 2, 10: 3, 11: 4, 12: 5 };
    for (let n = 0; n <= 300; n++) {
      const m = open[n % 13];
      assert.equal(solver.wins(start(n)), m !== undefined, `n=${n}`);
      if (m) assert.ok(solver.winningMoves(start(n)).includes(m), `n=${n}`);
    }
    assert.deepEqual(candyPeriod(5, 0), { pre: 0, p: 13, full: 13, from: 9, window: 5 });
  });

  it('còn 3 viên: vừa bốc 3 thì thua, vừa bốc 1 thì thắng', () => {
    assert.deepEqual([solver.wins({ n: 3, last: 3 }), solver.wins({ n: 3, last: 1 })], [false, true]);
  });

  it('k chẵn: thua đúng khi n chia hết cho k + 1; k lẻ thì mẹo bù chỉ hỏng ở x = (k + 1)/2', () => {
    for (const k of [2, 4, 6, 8]) candyTable(k, 300).forEach((row, n) => assert.equal(row[0], n % (k + 1) !== 0, `k=${k} n=${n}`));
    for (const k of [3, 5, 7]) for (let x = 1; x <= k; x++) assert.equal(k + 1 - x === x, x === (k + 1) / 2);
  });
});
