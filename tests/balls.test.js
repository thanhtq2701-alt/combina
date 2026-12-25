import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { START } from '../web/js/problems/thpt-ha-tinh-2022-b4.js';
import { ballPuzzle, oddCount, push } from '../web/js/puzzles/balls.js';

/** @typedef {import('../web/js/puzzles/balls.js').Balls} Balls */

/** Cặp số tốt theo lời giải. @param {number} m @param {number} n */
const good = (m, n) => (m * n) % 2 === 0;

/** Mọi thế tới được từ thế đầu. @param {ReturnType<typeof ballPuzzle>} g */
function everything(g) {
  const seen = new Map([[JSON.stringify(g.start), g.start]]);
  for (const s of seen.values())
    for (const p of g.moves(s)) {
      const t = push(s, p);
      seen.set(JSON.stringify(t), t);
    }
  return [...seen.values()];
}

/**
 * Cách đi trong lời giải, với n chẵn: từng cặp bi trắng liền nhau, mỗi bi đen đi hai bước, mỗi bi trắng của cặp đi một bước.
 * @param {number} m @param {number} n
 */
function byProof(m, n) {
  const black = Array.from({ length: m }, (_, k) => k + 1);
  const white = Array.from({ length: n }, (_, k) => m + k + 1);
  let steps = 0;
  for (let pair = 0; pair < n; pair += 2)
    for (let k = 0; k < m; k++) {
      assert.equal(white[pair + 1] - white[pair], 1, 'cặp bi trắng đứng liền nhau trước lượt của mỗi bi đen');
      const first = (white[pair] - black[k]) % 2 === 0 ? pair : pair + 1;
      for (const w of [first, 2 * pair + 1 - first]) {
        assert.ok((white[w] - black[k]) % 2 === 0, 'hai bi cách nhau một số chẵn hộp');
        black[k]++;
        white[w]--;
        steps++;
      }
    }
  return { black, white, steps };
}

describe('Đổi chỗ bi đen, bi trắng (Hà Tĩnh 2022–2023, Bài 4)', () => {
  it('luật: đen sang phải, trắng sang trái, hai hộp cách nhau một số chẵn', () => {
    const g = ballPuzzle(2, 4);
    assert.deepEqual(g.start, { black: [1, 2], white: [3, 4, 5, 6] });
    assert.deepEqual(g.goal, { black: [5, 6], white: [1, 2, 3, 4] });
    assert.deepEqual(g.moves(g.start), [{ i: 1, j: 3 }, { i: 1, j: 5 }, { i: 2, j: 4 }, { i: 2, j: 6 }]);
    assert.deepEqual(push(g.start, { i: 1, j: 5 }), { black: [2, 2], white: [3, 4, 4, 6] });
    assert.deepEqual(ballPuzzle(1, 1).moves({ black: [1], white: [2] }), []);
  });

  it('xét hết mọi cách đi: đổi chỗ được đúng khi m hoặc n chẵn (m, n tới 5, trừ cặp 5 và 5)', () => {
    for (let m = 1; m <= 5; m++) for (let n = 1; n <= 5; n++) if (m + n < 10) assert.equal(ballPuzzle(m, n).alive(ballPuzzle(m, n).start), good(m, n), `${m}, ${n}`);
  });

  it('hiệu số bi đen và bi trắng ở hộp lẻ không đổi; với m, n lẻ thì ở đích nó nhỏ hơn lúc đầu đúng 2', () => {
    for (let m = 1; m <= 4; m++)
      for (let n = 1; n <= 4; n++) {
        const g = ballPuzzle(m, n);
        const { gap } = oddCount(g.start);
        for (const s of everything(g)) assert.equal(oddCount(s).gap, gap);
      }
    for (let m = 1; m <= 99; m++)
      for (let n = 1; n <= 99; n++) {
        const g = ballPuzzle(m, n);
        const [from, to] = [oddCount(g.start), oddCount(g.goal)];
        assert.equal(from.gap === to.gap, good(m, n));
        if (good(m, n)) continue;
        assert.deepEqual([from.black, from.white, to.black, to.white], [(m + 1) / 2, (n - 1) / 2, (m - 1) / 2, (n + 1) / 2]);
        assert.equal(from.gap - to.gap, 2);
      }
    const exam = ballPuzzle(1, 2021);
    assert.deepEqual([oddCount(exam.start).gap, oddCount(exam.goal).gap], [-1009, -1011]);
  });

  it('cách đi trong lời giải luôn hợp lệ và tới đích sau m · n bước, với n chẵn', () => {
    for (let m = 1; m <= 41; m++)
      for (let n = 2; n <= 40; n += 2) {
        const { goal } = ballPuzzle(m, n);
        assert.deepEqual(byProof(m, n), { ...goal, steps: m * n });
      }
  });

  it('m chẵn thì soi gương: đọc hộp từ phải sang trái và đổi tên hai màu', () => {
    for (const [m, n] of [[2, 3], [4, 1], [2, 1], [4, 3]]) {
      const [g, mirror] = [ballPuzzle(m, n), ballPuzzle(n, m)];
      const flip = (/** @type {number[]} */ xs) => xs.map((x) => m + n + 1 - x).sort((a, b) => a - b);
      const turn = (/** @type {Balls} */ s) => ({ black: flip(s.white), white: flip(s.black) });
      assert.deepEqual(turn(g.start), mirror.start);
      assert.deepEqual(turn(g.goal), mirror.goal);
      for (const s of everything(g)) assert.equal(g.moves(s).length, mirror.moves(turn(s)).length);
    }
  });

  it('câu b: 1010 cặp tốt khi m + n = 2022, và 2022 cặp tốt khi m + n = 2023', () => {
    const count = (/** @type {number} */ sum) => Array.from({ length: sum - 1 }, (_, k) => k + 1).filter((m) => good(m, sum - m)).length;
    assert.deepEqual([count(2022), count(2023)], [1010, 2022]);
    assert.equal(good(1, 2021), false);
  });

  it('máy chỉ bước tiếp tới tận đích; bước sai đầu tiên đúng là bước làm mất đường', () => {
    const g = ballPuzzle(START.m, START.n);
    let s = g.start;
    let steps = 0;
    for (let p = g.next(s); !g.solved(s); p = g.next(s)) {
      assert.ok(p);
      s = push(s, p);
      steps++;
    }
    assert.equal(steps, START.m * START.n);
    // Luôn đẩy hai viên ở ngoài cùng bên phải: kẹt.
    /** @type {import('../web/js/puzzles/balls.js').Push[]} */
    const pushes = [];
    for (s = g.start; g.moves(s).length; ) {
      const p = g.moves(s)[g.moves(s).length - 1];
      pushes.push(p);
      s = push(s, p);
    }
    const k = g.firstWrong(pushes);
    assert.ok(!g.solved(s) && k >= 0);
    const at = (/** @type {number} */ count) => pushes.slice(0, count).reduce(push, g.start);
    assert.ok(g.alive(at(k)) && !g.alive(at(k + 1)));
    assert.equal(ballPuzzle(3, 3).firstWrong([{ i: 1, j: 5 }]), -1, 'không tới đích được từ đầu thì không có bước nào sai');
  });

  it('câu đố lúc mở trang: tới đích được, nhưng đi bừa thì hay kẹt', () => {
    const g = ballPuzzle(START.m, START.n);
    assert.ok(g.alive(g.start));
    assert.ok(everything(g).some((s) => !g.alive(s)));
  });
});
