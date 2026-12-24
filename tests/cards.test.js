import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Solver } from '../web/js/core/solver.js';
import { cards, cardsStart, copyMove, pairs, partner, usable } from '../web/js/games/cards.js';

/** @template S, M @typedef {import('../web/js/core/game.js').Game<S, M>} Game */
/** @typedef {import('../web/js/games/cards.js').CardState} CardState */
/** @typedef {import('../web/js/games/cards.js').CardMove} CardMove */

/** Các cỡ bộ thẻ trên trang; 100 là cỡ trong đề. */
const SIZES = [20, 60, 100];

/** @param {number} seed */
const lcg = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** @param {number} a @param {number} b */
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** @param {CardState} s */
const names = (s) => new Solver(cards).winningMoves(s).map(cards.moveKey).sort();
/** @template T @param {T[]} xs @param {() => number} rand */
const any = (xs, rand) => xs[Math.floor(rand() * xs.length)];

/** Đi ngẫu nhiên từ thế đầu tới khi stop đúng hoặc hết nước. @param {number} n @param {() => number} rand @param {(s: CardState) => boolean} stop */
function wander(n, rand, stop) {
  let s = cardsStart(n);
  while (!stop(s) && cards.moves(s).length) s = cards.play(s, any(cards.moves(s), rand));
  return s;
}

/** Các cặp thẻ còn trên bàn mà luật cho nhặt, kể cả cặp nhặt vào là thua. @param {CardState} s */
const onTable = ({ n, kept, dropped }) => range(1, n - 1).filter((a) => a % 10 !== 0 && ![a, a + 1].some((x) => kept.includes(x) || dropped.includes(x)));

/** Nhặt cặp a, a + 1 có phạm vào tổng bị cấm không, đọc thẳng từ lời đề. @param {CardState} s @param {number} a */
const breaksRule = ({ n, kept }, a) => kept.some((k) => k + a === n + 1 || k + a + 1 === n + 1);

