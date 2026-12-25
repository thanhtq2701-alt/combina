import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { range } from '../web/js/games/pile.js';
import { START } from '../web/js/problems/ts10-tp-ho-chi-minh-2025-c5.js';
import { allCells, has, hunt, miss, seaOf, shade, size } from '../web/js/puzzles/submarine.js';

/** @typedef {import('../web/js/puzzles/submarine.js').Sea} Sea */
/** @typedef {import('../web/js/puzzles/submarine.js').Cell} Cell */

const name = (/** @type {Cell} */ x) => `${x.r}${x.c}`;

/** Các ô tàu tới được từ những ô còn lại, đúng theo lời đề: sang ô chung cạnh. @param {number} m @param {Cell[]} cells */
const step = (m, cells) => allCells(m).filter((x) => cells.some((y) => Math.abs(x.r - y.r) + Math.abs(x.c - y.c) === 1));

/** @param {Cell[]} cells @param {number} n @returns {Cell[][]} */
const choose = (cells, n) => (n === 0 ? [[]] : cells.flatMap((x, i) => choose(cells.slice(i + 1), n - 1).map((rest) => [x, ...rest])));

/** Số lượt ít nhất, tìm theo chiều rộng thẳng trên các ô, không dùng màu hay phép lật nào. @param {number} m @param {number} k */
function slow(m, k) {
  let level = [step(m, allCells(m))];
  const seen = new Set(level.map((x) => x.map(name).join()));
  for (let t = 1; level.length; t++) {
    /** @type {Cell[][]} */
    const next = [];
    for (const cells of level) {
      if (cells.length <= k) return t;
      for (const asked of choose(cells, k)) {
        const after = step(m, cells.filter((x) => !asked.includes(x)));
        const id = after.map(name).join();
        if (!seen.has(id)) next.push(after);
        seen.add(id);
      }
    }
    level = next;
  }
  return Infinity;
}

/** Hỏi lần lượt các ô plan, luôn trượt: có lượt nào phủ hết chỗ trốn không? Trả về số lượt. @param {number} m @param {Cell[][]} plan */
function play(m, plan) {
  let sea = hunt(m, 2).start;
  for (const [t, cells] of plan.entries()) {
    const asked = seaOf(cells);
    if (!(sea[0] & ~asked[0]) && !(sea[1] & ~asked[1])) return t + 1;
    sea = miss(m, sea, asked);
  }
  return Infinity;
}

describe('Truy tìm tàu ngầm', () => {
  it('luật: hỏi trượt rồi tàu đi một bước, đúng như tính thẳng trên từng ô', () => {
    for (const m of [3, 4])
      for (let pick = 0; pick < 1 << (2 * m); pick++) {
        const cells = allCells(m).filter((_, i) => (pick >> i) & 1);
        const asked = cells.filter((_, i) => i % 3 === 0);
        const next = miss(m, seaOf(cells), seaOf(asked));
        assert.deepEqual(allCells(m).filter((x) => has(next, x)).map(name), step(m, cells.filter((x) => !asked.includes(x))).map(name));
        assert.equal(size(seaOf(cells)), cells.length);
      }
  });

  it('số lượt ít nhất trùng với cách tìm thẳng theo lời đề trên các bảng nhỏ', () => {
    for (const [m, k] of [[2, 1], [3, 1], [4, 1], [2, 2], [3, 2], [4, 2], [5, 2], [3, 3], [4, 3], [5, 3], [6, 3], [3, 4], [4, 4], [5, 4]]) {
      const g = hunt(m, k);
      assert.equal(g.least(g.start), slow(m, k), `2×${m}, k = ${k}`);
    }
  });

  it('lượt máy chỉ luôn giữ đúng số lượt ít nhất, và không bị tính là lượt sai', () => {
    for (let m = 3; m <= START.most.m; m++)
      for (let k = 2; k <= START.most.k; k++) {
        const g = hunt(m, k);
        /** @type {Sea[]} */
        const asks = [];
        for (let sea = g.start; size(sea); ) {
          const ask = g.best(sea);
          assert.ok(ask && size(ask) <= k);
          asks.push(ask);
          sea = miss(m, sea, ask);
        }
        assert.equal(asks.length, g.least(g.start), `2×${m}, k = ${k}`);
        assert.equal(g.firstWrong(asks), -1);
      }
  });

  it('lượt sai đầu tiên: hỏi đúng rồi hỏi phí thì chỉ ra lượt phí', () => {
    const g = hunt(5, 3);
    const first = /** @type {Sea} */ (g.best(g.start));
    assert.equal(g.firstWrong([first, [0, 0], [31, 31]]), 1);
    assert.equal(g.firstWrong([[0, 0], first]), 0);
  });
});

describe('Phổ thông Năng khiếu 2025, Câu 5: các khẳng định trong lời giải', () => {
  /** Ô ở cột c (đếm từ 1) mà tàu đứng được ở lượt t, nếu lúc bắt đầu quét nó ở màu guess. @param {number} guess @param {number} t @param {number} c @returns {Cell} */
  const cell = (guess, t, c) => /** @type {Cell} */ (allCells(9).find((x) => x.c === c - 1 && shade(x) === (guess + t) % 2));

  it('bàn cờ: mỗi cột một ô mỗi màu, và bước nào của tàu cũng đổi màu', () => {
    for (const x of allCells(9)) for (const y of step(9, [x])) assert.notEqual(shade(x), shade(y));
    for (let c = 0; c < 9; c++) assert.notEqual(shade({ r: 0, c }), shade({ r: 1, c }));
  });

  it('ý a: hai lần quét, mỗi lần 3 lượt, chắc chắn bắt được trong 6 lượt với k = 4', () => {
    const sweep = [[1, 2, 3, 4], [4, 5, 6, 7], [7, 8, 9]];
    const plan = [0, 1].flatMap((guess) => sweep.map((cols, i) => cols.map((c) => cell(guess, 3 * guess + i, c))));
    assert.ok(plan.every((x) => x.length <= 4));
    assert.equal(play(9, plan), 6);
    assert.equal(play(9, plan.slice(0, 3)), Infinity, 'chỉ quét một màu thì chưa chắc');
  });

  it('ý b: hai lần quét, mỗi lần 8 lượt, chắc chắn bắt được trong 16 lượt với k = 2', () => {
    const plan = [0, 1].flatMap((guess) => range(1, 8).map((t) => [t, t + 1].map((c) => cell(guess, 8 * guess + t, c))));
    assert.equal(play(9, plan), 16);
  });

  it('ít nhất 6 lượt với k = 4, 16 lượt với k = 2; k = 1 thì không bao giờ chắc', () => {
    assert.deepEqual([4, 2, 1].map((k) => hunt(9, k)).map((g) => g.least(g.start)), [6, 16, Infinity]);
    assert.deepEqual(START.exam.map((x) => [x.m, x.k]), [[9, 4], [9, 2]]);
    const g = hunt(START.m, START.k);
    assert.equal(g.least(g.start), 4);
  });

  it('còn từ 1 đến 8 cột thì sau một bước của tàu, số cột tăng ít nhất 1', () => {
    for (let s = 1; s < 511; s++) assert.ok(size(miss(9, [s, 0], [0, 0])) > size([s, 0]));
  });
});
