import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Solver } from '../web/js/core/solver.js';
import { analyze, holders, verdictVsMachine } from '../web/js/core/review.js';
import { makePileGame } from '../web/js/games/pile.js';

/** @typedef {import('../web/js/core/game.js').Player} Player */

const g = makePileGame({ S: [1, 2, 3], misere: false });
const solver = new Solver(g);

/** Đi một chuỗi nước bốc từ start; người 0 đi trước. @param {number} start @param {number[]} moves */
function playOut(start, moves) {
  let n = start;
  const plies = moves.map((m, i) => {
    const ply = { before: n, move: m, player: /** @type {Player} */ (i % 2) };
    n -= m;
    return ply;
  });
  return analyze(g, solver, start, 0, plies);
}

describe('Xem lại ván', () => {
  it('thua mà không đi sai: thế đầu là thế thua, máy đi đúng hết, không chúc mừng', () => {
    // 8 là bội của 4: người đi trước (0) ở thế thua; máy (1) luôn đưa về bội của 4.
    const a = playOut(8, [1, 3, 2, 2]);
    assert.equal(a.winner, 1);
    assert.equal(a.perfectWinner, 1);
    assert.deepEqual(verdictVsMachine(a, 0), { kind: 'thua-khong-sai', humanMistake: -1, machineMistake: -1 });
  });

  it('chỉ ra nước sai đầu tiên của người chơi, và nước sai của máy đã cho cơ hội', () => {
    // 8 → 7 → 6 (máy sai, nên bốc 3) → 5 (người sai, nên bốc 2) → 4 → 1 → 0
    const a = playOut(8, [1, 1, 1, 1, 3, 1]);
    assert.deepEqual(
      a.plies.map((p) => p.mark),
      ['tu-do', 'sai', 'sai', 'dung', 'tu-do', 'dung'],
    );
    assert.deepEqual(verdictVsMachine(a, 0), { kind: 'thua-co-sai', humanMistake: 2, machineMistake: 1 });
    assert.deepEqual(a.plies[2].better, [2]);
  });

  it('hai người: nước sai đầu tiên của từng người', () => {
    // 10 → 9 (người 1 sai, nên bốc 2) → 7 (người 2 sai, nên bốc 1) → 4 → 3 → 0
    const a = playOut(10, [1, 2, 3, 1, 3]);
    assert.deepEqual(a.firstMistake, [0, 1]);
    assert.equal(a.winner, 0);
  });

  it('thắng mà không đi sai nước nào', () => {
    assert.deepEqual(verdictVsMachine(playOut(5, [1, 2, 2]), 0), { kind: 'thang', humanMistake: -1, machineMistake: -1 });
  });

  it('thắng nhưng có lúc đã để tuột thế thắng: không gọi là không sai nước nào', () => {
    // 7 → 6 (người sai, nên bốc 3) → 5 (máy sai, nên bốc 2) → 4 → 1 → 0
    const v = verdictVsMachine(playOut(7, [1, 1, 1, 3, 1]), 0);
    assert.deepEqual(v, { kind: 'thang-co-sai', humanMistake: 0, machineMistake: 1 });
  });

  it('người nắm thế thắng chỉ đổi ở đúng các nước sai, và cuối cùng là người thắng', () => {
    let seed = 9;
    const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let round = 0; round < 300; round++) {
      const start = 1 + Math.floor(rand() * 25);
      /** @type {number[]} */
      const moves = [];
      for (let n = start; n > 0; n -= moves[moves.length - 1]) moves.push(1 + Math.floor(rand() * Math.min(3, n)));
      const a = playOut(start, moves);
      const side = holders(a);
      assert.equal(side.length, moves.length + 1);
      assert.equal(side[0], a.perfectWinner);
      assert.equal(side.at(-1), a.winner);
      a.plies.forEach((p, i) => assert.equal(side[i] !== side[i + 1], p.mark === 'sai', `${start}: ${moves} nước ${i + 1}`));
    }
  });

  it('luật ai bốc viên cuối thì thua: người bốc viên cuối là người thua', () => {
    const m = makePileGame({ S: [1, 2], misere: true });
    const a = analyze(m, new Solver(m), 2, 0, [
      { before: 2, move: 1, player: 0 },
      { before: 1, move: 1, player: 1 },
    ]);
    assert.equal(a.winner, 0);
  });
});