describe('Trò chơi thẻ: luật', () => {
  it('bộ thẻ thiếu số 5, và cặp nào có số nhỏ chia hết cho 10 thì không được nhặt', () => {
    assert.deepEqual(pairs(cardsStart(20)), [1, 2, 3, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
    for (const n of SIZES) {
      const table = range(1, n).filter((x) => usable(cardsStart(n), x));
      assert.equal(table.length, n - 1);
      assert.ok(!table.includes(5));
      assert.equal(pairs(cardsStart(n)).length, (n / 10) * 9 - 2);
    }
  });

  it('giữ một thẻ thì cấm thẻ đối diện, bỏ một thẻ thì không cấm gì', () => {
    const s = cards.play(cardsStart(100), { keep: 95, drop: 96 });
    assert.ok(!usable(s, 6), '95 + 6 = 101');
    const t = cards.play(cardsStart(100), { keep: 8, drop: 7 });
    assert.ok(!usable(t, 93), '8 + 93 = 101');
    assert.ok(usable(t, 94), 'thẻ 7 đã bỏ nên 94 vẫn nhặt được');
  });

  it('các cặp nhặt được đúng là các cặp không phạm vào tổng bị cấm, đọc từng chữ trong đề', () => {
    const rand = lcg(17);
    for (let i = 0; i < 300; i++) {
      const s = wander(any(SIZES, rand), rand, () => rand() < 0.12);
      assert.deepEqual(pairs(s), onTable(s).filter((a) => !breaksRule(s, a)));
    }
  });

  it('cho nhặt cả cặp làm mình thua ngay thì người thắng vẫn không đổi', () => {
    /** @typedef {CardState & { lost?: boolean }} Literal */
    /** @type {Game<Literal, CardMove>} */
    const literal = {
      ...cards,
      moves: (s) => (s.lost ? [] : onTable(s).flatMap((a) => [{ keep: a, drop: a + 1 }, { keep: a + 1, drop: a }])),
      play: (s, m) => ({ ...cards.play(s, m), lost: breaksRule(s, Math.min(m.keep, m.drop)) }),
      key: (s) => (s.lost ? 'thua' : [s.kept, s.dropped].map((xs) => [...xs].sort((a, b) => a - b).join()).join('|')),
      terminalWin: (s) => Boolean(s.lost),
      oracle: undefined,
    };
    const judge = new Solver(literal, false);
    const rand = lcg(23);
    for (let i = 0; i < 60; i++) {
      const s = wander(20, rand, (x) => x.kept.length === 2);
      assert.equal(judge.wins(s), cards.oracle?.(s), JSON.stringify(s));
    }
  });
});

describe('Trò chơi thẻ: ai thắng', () => {
  it('bảng tính sẵn trùng với tìm kiếm ở mọi thế của ván 20 thẻ', () => {
    const brute = new Solver(cards, false);
    const seen = new Set();
    const queue = [cardsStart(20)];
    for (const s of queue) {
      assert.equal(cards.oracle?.(s), brute.wins(s), JSON.stringify(s));
      for (const m of cards.moves(s)) {
        const t = cards.play(s, m);
        if (!seen.has(cards.key(t))) seen.add(cards.key(t)), queue.push(t);
      }
    }
    assert.equal(queue.length, 1193, 'số thế khác nhau, coi hai thế có cùng các cặp nhặt được là một');
  });

  it('bảng tính sẵn trùng với tìm kiếm ở các thế cuối ván 60 và 100 thẻ', () => {
    const rand = lcg(29);
    const brute = new Solver(cards, false);
    for (let i = 0; i < 120; i++) {
      const s = wander(i % 2 ? 60 : 100, rand, (x) => pairs(x).length <= 10);
      assert.equal(cards.oracle?.(s), brute.wins(s), JSON.stringify(s));
    }
  });

  it('đáp số: người đi trước chắc thắng, và chỉ có đúng ba nước mở đầu thắng', () => {
    assert.equal(cards.moves(cardsStart(100)).length, 176, 'số nước mở đầu, như lời giải viết');
    for (const n of SIZES) {
      assert.ok(cards.oracle?.(cardsStart(n)), `n = ${n}`);
      assert.deepEqual(names(cardsStart(n)), [`${n - 5}-${n - 4}`, `${n - 2}-${n - 3}`, '8-7'].sort());
    }
  });

  it('đủ mọi thẻ thì người đi sau thắng; thiếu đúng một thẻ, thẻ nào cũng vậy, thì người đi trước thắng', () => {
    for (const n of SIZES) {
      assert.equal(cards.oracle?.({ n, kept: [], dropped: [] }), false, `đủ ${n} thẻ`);
      for (const x of range(1, n)) assert.equal(cards.oracle?.({ n, kept: [], dropped: [x] }), true, `n = ${n}, thiếu ${x}`);
    }
  });
});

describe('Trò chơi thẻ: chép nước', () => {
  it('ghép đôi giữ nguyên quan hệ liền nhau và quan hệ đối diện', () => {
    for (const n of SIZES) {
      assert.deepEqual(range(1, n).filter((x) => !partner(n, x)), [5, 6, n - 5, n - 4]);
      for (const x of range(1, n).filter((y) => partner(n, y))) {
        const y = partner(n, x);
        assert.notEqual(y, x);
        assert.equal(partner(n, y), x, 'đôi của đôi là chính nó');
        assert.equal(partner(n, n + 1 - x), n + 1 - y, 'hai thẻ đối diện ghép với hai thẻ đối diện');
        if (x % 10 && partner(n, x + 1)) assert.deepEqual([partner(n, x + 1), y % 10 > 0], [y + 1, true], 'cặp nhặt được ghép với cặp nhặt được');
      }
    }
  });

  it('hai phần của ván 100 thẻ đúng như lời giải viết, và không dính tới nhau', () => {
    const [one, two] = [
      [[1, 4], [11, 20], [31, 40], [61, 70], [81, 90], [97, 100]],
      [[7, 10], [21, 30], [41, 50], [51, 60], [71, 80], [91, 94]],
    ].map((groups) => groups.flatMap(([a, b]) => range(a, b)));
    const s = cards.play(cardsStart(100), { keep: 95, drop: 96 });
    assert.deepEqual([...one, ...two].sort((a, b) => a - b), range(1, 100).filter((x) => usable(s, x)));
    for (const part of [one, two]) for (const x of part) assert.ok(part.includes(101 - x), `${x} và ${101 - x}`);
    for (const a of pairs(s)) assert.equal(one.includes(a), one.includes(a + 1), `cặp ${a}, ${a + 1} nằm gọn trong một phần`);
    for (const x of one) {
      const shift = x <= 4 ? 6 : x <= 40 ? 10 : x <= 90 ? -10 : -6;
      assert.equal(partner(100, x), x + shift);
      assert.ok(two.includes(x + shift));
    }
  });

  it('sau nước mở đầu, đối thủ đi thế nào cũng chép được, và chép xong vẫn là nước đúng (vét cạn với 20 thẻ)', () => {
    const solver = new Solver(cards);
    const seen = new Set();
    /** Đến lượt đối thủ. @param {CardState} s */
    const check = (s) => {
      if (seen.has(cards.key(s))) return;
      seen.add(cards.key(s));
      for (const m of cards.moves(s)) {
        const t = cards.play(s, m);
        const copy = cards.moveKey(copyMove(t));
        assert.equal(cards.moveKey(cards.moves(t)[0] ?? { keep: 0, drop: 0 }), copy, 'nước chép đứng đầu danh sách');
        assert.equal(cards.moveKey(solver.winningMoves(t)[0]), copy, 'và là nước đúng');
        check(cards.play(t, copyMove(t)));
      }
    };
    const start = cardsStart(20);
    assert.equal(cards.moveKey(cards.moves(start)[0]), '15-16');
    check(cards.play(start, copyMove(start)));
    assert.equal(seen.size, 14, 'số thế khác nhau mà đối thủ có thể gặp');
  });

  it('ván 60 và 100 thẻ: chép nước thì thắng mọi đối thủ đi bừa', () => {
    const rand = lcg(31);
    for (let i = 0; i < 400; i++) {
      let s = cardsStart(i % 2 ? 60 : 100);
      for (;;) {
        const copy = cards.moves(s)[0];
        assert.deepEqual(copy, copyMove(s), 'chép được');
        s = cards.play(s, copy);
        const replies = cards.moves(s);
        if (!replies.length) break;
        s = cards.play(s, any(replies, rand));
      }
    }
  });

  it('chép qua phép đối xứng x thành n + 1 − x thì không bao giờ được: một trong hai thẻ vừa bị cấm', () => {
    const rand = lcg(37);
    for (let i = 0; i < 200; i++) {
      const s = wander(any(SIZES, rand), rand, () => rand() < 0.15);
      for (const m of cards.moves(s)) assert.ok(!pairs(cards.play(s, m)).includes(s.n + 1 - Math.max(m.keep, m.drop)));
    }
  });
});
