import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import langSon, { PIECE, START } from '../web/js/problems/hsg9-lang-son-2025-c5.js';
import { EIGHT, TOP, bestOf, clashes, finish, friendly, mostEven, review, tally, touching } from '../web/js/puzzles/coprime.js';

/** @typedef {import('../web/js/puzzles/coprime.js').Coprime} Coprime */

const SIZES = [4, 5, 6];
/** @param {number} seed */
const lcg = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** @param {number} n @returns {Coprime} */
const blank = (n) => Array(n * n).fill(0);

/** Bảng kín, đúng luật, giữ các ô đã viết, không số nào lặp quá most lần. @param {Coprime} g @param {number} n @param {number} most @param {Coprime} [from] */
function checkFull(g, n, most, from = blank(n)) {
  assert.equal(g.length, n * n);
  assert.ok(g.every((x) => Number.isInteger(x) && x >= 1 && x <= TOP), g.join());
  assert.ok(from.every((x, i) => !x || g[i] === x), 'đổi mất ô đã viết');
  assert.ok(Math.max(...tally(g)) <= most, g.join());
  // Luật viết lại từ đầu: không ước nào từ 2 tới 8 chia hết cả hai số ở hai ô chạm nhau.
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      for (const [a, b] of [[0, 1], [1, -1], [1, 0], [1, 1]]) {
        if (r + a >= n || c + b < 0 || c + b >= n) continue;
        const [x, y] = [g[r * n + c], g[(r + a) * n + c + b]];
        for (let d = 2; d <= TOP; d++) assert.ok(x % d || y % d, `${x} và ${y}`);
      }
}

/** Còn cách điền nốt không: thử đủ tám số vào từng ô, theo hàng. null khi quá nhiều bước. @param {Coprime} start @param {number} n @param {number} most @param {number} [limit] */
function slowly(start, n, most, limit = 10000) {
  const g = [...start];
  const near = touching(n);
  const times = tally(g);
  if (clashes(g).length || times.some((m) => m > most)) return false;
  let steps = 0;
  /** @param {number} i @returns {boolean | null} */
  const go = (i) => {
    if (i === n * n) return true;
    if (g[i]) return go(i + 1);
    if (++steps > limit) return null;
    for (let x = 1; x <= TOP; x++) {
      if (times[x] >= most || !near[i].every((j) => friendly(x, g[j]))) continue;
      g[i] = x;
      times[x]++;
      const ok = go(i + 1);
      g[i] = 0;
      times[x]--;
      if (ok !== false) return ok;
    }
    return false;
  };
  return go(0);
}

