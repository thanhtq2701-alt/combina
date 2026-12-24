import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Match } from '../web/js/core/match.js';
import { Solver } from '../web/js/core/solver.js';
import { cards, cardsStart } from '../web/js/games/cards.js';
import { chomp, chompStart } from '../web/js/games/chomp.js';
import { nim } from '../web/js/games/nim.js';
import { makePileGame } from '../web/js/games/pile.js';
import { split } from '../web/js/games/split.js';

/** @template S, M @typedef {import('../web/js/core/game.js').Game<S, M>} Game */

/** @param {number} seed */
const lcg = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

const pile = makePileGame({ S: [1, 2, 3], misere: false });
/** @param {number} n @param {ConstructorParameters<typeof Match>[3]} [opt] */
const pileMatch = (n, opt) => new Match(pile, new Solver(pile), n, opt);

describe('Ván đấu', () => {
  it('người đi trước và máy thay phiên nhau; máy không đi khi chưa tới lượt', () => {
    const m = pileMatch(15);
    assert.equal(m.machineTurn, false);
    assert.equal(m.machineMove(), false);
    m.move(3);
    assert.equal(m.machineTurn, true);
    assert.equal(m.machineMove(), true);
    assert.deepEqual(m.plies.map((p) => p.player), [0, 1]);
    assert.equal(m.toMove, 0);
  });

  it('máy đi trước: máy là người 0, người chơi là người 1', () => {
    const m = pileMatch(15, { humanFirst: false });
    assert.equal(m.machineTurn, true);
    m.machineMove();
    assert.equal(m.cur, 12, 'máy bốc 3 để lại một bội của 4');
    assert.equal(m.toMove, m.human);
  });

  it('hai người: máy không bao giờ đi', () => {
    const m = pileMatch(7, { mode: 'hai' });
    m.move(1);
    assert.equal(m.machineTurn, false);
    assert.equal(m.machineMove(), false);
  });

  it('lùi nước: đấu máy thì gỡ cả nước máy đáp, hai người thì gỡ từng nước', () => {
    const m = pileMatch(15);
    assert.equal(m.undo(), false, 'chưa có gì để lùi');
    m.move(1);
    m.machineMove();
    m.move(2);
    assert.equal(m.undo(), true, 'lùi lúc máy chưa kịp đáp');
    assert.equal(m.plies.length, 2);
    assert.equal(m.undo(), true);
    assert.deepEqual([m.cur, m.plies.length, m.toMove], [15, 0, 0]);

    const two = pileMatch(7, { mode: 'hai' });
    two.move(1);
    two.move(2);
    two.undo();
    assert.deepEqual([two.cur, two.plies.length], [6, 1]);
  });

  it('máy đi trước: lùi hết thì vẫn giữ nước mở đầu của máy', () => {
    const m = pileMatch(15, { humanFirst: false });
    m.machineMove();
    assert.equal(m.undo(), false);
    m.move(1);
    m.machineMove();
    assert.equal(m.undo(), true);
    assert.deepEqual([m.plies.length, m.toMove], [1, m.human]);
  });

  it('đi lại từ một nước cũ: các nước trước đó giữ nguyên, chơi tiếp từ đúng thế đó', () => {
    const m = pileMatch(15, { mode: 'hai' });
    [3, 1, 3, 2, 1, 1, 2, 2].forEach((x) => m.move(x));
    assert.ok(m.over);
    assert.equal(m.rewind(4), true);
    assert.deepEqual([m.cur, m.plies.length, m.toMove, m.over], [6, 4, 0, false]);
    assert.equal(m.rewind(4), false, 'không có nước đó nữa');
    m.move(2);
    assert.equal(m.cur, 4);
  });

  it('ván mới giữ nguyên chế độ và mức', () => {
    const m = pileMatch(15, { level: 'de', humanFirst: false });
    m.machineMove();
    m.restart(9);
    assert.deepEqual([m.cur, m.plies.length, m.level, m.humanFirst], [9, 0, 'de', false]);
  });
});

/**
 * @template S, M
 * @param {string} name @param {Game<S, M>} game @param {S[]} starts
 */
function machineTests(name, game, starts) {
  it(`${name}: mức Khó không bao giờ để tuột thế thắng`, () => {
    const solver = new Solver(game);
    const rand = lcg(11);
    for (const start of starts)
      for (let round = 0; round < 20; round++) {
        const m = new Match(game, solver, start, { humanFirst: false });
        while (!m.over) {
          if (!m.machineMove(rand)) {
            const ms = game.moves(m.cur);
            m.move(ms[Math.floor(rand() * ms.length)]);
          }
        }
        const a = m.analysis();
        assert.equal(a.firstMistake[0], -1, 'máy không đi sai nước nào');
        if (solver.wins(start) || a.firstMistake[1] >= 0) assert.equal(a.winner, 0, 'đang nắm thế thắng thì máy thắng');
      }
  });
}

describe('Nước máy chọn', () => {
  machineTests('bốc sỏi', pile, [5, 8, 15, 21]);
  machineTests('Nim', nim, [[3, 4, 5], [2, 4, 6], [1, 1]]);
  machineTests('Chomp', chomp, [chompStart(4, 5), chompStart(3, 3)]);
  machineTests('tách số', split, [[7], [10], [13]]);
  machineTests('trò chơi thẻ', cards, [cardsStart(20), { n: 20, kept: [], dropped: [] }]);

  it('ở thế thua, mức Khó đi nước khó đáp nhất', () => {
    // Nim 1, 3, 5, 7 là thế thua. Mỗi nước đều có đáp án, nhưng số nước đáp đúng nhiều ít khác nhau.
    const solver = new Solver(nim);
    const start = [1, 3, 5, 7];
    assert.equal(solver.wins(start), false);
    const share = (/** @type {import('../web/js/games/nim.js').NimMove} */ m) => {
      const t = nim.play(start, m);
      return solver.winningMoves(t).length / nim.moves(t).length;
    };
    const least = Math.min(...nim.moves(start).map(share));
    const rand = lcg(5);
    for (let i = 0; i < 50; i++) {
      const m = solver.pick(start, 'kho', rand);
      assert.ok(m);
      assert.equal(share(m), least);
    }
  });

  it('ở thế thua, mức Khó không đi nước làm mình thua ngay khi còn cách khác', () => {
    // Bốc 1 hoặc 3, ai bốc viên cuối thì thua: còn 3 viên là thế thua, và bốc cả 3 là thua ngay.
    const game = makePileGame({ S: [1, 3], misere: true });
    const solver = new Solver(game);
    assert.equal(solver.wins(3), false);
    const rand = lcg(6);
    for (let i = 0; i < 50; i++) assert.equal(solver.pick(3, 'kho', rand), 1);
  });

  it('mức Dễ có lúc đi sai, để người chơi có cơ hội', () => {
    const solver = new Solver(pile);
    const rand = lcg(3);
    const picks = Array.from({ length: 200 }, () => solver.pick(15, 'de', rand));
    const right = picks.filter((m) => m === 3).length;
    assert.ok(right > 100 && right < 180, `đi đúng ${right}/200 lần`);
  });

  it('hết nước đi thì không chọn nước nào', () => {
    assert.equal(new Solver(pile).pick(0, 'kho'), undefined);
  });
});
