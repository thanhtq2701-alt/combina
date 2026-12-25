import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import tienGiang, { MIXED, START } from '../web/js/problems/thpt-tien-giang-2024-b4.js';
import { TEN, bestOf, finish, firstWrong, reach, spread, variety } from '../web/js/puzzles/digits.js';

/** @typedef {import('../web/js/puzzles/digits.js').Digits} Digits */

const SIZES = [4, 5, 6, 7];
/** @param {number} seed */
const lcg = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** Số phần tử của mỗi tập con của 0..7, tập ghi bằng dãy bit. */
const SIZE = Array.from({ length: 256 }, (_, m) => m.toString(2).replaceAll('0', '').length);
/** @param {number} n @returns {Digits} */
const blank = (n) => Array(n * n).fill(0);

/** Bảng kín, mỗi số đúng n ô, giữ các ô đã viết, và không hàng, cột nào quá k số. @param {Digits} g @param {number} n @param {number} k @param {Digits} [from] */
function checkFull(g, n, k, from = blank(n)) {
  assert.equal(g.length, n * n);
  for (let x = 1; x <= n; x++) assert.equal(spread(g, x).cells, n, `số ${x}`);
  assert.ok(variety(g).every((m) => m <= k), g.join());
  assert.ok(from.every((x, i) => !x || g[i] === x), 'đổi mất ô đã viết');
}

/**
 * Còn cách điền nốt không: thử từng số vào từng ô, theo hàng, không dùng gì của bộ giải.
 * Mỗi hàng, mỗi cột giữ một tập các số đã có. Trả về null khi quá nhiều bước. @param {Digits} start @param {number} n @param {number} k
 */
function slowly(start, n, k) {
  const g = [...start];
  const left = Array.from({ length: n + 1 }, (_, x) => n - (x ? g.filter((y) => y === x).length : 0));
  const size = (/** @type {number} */ m) => SIZE[m];
  const rows = Array(n).fill(0);
  const cols = Array(n).fill(0);
  g.forEach((x, i) => {
    if (!x) return;
    rows[Math.floor(i / n)] |= 1 << x;
    cols[i % n] |= 1 << x;
  });
  if (left.some((m) => m < 0) || [...rows, ...cols].some((m) => size(m) > k)) return false;
  let steps = 0;
  /** @param {number} i @returns {boolean | null} */
  const go = (i) => {
    if (i === n * n) return true;
    if (g[i]) return go(i + 1);
    if (++steps > 20000) return null;
    const [r, c] = [Math.floor(i / n), i % n];
    let unused = false;
    for (let x = 1; x <= n; x++) {
      if (!left[x]) continue;
      if (left[x] === n) {
        if (unused) continue; // các số chưa dùng đổi tên cho nhau được
        unused = true;
      }
      const [a, b] = [rows[r], cols[c]];
      if (size(a | (1 << x)) > k || size(b | (1 << x)) > k) continue;
      rows[r] |= 1 << x;
      cols[c] |= 1 << x;
      left[x]--;
      const ok = go(i + 1);
      rows[r] = a;
      cols[c] = b;
      left[x]++;
      if (ok !== false) return ok;
    }
    return false;
  };
  return go(0);
}

