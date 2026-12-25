import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { range } from '../web/js/games/pile.js';
import { START } from '../web/js/problems/thpt-nghe-an-2026-b7.js';
import { byDiagonals, counts, fillable, isWhite, legal, piecePuzzle } from '../web/js/puzzles/pieces.js';

/** Ô hợp lệ, đếm thẳng theo lời đề. @param {number[]} cells @param {number} n */
const slowLegal = (cells, n) =>
  range(0, n * n - 1).filter((i) => !cells.includes(i) && cells.filter((j) => j !== i && (Math.floor(j / n) === Math.floor(i / n) || j % n === i % n)).length % 2 === 0);

/** Ván đi bừa cho tới khi hết ô hợp lệ, dùng dãy số giả ngẫu nhiên cố định. @param {number} n @param {number} seed */
function wander(n, seed) {
  /** @type {number[]} */
  const cells = [];
  for (let x = seed; ; ) {
    const m = legal(cells, n);
    if (!m.length) return cells;
    x = (x * 1103515245 + 12345) % 2147483648;
    cells.push(m[Math.floor(x / 65536) % m.length]);
  }
}

/** Mọi tập quân tới được, theo số quân; mỗi tập ghi bằng bit. @param {number} n @param {number} most */
function reach(n, most) {
  const cellsOf = (/** @type {number} */ m) => range(0, n * n - 1).filter((i) => (m >> i) & 1);
  const levels = [[0]];
  for (let k = 0; k < most && levels[k].length; k++) levels.push([...new Set(levels[k].flatMap((m) => legal(cellsOf(m), n).map((i) => m | (1 << i))))]);
  return levels.map((l) => l.map(cellsOf));
}

/** Đặt lần lượt, quân nào cũng phải vào ô hợp lệ. @param {number[]} cells @param {number} n */
const allLegal = (cells, n) => cells.every((i, k) => slowLegal(cells.slice(0, k), n).includes(i));

describe('32 quân cờ và luật chẵn', () => {
  it('ô hợp lệ đúng như đếm thẳng theo lời đề', () => {
    for (const n of START.sizes) for (const seed of [1, 2, 3]) {
      const game = wander(n, seed);
      for (const k of range(0, game.length)) assert.deepEqual(legal(game.slice(0, k), n), slowLegal(game.slice(0, k), n));
    }
  });

  it('bàn 3×3: thử mọi ván, kẹt sớm nhất là 5 quân, và máy biết đúng thế nào còn tới đích', () => {
    const g = piecePuzzle(3);
    const levels = reach(3, 9);
    assert.equal(levels.findIndex((l) => l.some((x) => !legal(x, 3).length)), 5);
    assert.equal(g.goal, 5);
    for (let k = levels.length - 1; k >= 0; k--)
      for (const x of levels[k]) {
        /** @type {boolean} */
        const yes = k === g.goal ? !legal(x, 3).length : k < g.goal && legal(x, 3).some((i) => g.alive([...x, i]));
        assert.equal(g.alive(x), yes, String(x));
      }
  });

  it('khối 4×4: máy biết đúng thế nào còn lấp kín được (thử thẳng từ mọi thế tới được)', () => {
    const ok = fillable(4);
    const levels = reach(4, 16);
    /** @param {number[]} x */
    const mask = (x) => x.reduce((m, i) => m | (1 << i), 0);
    for (let k = levels.length - 1; k >= 0; k--) for (const x of levels[k]) assert.equal(Boolean(ok[mask(x)]), k === 16 || legal(x, 4).some((i) => ok[mask([...x, i])]));
    assert.ok(levels.flat().some((x) => !ok[mask(x)]), 'có thế không lấp kín được nữa');
  });

  it('làm theo máy thì tới đích ở mọi bàn, và không quân nào bị tính là sai', () => {
    for (const n of START.sizes) {
      const g = piecePuzzle(n);
      /** @type {number[]} */
      const cells = [];
      for (let i = g.next(cells); i !== undefined; i = g.next(cells)) cells.push(i);
      assert.equal(cells.length, g.goal);
      assert.deepEqual(g.moves(cells), []);
      assert.ok(allLegal(cells, n));
      assert.equal(g.firstWrong(cells), -1);
      if (!g.early) assert.ok(cells.every((i) => isWhite(n, i)));
    }
    assert.deepEqual(START.sizes.map((n) => piecePuzzle(n).goal), [5, 13, 25, 32]);
  });

  it('quân sai đầu tiên: trước đó còn tới đích, sau đó thì hết', () => {
    for (const n of [5, 7]) {
      const g = piecePuzzle(n);
      const game = wander(n, 7);
      const wrong = g.firstWrong(game);
      assert.ok(wrong > 0);
      assert.ok(g.alive(game.slice(0, wrong)));
      assert.equal(g.next(game.slice(0, wrong + 1)), undefined);
    }
  });
});

describe('Trường Đại học Vinh 2026–2027, Bài 7: các khẳng định trong lời giải', () => {
  const odd = (/** @type {number[]} */ xs) => xs.filter((x) => x % 2).length;

  it('số hàng lẻ luôn bằng số cột lẻ; lúc kẹt có ít nhất a² + (n − a)² quân', () => {
    for (const n of [3, 4, 5, 6, 7, 8])
      for (const seed of range(1, 12)) {
        const game = wander(n, seed);
        for (const k of range(0, game.length)) {
          const { rows, cols } = counts(game.slice(0, k), n);
          assert.equal(odd(rows), odd(cols));
        }
        const a = odd(counts(game, n).rows);
        assert.ok(game.length >= a * a + (n - a) ** 2);
      }
  });

  it('câu b: a² + (8 − a)² = 2(a − 4)² + 32, nên bàn 8×8 không kẹt trước 32 quân', () => {
    for (const a of range(0, 8)) assert.equal(a * a + (8 - a) ** 2, 2 * (a - 4) ** 2 + 32);
    for (const seed of range(1, 40)) assert.ok(wander(8, seed).length >= 32);
  });

  it('câu a: lấp hai khối 4×4 theo đường chéo vòng là kín 32 ô trắng', () => {
    const cells = [[0, 2, 4, 6], [1, 3, 5, 7]].flatMap((x) => byDiagonals(8, x, x));
    assert.ok(allLegal(cells, 8));
    assert.deepEqual(cells.slice().sort((x, y) => x - y), range(0, 63).filter((i) => isWhite(8, i)));
  });

  it('câu c: khối 3×3 và khối 4×4 làm bàn 7×7 kẹt ở 25 quân; n lẻ thì mức sớm nhất là (n² + 1)/2', () => {
    const cells = [[0, 1, 2], [3, 4, 5, 6]].flatMap((x) => byDiagonals(7, x, x));
    assert.ok(allLegal(cells, 7));
    assert.equal(cells.length, 25);
    assert.deepEqual(legal(cells, 7), []);
    for (const n of [3, 5, 7, 9, 11]) assert.equal(Math.min(...range(0, n).map((a) => a * a + (n - a) ** 2)), (n * n + 1) / 2);
    assert.deepEqual([3, 4].map((a) => a * a + (7 - a) ** 2), [25, 25]);
  });
});
