import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { range } from '../web/js/games/pile.js';
import { START } from '../web/js/problems/ts10-ha-noi-2022-c2-2.js';
import { GIVE, add, allTurns, inRow, marblePuzzle, rowSum, sorted } from '../web/js/puzzles/marbles.js';

/** @typedef {import('../web/js/puzzles/marbles.js').Boxes} Boxes */
/** @typedef {import('../web/js/puzzles/marbles.js').Turn} Turn */

const sum = (/** @type {number[]} */ xs) => xs.reduce((a, b) => a + b, 0);
const empty = (/** @type {number} */ n) => /** @type {Boxes} */ (Array(n).fill(0));

/** Đi tới từ các hộp rỗng, không dùng tổng hay đích nào: mọi thế gặp được sau từng lần. @param {number} n @param {number} most */
function forward(n, most) {
  const levels = [new Map([[empty(n).join(), empty(n)]])];
  for (let t = 1; t <= most; t++) {
    /** @type {Map<string, Boxes>} */
    const next = new Map();
    for (const x of levels[t - 1].values())
      for (const turn of allTurns(n)) {
        const y = sorted(add(x, turn));
        next.set(y.join(), y);
      }
    levels.push(next);
  }
  return levels;
}

describe('Tám hộp bi', () => {
  it('luật: mỗi lần chọn 4 hộp khác nhau, bỏ 1, 2, 3, 3 viên', () => {
    assert.deepEqual(add([5, 0, 0, 1, 0], [3, 1, 0, 4]), [8, 2, 0, 2, 3]);
    for (const n of START.sizes) {
      const turns = allTurns(n);
      assert.equal(turns.length, (n * (n - 1) * (n - 2) * (n - 3)) / 2);
      for (const t of turns) assert.equal(new Set(t).size, 4);
      assert.equal(new Set(turns.map((t) => add(empty(n), t).join())).size, turns.length);
    }
    assert.deepEqual([[3, 1, 2, 4], [0, 1, 2, 3], [1, 2, 2, 3], [1, 2, 3, 5]].map(inRow), [true, true, false, false]);
  });

  it('số lần ít nhất trùng với cách thử thẳng từ các hộp rỗng, và máy biết đúng thế nào còn kịp', () => {
    for (const n of [4, 6]) {
      const g = marblePuzzle(n);
      const levels = forward(n, g.least);
      assert.deepEqual(levels.map((l) => [...l.values()].some(inRow)), range(0, g.least).map((t) => t === g.least), `${n} hộp`);
      // Thế còn kịp: thử thẳng mọi cách thêm bi còn lại.
      for (let t = g.least; t >= 0; t--)
        for (const x of levels[t].values()) {
          const yes = t === g.least ? inRow(x) : allTurns(n).some((turn) => g.alive(add(x, turn), t + 1));
          assert.equal(g.alive(x, t), yes, `${n} hộp, ${x}`);
        }
    }
  });

  it('8 hộp: thử thẳng từ các hộp rỗng thì 1, 2, 3 lần đều không được', () => {
    for (const level of forward(8, 3)) for (const x of level.values()) assert.ok(!inRow(x));
  });

  it('làm theo máy thì xong đúng số lần ít nhất: 4 hộp 2 lần, 6 hộp 3 lần, 8 hộp 4 lần', () => {
    for (const n of START.sizes) {
      const g = marblePuzzle(n);
      assert.equal(g.least, n / 2);
      /** @type {Turn[]} */
      const done = [];
      let x = g.start;
      while (!inRow(x)) {
        const turn = g.next(x, done.length);
        assert.ok(turn);
        done.push(turn);
        x = add(x, turn);
      }
      assert.equal(done.length, g.least);
      assert.equal(g.firstWrong(done), -1);
    }
  });

  it('lần sai đầu tiên: trước đó còn kịp, sau đó thì hết', () => {
    const g = marblePuzzle(8);
    const same = [0, 1, 2, 3];
    // Lần đầu chọn hộp nào cũng như nhau; bỏ mãi vào bốn hộp cũ thì tới lần thứ ba là hỏng.
    const wrong = g.firstWrong([same, same, same, same]);
    assert.ok(wrong > 0);
    const at = (/** @type {number} */ k) => range(1, k).reduce((x) => add(x, same), g.start);
    assert.ok(g.alive(at(wrong), wrong));
    assert.ok(!g.alive(at(wrong + 1), wrong + 1));
    assert.equal(g.next(at(wrong + 1), wrong + 1), undefined);
  });
});

describe('Chuyên KHTN 2022, Câu II ý 2: các khẳng định trong lời giải', () => {
  /** Bốn lần trong lời giải: hộp nhận 1, 2, 3, 3 viên, hộp gọi theo số bi cuối cùng của nó. */
  const FOUR = [[7, 8, 5, 6], [4, 5, 7, 8], [1, 3, 6, 7], [3, 2, 4, 8]].map((t) => t.map((x) => x - 1));

  it('mỗi lần thêm 9 viên; 9t = 8a + 28 thì t chia 8 dư 4', () => {
    assert.equal(sum(GIVE), 9);
    assert.equal(rowSum(8, 0), 28);
    assert.equal(rowSum(8, 1), sum(range(1, 8)));
    for (let t = 1; t <= 400; t++) {
      const fits = 9 * t >= 28 && (9 * t - 28) % 8 === 0;
      assert.equal(fits, t % 8 === 4, `t = ${t}`);
    }
  });

  it('bốn lần trong lời giải cho đúng 1, 2, …, 8 viên', () => {
    assert.deepEqual(FOUR.reduce(add, empty(8)), range(1, 8));
    assert.equal(marblePuzzle(8).firstWrong(FOUR), -1);
  });

  it('tám lần xoay vòng thêm cho mỗi hộp đúng 9 viên, nên 12, 20, … lần cũng được', () => {
    const round = range(0, 7).map((i) => [0, 1, 2, 3].map((k) => (i + k) % 8));
    assert.deepEqual(round.reduce(add, empty(8)), Array(8).fill(9));
    assert.ok(inRow([...FOUR, ...round].reduce(add, empty(8))));
  });
});