describe('Lạng Sơn 2024–2025, Câu 5: hàng xóm nguyên tố cùng nhau', () => {
  it('hai số có đứng cạnh nhau được không: đúng theo định nghĩa', () => {
    for (let a = 1; a <= TOP; a++)
      for (let b = 1; b <= TOP; b++) {
        let common = false;
        for (let d = 2; d <= TOP; d++) common ||= a % d === 0 && b % d === 0;
        assert.equal(friendly(a, b), !common, `${a}, ${b}`);
      }
  });

  it('bảng 8×8 đạt đúng 12 lần, và là bảng viết trong lời giải ở cả hai ngôn ngữ', () => {
    checkFull(EIGHT, 8, 12);
    assert.deepEqual([1, 3, 5, 7].map((x) => tally(EIGHT)[x]), [12, 12, 12, 12]);
    assert.ok([2, 4, 6, 8].every((x) => tally(EIGHT)[x] < 12));
    const rows = Array.from({ length: 8 }, (_, r) => EIGHT.slice(r * 8, r * 8 + 8).join(''));
    for (const text of [langSon.solution, langSon.en.solution]) {
      const told = [...text.matchAll(/^- (?:Hàng|Rows) ([\d, ]+): (\d{8})$/gm)].flatMap(([, list, row]) => list.split(', ').map((r) => /** @type {[number, string]} */ ([Number(r), row])));
      assert.deepEqual(told.sort((a, b) => a[0] - b[0]), rows.map((row, r) => [r + 1, row]));
    }
  });

  it('số số chẵn nhiều nhất: quét từng hàng để đếm chính xác; mức tốt nhất là 12, và 3, 4, 7 ở bảng nhỏ', () => {
    for (const n of [...SIZES, 8]) {
      const rows = Array.from({ length: 1 << n }, (_, m) => m).filter((m) => !(m & (m << 1)));
      const size = (/** @type {number} */ m) => m.toString(2).replaceAll('0', '').length;
      let best = new Map([[0, 0]]);
      for (let r = 0; r < n; r++)
        best = new Map(rows.map((m) => [m, size(m) + Math.max(...[...best].filter(([p]) => !(m & (p | (p << 1) | (p >> 1)))).map(([, k]) => k))]));
      assert.equal(Math.max(...best.values()), mostEven(n));
    }
    assert.deepEqual([8, ...SIZES].map(mostEven), [16, 4, 9, 9]);
    assert.deepEqual([8, ...SIZES].map(bestOf), [12, 3, 4, 7]);
  });

  it('bảng trống cỡ nào trên trang cũng đạt được mức tốt nhất; hình trên thẻ bài đúng luật nhưng chưa tốt nhất', () => {
    assert.ok(SIZES.includes(START.size));
    for (const n of SIZES) for (let seed = 1; seed <= 20; seed++) checkFull(/** @type {Coprime} */ (finish(blank(n), lcg(seed))), n, bestOf(n));
    checkFull(PIECE, 4, 7);
    assert.ok(Math.max(...tally(PIECE)) > bestOf(4));
  });

  it('không có bảng 4×4 nào mà mỗi số lặp nhiều nhất 2 lần (máy thử hết)', () => {
    assert.equal(slowly(blank(4), 4, 2, Infinity), false);
  });

  it('bộ giải trả lời đúng như cách thử từng ô, ở các bảng dở dang', () => {
    const rand = lcg(2025);
    for (const [n, games] of [[4, 200], [5, 70], [6, 40]]) {
      const seen = { yes: 0, no: 0, unsure: 0 };
      for (let t = 0; t < games; t++) {
        const g = blank(n);
        let goal = /** @type {Coprime} */ (finish(g, rand));
        const order = Array.from({ length: n * n }, (_, i) => i).sort(t % 2 ? () => rand() - 0.5 : undefined);
        for (const [k, i] of order.entries()) {
          g[i] = rand() < 0.94 ? goal[i] : 1 + Math.floor(rand() * TOP);
          if (k < (n * n) / 3) continue; // bảng còn quá trống thì thử từng ô không xuể
          const way = finish(g, rand);
          if (way === undefined) seen.unsure++;
          const slow = slowly(g, n, bestOf(n));
          if (slow !== null && way !== undefined) {
            assert.equal(Boolean(way), slow, g.join());
            seen[way ? 'yes' : 'no']++;
          }
          if (!way) break;
          checkFull(way, n, bestOf(n), g);
          goal = way;
        }
      }
      assert.ok(seen.yes > 100 && seen.no > 10, JSON.stringify({ n, ...seen }));
      assert.ok(seen.unsure <= (n === 6 ? 2 : 0), JSON.stringify({ n, ...seen }));
    }
  });

  it('số sai đường đầu tiên: trước nó còn cách, có nó thì hết', () => {
    assert.deepEqual(review(4, []), { wrong: -1, sure: true, good: 0 });
    assert.deepEqual(review(4, [[0, 2], [1, 3], [2, 4]]), { wrong: -1, sure: true, good: 3 });
    assert.deepEqual(review(4, [[0, 2], [1, 4], [2, 5]]), { wrong: 1, sure: true, good: 1 }, 'phạm luật');
    // Khối 2×2 ở góc không có số chẵn: còn nhiều nhất 3 số chẵn, nên 13 ô phải chia cho bốn số lẻ, quá 12.
    assert.deepEqual(review(4, [[0, 1], [1, 3], [4, 5], [5, 7]]), { wrong: 3, sure: true, good: 3 });
  });

  it('thế phải xét quá lâu thì máy nói chưa rõ, không đoán, và dừng sớm', () => {
    const hard = [...'005000000006000000000000800600000000'].map(Number);
    const at = Date.now();
    const got = finish(hard, lcg(1));
    assert.ok(!got, 'thế này đã xét hết một lần: không có cách nào');
    assert.ok(Date.now() - at < 30000);
  });
});