describe('Tiền Giang 2024–2025, Bài 4: mười chữ số trên bảng 10×10', () => {
  it('câu a: bảng TEN có mỗi chữ số đúng 10 ô, không hàng, cột nào quá bốn chữ số', () => {
    checkFull(TEN, 10, 4);
    assert.deepEqual([...new Set(variety(TEN))].sort(), [3, 4]);
    assert.equal(variety(TEN).reduce((a, b) => a + b), 70);
    for (let x = 1; x <= 10; x++) assert.deepEqual([spread(TEN, x).rows, spread(TEN, x).cols].sort(), [2, 5].includes(spread(TEN, x).rows) ? [2, 5] : [3, 4], 'mảng 2×5 hoặc 3×4');
  });

  it('các hàng viết trong lời giải là bảng TEN, ở cả hai ngôn ngữ', () => {
    const rows = Array.from({ length: 10 }, (_, r) => TEN.slice(r * 10, r * 10 + 10).map((x) => x % 10).join(''));
    for (const text of [tienGiang.solution, tienGiang.en.solution]) {
      const told = [...text.matchAll(/^- (?:Hàng|Rows?) (\d+)(?: (?:và|and) (\d+))?: (\d{10})$/gm)].flatMap(([, a, b, row]) => (b ? [a, b] : [a]).map((r) => [Number(r), row]));
      assert.deepEqual(told, rows.map((row, r) => [r + 1, row]));
    }
  });

  it('hình trên thẻ bài: mỗi chữ số đủ 10 ô, và không lộ đáp án', () => {
    checkFull(MIXED, 10, 10);
    assert.ok(variety(MIXED).every((m) => m === 10));
  });

  it('câu b: r · c ≥ n thì r + c ≥ reach(n), nên mức tốt nhất là 4 với n = 10; bảng nhỏ là 2, 3, 3, 3', () => {
    for (let n = 1; n <= 12; n++) {
      let least = Infinity;
      for (let r = 1; r <= n; r++) for (let c = 1; c <= n; c++) if (r * c >= n) least = Math.min(least, r + c);
      assert.equal(reach(n), least);
      assert.ok(2 * n * (bestOf(n) - 1) < n * least && n * least <= 2 * n * bestOf(n));
    }
    assert.deepEqual([10, ...SIZES].map(reach), [7, 4, 5, 5, 6]);
    assert.deepEqual([10, ...SIZES].map(bestOf), [4, 2, 3, 3, 3]);
    assert.equal(7 * reach(7), 14 * bestOf(7), 'bảng 7×7 không dư chút nào');
  });

  it('hai cách đếm ra cùng một tổng, trên bảng ngẫu nhiên kín hay còn dở', () => {
    const rand = lcg(7);
    for (let t = 0; t < 300; t++) {
      const n = 4 + (t % 7);
      const g = Array.from({ length: n * n }, () => Math.floor(rand() * (n + 1)));
      const byNumber = Array.from({ length: n }, (_, x) => spread(g, x + 1)).reduce((sum, s) => sum + s.rows + s.cols, 0);
      assert.equal(byNumber, variety(g).reduce((a, b) => a + b));
    }
  });

  it('bảng trống cỡ nào trên trang cũng đạt được mức tốt nhất', () => {
    assert.ok(SIZES.includes(START.size));
    for (const n of SIZES) for (let seed = 1; seed <= 5; seed++) checkFull(/** @type {Digits} */ (finish(blank(n), lcg(seed))), n, bestOf(n));
  });

  it('không có bảng 4×4, 5×5 nào tốt hơn (máy thử hết)', () => {
    assert.equal(slowly(blank(4), 4, 1), false);
    assert.equal(slowly(blank(5), 5, 2), false);
  });

  it('bộ giải trả lời đúng như cách thử từng ô, ở các bảng dở dang', () => {
    const rand = lcg(2024);
    for (const [n, games] of [[4, 300], [5, 80], [6, 24], [7, 24]]) {
      const seen = { yes: 0, no: 0 };
      for (let t = 0; t < games; t++) {
        // Đi theo một cách điền đúng, thỉnh thoảng viết bừa một số, tới khi hỏng.
        const g = blank(n);
        const goal = /** @type {Digits} */ (finish(g, rand));
        for (let i = 0; i < n * n; i++) {
          g[i] = rand() < 0.93 ? goal[i] : 1 + Math.floor(rand() * n);
          if (i < (n < 6 ? n : 2 * n)) continue; // bảng lớn còn quá trống thì thử từng ô không xuể
          const way = finish(g, rand);
          const slow = slowly(g, n, bestOf(n));
          if (slow !== null) {
            assert.equal(Boolean(way), slow, g.join());
            seen[way ? 'yes' : 'no']++;
          }
          if (!way) break;
          checkFull(way, n, bestOf(n), g);
          if (way !== goal) goal.splice(0, goal.length, ...way);
        }
      }
      assert.ok(seen.yes > 20 && seen.no > 10, `${n}: ${seen.yes} được, ${seen.no} không`);
    }
  });

  it('số sai đường đầu tiên: trước nó còn cách, có nó thì hết', () => {
    assert.equal(firstWrong(5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]), 3);
    assert.equal(firstWrong(5, [[0, 1], [1, 1], [2, 1]]), -1);
    assert.equal(firstWrong(4, [[0, 1], [1, 2], [2, 1], [3, 1]]), 3, 'số 1 cần khung 2×2, không trải trên ba cột');
    assert.equal(firstWrong(7, [1, 1, 2, 2, 2, 2, 1].map((x, i) => [i, x])), 6, 'hàng của bảng 7×7 phải có đúng ba số');
  });
});
